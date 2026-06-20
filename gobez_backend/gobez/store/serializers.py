from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import (
    Creator, CreatorApplication, Product, ProductSize,
    Order, OrderItem, RewardCounter, Winner, UserProfile, PaymentTransaction
)


class CreatorSerializer(serializers.ModelSerializer):
    total_sales = serializers.ReadOnlyField()
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Creator
        fields = [
            'id', 'name', 'handle', 'bio', 'platform',
            'followers', 'avatar', 'is_verified', 'status',
            'total_sales', 'product_count', 'created_at',
        ]

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class CreatorApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CreatorApplication
        fields = ['id', 'name', 'phone', 'handle', 'platform', 'merch_idea', 'created_at']
        read_only_fields = ['id', 'created_at']


class ProductSizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSize
        fields = ['id', 'size_label', 'stock']


class ProductSerializer(serializers.ModelSerializer):
    creator_name   = serializers.CharField(source='creator.name', read_only=True)
    creator_handle = serializers.CharField(source='creator.handle', read_only=True)
    sizes          = ProductSizeSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'creator', 'creator_name', 'creator_handle',
            'name', 'description', 'category', 'price',
            'stock', 'badge', 'image', 'is_active', 'sizes', 'created_at',
        ]


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    line_total   = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'size', 'quantity', 'price', 'line_total']


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            'first_name', 'last_name', 'phone', 'email',
            'city', 'address', 'payment_method', 'items',
        ]

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('Order must have at least one item.')
        for item in items:
            product = item['product']
            if not product.is_active:
                raise serializers.ValidationError(f'{product.name} is not available.')
            if product.stock < item.get('quantity', 1):
                raise serializers.ValidationError(f'Not enough stock for {product.name}.')
        return items

    def create(self, validated_data):
        from django.conf import settings
        from .models import RewardCounter, Winner
        from .winner_selection import run_winner_selection
        from .email_service import send_order_confirmation_email

        items_data = validated_data.pop('items')

        order = Order.objects.create(**validated_data)

        subtotal = 0
        for item_data in items_data:
            product  = item_data['product']
            qty      = item_data.get('quantity', 1)
            price    = product.price
            subtotal += price * qty
            OrderItem.objects.create(order=order, price=price, **item_data)
            product.reduce_stock(qty)

        order.subtotal = subtotal
        order.total    = subtotal + order.delivery_fee
        order.save()

        # Update reward counter
        counter        = RewardCounter.get()
        entry_number   = counter.current_batch + 1
        batch          = counter.batch_number
        completed      = counter.increment(qty=sum(i.get('quantity', 1) for i in items_data))

        order.reward_entry = entry_number
        order.batch_number = batch
        order.save()

        # Send order confirmation email
        try:
            send_order_confirmation_email(order)
        except Exception as e:
            # Log error but don't fail the order creation
            print(f"Failed to send order confirmation email: {str(e)}")

        # Run automated winner selection if any batches completed
        if completed:
            run_winner_selection()

        return order


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'first_name', 'last_name', 'phone', 'email',
            'city', 'address', 'payment_method', 'status',
            'subtotal', 'delivery_fee', 'total',
            'reward_entry', 'batch_number', 'items', 'created_at',
        ]


class RewardCounterSerializer(serializers.ModelSerializer):
    progress_percent = serializers.SerializerMethodField()

    class Meta:
        model = RewardCounter
        fields = ['total_sales', 'current_batch', 'batch_number', 'progress_percent', 'updated_at']

    def get_progress_percent(self, obj):
        from django.conf import settings
        trigger = getattr(settings, 'REWARD_TRIGGER', 100)
        return round((obj.current_batch / trigger) * 100, 1)


class WinnerSerializer(serializers.ModelSerializer):
    winner_name  = serializers.SerializerMethodField()
    product_name = serializers.SerializerMethodField()

    class Meta:
        model = Winner
        fields = [
            'id', 'winner_name', 'product_name',
            'batch_number', 'prize_amount', 'paid', 'announced', 'created_at',
        ]

    def get_winner_name(self, obj):
        return f'{obj.order.first_name} {obj.order.last_name[0]}.'

    def get_product_name(self, obj):
        first_item = obj.order.items.first()
        return first_item.product.name if first_item else '—'


# ── AUTHENTICATION SERIALIZERS ─────────────────────────────────────────────────

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm']

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Passwords do not match.'})
        if User.objects.filter(username=data['username']).exists():
            raise serializers.ValidationError({'username': 'Username already exists.'})
        if User.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError({'email': 'Email already exists.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        UserProfile.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data['username'], password=data['password'])
        if not user:
            raise serializers.ValidationError({'detail': 'Invalid credentials.'})
        if not user.is_active:
            raise serializers.ValidationError({'detail': 'Account is disabled.'})
        data['user'] = user
        return data


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'username', 'email', 'first_name', 'last_name',
            'phone', 'address', 'city', 'avatar', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class UserUpdateSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)
    email = serializers.CharField(source='user.email', required=False)

    class Meta:
        model = UserProfile
        fields = ['first_name', 'last_name', 'email', 'phone', 'address', 'city', 'avatar']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


# ── IMAGE UPLOAD SERIALIZERS ─────────────────────────────────────────────────

class ImageUploadSerializer(serializers.Serializer):
    image = serializers.ImageField()
    type = serializers.ChoiceField(choices=['product', 'creator', 'avatar'])

    def validate_image(self, value):
        # Validate file size (max 5MB)
        max_size = 5 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError('Image size should not exceed 5MB.')
        
        # Validate file type
        allowed_types = ['image/jpeg', 'image/png', 'image/webp']
        if value.content_type not in allowed_types:
            raise serializers.ValidationError('Only JPEG, PNG, and WebP images are allowed.')
        
        return value


# ── PAYMENT SERIALIZERS ─────────────────────────────────────────────────────

class PaymentCreateSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(choices=['telebirr', 'cbe_birr', 'bank'])
    phone_number = serializers.CharField(max_length=30)
    callback_url = serializers.URLField(required=False)

    def validate_order_id(self, value):
        from .models import Order
        try:
            order = Order.objects.get(id=value)
            if order.payment_transactions.filter(status='completed').exists():
                raise serializers.ValidationError('Order already paid.')
            return value
        except Order.DoesNotExist:
            raise serializers.ValidationError('Order not found.')


class PaymentTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTransaction
        fields = [
            'id', 'order', 'payment_method', 'transaction_id',
            'amount', 'status', 'payment_url', 'created_at', 'verified_at'
        ]
        read_only_fields = ['created_at', 'verified_at']
