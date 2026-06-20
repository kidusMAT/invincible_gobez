from django.urls import path
from . import views

urlpatterns = [
    # Health
    path('', views.health_check, name='health'),

    # Authentication
    path('auth/register/', views.register_view, name='register'),
    path('auth/login/',    views.login_view, name='login'),
    path('auth/logout/',   views.logout_view, name='logout'),
    path('auth/profile/',  views.profile_view, name='profile'),
    path('auth/profile/update/', views.update_profile_view, name='update-profile'),

    # Image Upload
    path('upload/image/', views.image_upload_view, name='image-upload'),

    # Payment Processing
    path('payment/create/', views.create_payment_view, name='payment-create'),
    path('payment/verify/', views.verify_payment_view, name='payment-verify'),
    path('payment/<str:transaction_id>/status/', views.payment_status_view, name='payment-status'),

    # Winner Selection Admin
    path('admin/select-winner/', views.select_winner_view, name='admin-select-winner'),
    path('admin/select-winner/<int:batch_number>/', views.select_winner_for_batch_view, name='admin-select-winner-batch'),
    path('admin/batch/<int:batch_number>/stats/', views.batch_stats_view, name='admin-batch-stats'),

    # Creators
    path('creators/',        views.CreatorListView.as_view(),       name='creator-list'),
    path('creators/<int:pk>/', views.CreatorDetailView.as_view(),   name='creator-detail'),
    path('creators/apply/',  views.CreatorApplicationView.as_view(), name='creator-apply'),

    # Products
    path('products/',           views.ProductListView.as_view(),   name='product-list'),
    path('products/<int:pk>/',  views.ProductDetailView.as_view(), name='product-detail'),

    # Orders
    path('orders/',            views.OrderCreateView.as_view(),  name='order-create'),
    path('orders/<int:pk>/',   views.OrderDetailView.as_view(),  name='order-detail'),
    path('orders/<int:pk>/update/', views.OrderUpdateView.as_view(), name='order-update'),

    # Reward
    path('reward/',   views.reward_counter_view, name='reward-counter'),

    # Winners
    path('winners/',  views.WinnerListView.as_view(), name='winner-list'),
]
