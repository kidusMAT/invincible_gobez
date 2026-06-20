from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q
from django.contrib.auth.models import User
from .models import Creator, CreatorApplication, Product, Order, RewardCounter, Winner, UserProfile, PaymentTransaction
from .serializers import (
    CreatorSerializer, CreatorApplicationSerializer,
    ProductSerializer, OrderCreateSerializer, OrderSerializer,
    RewardCounterSerializer, WinnerSerializer,
    RegisterSerializer, LoginSerializer, UserProfileSerializer, UserUpdateSerializer,
    PaymentCreateSerializer, PaymentTransactionSerializer,
)
from .payment_services import get_payment_service


# ── CREATORS ─────────────────────────────────────────────────────────────────

class CreatorListView(generics.ListAPIView):
    """GET /api/creators/ — list approved creators"""
    serializer_class = CreatorSerializer

    def get_queryset(self):
        return Creator.objects.filter(status='approved')


class CreatorDetailView(generics.RetrieveAPIView):
    """GET /api/creators/<id>/ — single creator with their products"""
    serializer_class = CreatorSerializer
    queryset = Creator.objects.filter(status='approved')


class CreatorApplicationView(generics.CreateAPIView):
    """POST /api/creators/apply/ — submit creator application"""
    serializer_class = CreatorApplicationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {'message': 'Application received! We will contact you within 2–3 days.'},
            status=status.HTTP_201_CREATED,
        )


# ── PRODUCTS ─────────────────────────────────────────────────────────────────

class ProductListView(generics.ListAPIView):
    """GET /api/products/ — list active products, with optional filters"""
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).select_related('creator')
        category = self.request.query_params.get('category')
        creator  = self.request.query_params.get('creator')
        sort     = self.request.query_params.get('sort', 'newest')

        if category:
            qs = qs.filter(category=category)
        if creator:
            qs = qs.filter(creator_id=creator)

        if sort == 'price_low':
            qs = qs.order_by('price')
        elif sort == 'price_high':
            qs = qs.order_by('-price')
        elif sort == 'stock':
            qs = qs.order_by('stock')
        else:
            qs = qs.order_by('-created_at')

        return qs


class ProductDetailView(generics.RetrieveAPIView):
    """GET /api/products/<id>/"""
    serializer_class = ProductSerializer
    queryset = Product.objects.filter(is_active=True)


# ── ORDERS ───────────────────────────────────────────────────────────────────

class OrderCreateView(generics.CreateAPIView):
    """POST /api/orders/ — place a new order"""
    serializer_class = OrderCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(
            {
                'message'     : 'Order placed successfully!',
                'order_id'    : order.id,
                'reward_entry': order.reward_entry,
                'batch_number': order.batch_number,
                'total'       : str(order.total),
            },
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(generics.RetrieveAPIView):
    """GET /api/orders/<id>/ — track an order by ID"""
    serializer_class = OrderSerializer
    queryset = Order.objects.all()


class OrderUpdateView(generics.UpdateAPIView):
    """PATCH /api/orders/<id>/ — update order status (admin only)"""
    serializer_class = OrderSerializer
    queryset = Order.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, *args, **kwargs):
        order = self.get_object()
        status = request.data.get('status')
        
        if status and status in dict(Order.STATUS_CHOICES):
            order.status = status
            order.save()
        
        serializer = self.get_serializer(order)
        return Response(serializer.data)


# ── REWARD COUNTER ───────────────────────────────────────────────────────────

@api_view(['GET'])
def reward_counter_view(request):
    """GET /api/reward/ — current reward counter state"""
    counter = RewardCounter.get()
    serializer = RewardCounterSerializer(counter)
    return Response(serializer.data)


# ── WINNERS ──────────────────────────────────────────────────────────────────

class WinnerListView(generics.ListAPIView):
    """GET /api/winners/ — public list of past winners"""
    serializer_class = WinnerSerializer
    queryset = Winner.objects.filter(announced=True).order_by('-created_at')


# ── HEALTH CHECK ─────────────────────────────────────────────────────────────

@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok', 'message': 'Gobez API is running'})


# ── AUTHENTICATION ────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_view(request):
    """POST /api/auth/register/ — user registration"""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Registration successful!',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
            },
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    """POST /api/auth/login/ — user login"""
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Login successful!',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
            },
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    """POST /api/auth/logout/ — user logout"""
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def profile_view(request):
    """GET /api/auth/profile/ — get current user profile"""
    try:
        profile = request.user.profile
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)
    except UserProfile.DoesNotExist:
        return Response({'error': 'Profile not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['PUT', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_profile_view(request):
    """PUT/PATCH /api/auth/profile/ — update current user profile"""
    try:
        profile = request.user.profile
        serializer = UserUpdateSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except UserProfile.DoesNotExist:
        return Response({'error': 'Profile not found'}, status=status.HTTP_404_NOT_FOUND)


# ── IMAGE UPLOAD ─────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def image_upload_view(request):
    """POST /api/upload/image/ — upload image for products, creators, or avatars"""
    from .serializers import ImageUploadSerializer
    
    if 'image' not in request.FILES:
        return Response({'error': 'No image file provided'}, status=status.HTTP_400_BAD_REQUEST)
    
    serializer = ImageUploadSerializer(data=request.data)
    if serializer.is_valid():
        image = serializer.validated_data['image']
        image_type = serializer.validated_data['type']
        
        # Generate unique filename
        import uuid
        ext = image.name.split('.')[-1]
        filename = f"{uuid.uuid4()}.{ext}"
        
        # Save to appropriate directory based on type
        if image_type == 'product':
            path = f"products/{filename}"
        elif image_type == 'creator':
            path = f"creators/{filename}"
        else:  # avatar
            path = f"avatars/{filename}"
        
        # Save the file
        from django.core.files.storage import default_storage
        saved_path = default_storage.save(path, image)
        
        # Return the URL
        image_url = request.build_absolute_uri(f"/media/{saved_path}")
        
        return Response({
            'url': image_url,
            'path': saved_path,
            'type': image_type
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ── PAYMENT PROCESSING ───────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_payment_view(request):
    """POST /api/payment/create/ — initiate payment for an order"""
    serializer = PaymentCreateSerializer(data=request.data)
    if serializer.is_valid():
        order_id = serializer.validated_data['order_id']
        payment_method = serializer.validated_data['payment_method']
        phone_number = serializer.validated_data['phone_number']
        callback_url = serializer.validated_data.get('callback_url', '')
        
        try:
            order = Order.objects.get(id=order_id)
            
            # Get payment service
            payment_service = get_payment_service(payment_method)
            if not payment_service:
                return Response(
                    {'error': 'Invalid payment method'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create payment with service
            payment_result = payment_service.create_payment(
                amount=float(order.total),
                phone_number=phone_number,
                order_id=order_id,
                callback_url=callback_url
            )
            
            # Create payment transaction record
            transaction = PaymentTransaction.objects.create(
                order=order,
                payment_method=payment_method,
                transaction_id=payment_result['transaction_id'],
                amount=order.total,
                payment_url=payment_result.get('payment_url', ''),
                callback_url=callback_url,
                raw_response=payment_result,
                status='processing'
            )
            
            return Response({
                'success': True,
                'transaction_id': transaction.transaction_id,
                'payment_url': payment_result.get('payment_url'),
                'amount': float(order.total),
                'expires_at': payment_result.get('expires_at'),
                'message': f'{payment_method} payment initiated. Complete payment to confirm order.'
            }, status=status.HTTP_201_CREATED)
            
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def verify_payment_view(request):
    """POST /api/payment/verify/ — verify payment status"""
    transaction_id = request.data.get('transaction_id')
    
    if not transaction_id:
        return Response({'error': 'transaction_id required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        transaction = PaymentTransaction.objects.get(transaction_id=transaction_id)
        
        # Get payment service
        payment_service = get_payment_service(transaction.payment_method)
        if not payment_service:
            return Response({'error': 'Invalid payment method'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Verify payment with service
        verification_result = payment_service.verify_payment(transaction_id)
        
        if verification_result.get('success'):
            transaction.mark_completed()
            transaction.order.status = 'confirmed'
            transaction.order.save()
            
            return Response({
                'success': True,
                'status': 'completed',
                'transaction_id': transaction_id,
                'order_id': transaction.order.id,
                'verified_at': transaction.verified_at.isoformat()
            })
        else:
            transaction.mark_failed(verification_result.get('error', 'Verification failed'))
            return Response({
                'success': False,
                'status': 'failed',
                'error': verification_result.get('error', 'Verification failed')
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except PaymentTransaction.DoesNotExist:
        return Response({'error': 'Transaction not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def payment_status_view(request, transaction_id):
    """GET /api/payment/<transaction_id>/status/ — get payment transaction status"""
    try:
        transaction = PaymentTransaction.objects.get(transaction_id=transaction_id)
        serializer = PaymentTransactionSerializer(transaction)
        return Response(serializer.data)
    except PaymentTransaction.DoesNotExist:
        return Response({'error': 'Transaction not found'}, status=status.HTTP_404_NOT_FOUND)


# ── WINNER SELECTION ADMIN ───────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def select_winner_view(request):
    """POST /api/admin/select-winner/ — manually trigger winner selection for current batch"""
    from .winner_selection import WinnerSelector
    
    try:
        selector = WinnerSelector()
        counter = selector.check_and_select_winners()
        
        return Response({
            'success': True,
            'new_winners': len(counter),
            'message': f'Selected {len(counter)} new winner(s)'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def select_winner_for_batch_view(request, batch_number):
    """POST /api/admin/select-winner/<batch_number>/ — manually select winner for specific batch"""
    from .winner_selection import WinnerSelector
    
    try:
        selector = WinnerSelector()
        winner = selector.select_winner_manually(batch_number)
        
        return Response({
            'success': True,
            'winner_id': winner.id,
            'batch_number': batch_number,
            'winner_name': f'{winner.order.first_name} {winner.order.last_name}',
            'prize_amount': float(winner.prize_amount)
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def batch_stats_view(request, batch_number):
    """GET /api/admin/batch/<batch_number>/stats/ — get statistics for a specific batch"""
    from .winner_selection import WinnerSelector
    
    try:
        selector = WinnerSelector()
        stats = selector.get_batch_statistics(batch_number)
        return Response(stats)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
