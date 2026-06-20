from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone = models.CharField(max_length=30, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=80, blank=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.username} profile'


class Creator(models.Model):
    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    name          = models.CharField(max_length=120)
    handle        = models.CharField(max_length=80, unique=True, help_text='e.g. @creator01')
    bio           = models.TextField(blank=True)
    phone         = models.CharField(max_length=30)
    email         = models.EmailField(blank=True)
    platform      = models.CharField(max_length=40, help_text='TikTok / Instagram / YouTube etc.')
    followers     = models.CharField(max_length=20, blank=True, help_text='e.g. 12.4K')
    avatar        = models.ImageField(upload_to='creators/', blank=True, null=True)
    is_verified   = models.BooleanField(default=False)
    status        = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    revenue_share = models.DecimalField(max_digits=5, decimal_places=2, default=30.00,
                                        help_text='Percentage of each sale paid to creator')
    created_at    = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.name} ({self.handle})'

    @property
    def total_sales(self):
        return self.products.aggregate(
            total=models.Sum('order_items__quantity')
        )['total'] or 0

    class Meta:
        ordering = ['-created_at']


class CreatorApplication(models.Model):
    name       = models.CharField(max_length=120)
    phone      = models.CharField(max_length=30)
    handle     = models.CharField(max_length=80)
    platform   = models.CharField(max_length=40)
    merch_idea = models.TextField(blank=True)
    reviewed   = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.name} — {self.handle}'

    class Meta:
        ordering = ['-created_at']


class Product(models.Model):
    CATEGORY_CHOICES = [
        ('hoodie', 'Hoodie'),
        ('tee',    'T-Shirt'),
        ('cap',    'Cap'),
        ('bag',    'Bag'),
        ('other',  'Other'),
    ]
    BADGE_CHOICES = [
        ('live', 'Live'),
        ('new',  'New'),
        ('sold', 'Sold Out'),
    ]

    creator     = models.ForeignKey(Creator, on_delete=models.CASCADE, related_name='products')
    name        = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    category    = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    price       = models.DecimalField(max_digits=10, decimal_places=2)
    stock       = models.PositiveIntegerField(default=0)
    badge       = models.CharField(max_length=10, choices=BADGE_CHOICES, default='new')
    image       = models.ImageField(upload_to='products/', blank=True, null=True)
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.name} — {self.creator.name}'

    def reduce_stock(self, qty=1):
        if self.stock < qty:
            raise ValueError('Not enough stock')
        self.stock -= qty
        if self.stock == 0:
            self.badge = 'sold'
        self.save()

    class Meta:
        ordering = ['-created_at']


class ProductSize(models.Model):
    product    = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='sizes')
    size_label = models.CharField(max_length=10)   # XS S M L XL XXL
    stock      = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f'{self.product.name} — {self.size_label}'


class RewardCounter(models.Model):
    """Single-row table tracking the global sales counter."""
    total_sales   = models.PositiveIntegerField(default=0)
    current_batch = models.PositiveIntegerField(default=0)  # sales in current batch
    batch_number  = models.PositiveIntegerField(default=1)
    updated_at    = models.DateTimeField(auto_now=True)

    @classmethod
    def get(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def increment(self, qty=1):
        from django.conf import settings
        trigger = getattr(settings, 'REWARD_TRIGGER', 100)
        self.total_sales   += qty
        self.current_batch += qty
        self.save()
        # Check if we crossed the threshold
        winners = []
        while self.current_batch >= trigger:
            self.current_batch -= trigger
            self.batch_number  += 1
            self.save()
            winners.append(self.batch_number - 1)
        return winners  # list of batch numbers that just completed

    def __str__(self):
        return f'Counter: {self.total_sales} total, {self.current_batch} in batch #{self.batch_number}'

    class Meta:
        verbose_name = 'Reward Counter'


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending',    'Pending'),
        ('confirmed',  'Confirmed'),
        ('shipped',    'Shipped'),
        ('delivered',  'Delivered'),
        ('cancelled',  'Cancelled'),
    ]
    PAYMENT_CHOICES = [
        ('telebirr',    'Telebirr'),
        ('cbe_birr',    'CBE Birr'),
        ('bank',        'Bank Transfer'),
        ('on_delivery', 'Pay on Delivery'),
    ]

    # Customer
    first_name = models.CharField(max_length=80)
    last_name  = models.CharField(max_length=80)
    phone      = models.CharField(max_length=30)
    email      = models.EmailField(blank=True)

    # Delivery
    city       = models.CharField(max_length=80)
    address    = models.TextField()

    # Payment
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES)

    # Status
    status     = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    # Totals
    subtotal       = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_fee   = models.DecimalField(max_digits=10, decimal_places=2, default=50)
    total          = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    # Reward
    reward_entry   = models.PositiveIntegerField(default=0, help_text='Entry number in reward batch')
    batch_number   = models.PositiveIntegerField(default=1)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Order #{self.pk} — {self.first_name} {self.last_name}'

    def calculate_totals(self):
        self.subtotal = sum(i.line_total for i in self.items.all())
        self.total    = self.subtotal + self.delivery_fee
        self.save()

    class Meta:
        ordering = ['-created_at']


class OrderItem(models.Model):
    order    = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product  = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='order_items')
    size     = models.CharField(max_length=10, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    price    = models.DecimalField(max_digits=10, decimal_places=2)  # snapshot at time of order

    @property
    def line_total(self):
        return self.price * self.quantity

    def __str__(self):
        return f'{self.quantity}x {self.product.name} (Order #{self.order.pk})'


class Winner(models.Model):
    order        = models.OneToOneField(Order, on_delete=models.PROTECT, related_name='win')
    batch_number = models.PositiveIntegerField()
    prize_amount = models.DecimalField(max_digits=10, decimal_places=2)
    paid         = models.BooleanField(default=False)
    paid_at      = models.DateTimeField(null=True, blank=True)
    announced    = models.BooleanField(default=False)
    created_at   = models.DateTimeField(auto_now_add=True)

    def mark_paid(self):
        self.paid    = True
        self.paid_at = timezone.now()
        self.save()

    def __str__(self):
        return f'Winner: {self.order.first_name} {self.order.last_name} — Batch #{self.batch_number} — {self.prize_amount} ETB'

    class Meta:
        ordering = ['-created_at']


class PaymentTransaction(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]
    PAYMENT_METHOD_CHOICES = [
        ('telebirr', 'Telebirr'),
        ('cbe_birr', 'CBE Birr'),
        ('bank', 'Bank Transfer'),
        ('on_delivery', 'Pay on Delivery'),
    ]

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='payment_transactions')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES)
    transaction_id = models.CharField(max_length=255, unique=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_url = models.URLField(blank=True, null=True)
    callback_url = models.URLField(blank=True, null=True)
    raw_response = models.JSONField(blank=True, null=True)
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.payment_method} — {self.transaction_id} — {self.status}'

    def mark_completed(self):
        self.status = 'completed'
        self.verified_at = timezone.now()
        self.save()

    def mark_failed(self, reason=''):
        self.status = 'failed'
        self.raw_response = self.raw_response or {}
        self.raw_response['failure_reason'] = reason
        self.save()

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Payment Transaction'
