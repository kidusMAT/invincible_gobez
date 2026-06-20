from django.contrib import admin
from django.utils.html import format_html
from .models import (
    Creator, CreatorApplication, Product, ProductSize,
    Order, OrderItem, RewardCounter, Winner
)


@admin.register(Creator)
class CreatorAdmin(admin.ModelAdmin):
    list_display  = ['name', 'handle', 'platform', 'followers', 'is_verified', 'status', 'created_at']
    list_filter   = ['status', 'is_verified', 'platform']
    search_fields = ['name', 'handle', 'phone']
    list_editable = ['status', 'is_verified']
    readonly_fields = ['created_at']


@admin.register(CreatorApplication)
class CreatorApplicationAdmin(admin.ModelAdmin):
    list_display  = ['name', 'handle', 'platform', 'phone', 'reviewed', 'created_at']
    list_filter   = ['reviewed', 'platform']
    search_fields = ['name', 'handle', 'phone']
    list_editable = ['reviewed']
    readonly_fields = ['created_at']
    actions = ['approve_as_creator']

    def approve_as_creator(self, request, queryset):
        for app in queryset:
            Creator.objects.get_or_create(
                handle=app.handle,
                defaults={
                    'name'    : app.name,
                    'phone'   : app.phone,
                    'platform': app.platform,
                    'status'  : 'approved',
                }
            )
            app.reviewed = True
            app.save()
        self.message_user(request, f'{queryset.count()} creator(s) approved.')
    approve_as_creator.short_description = 'Approve selected applications as creators'


class ProductSizeInline(admin.TabularInline):
    model = ProductSize
    extra = 4


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display  = ['name', 'creator', 'category', 'price', 'stock', 'badge', 'is_active', 'created_at']
    list_filter   = ['category', 'badge', 'is_active', 'creator']
    search_fields = ['name', 'creator__name']
    list_editable = ['stock', 'badge', 'is_active']
    inlines       = [ProductSizeInline]
    readonly_fields = ['created_at']


class OrderItemInline(admin.TabularInline):
    model         = OrderItem
    extra         = 0
    readonly_fields = ['product', 'size', 'quantity', 'price', 'line_total']
    can_delete    = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display    = ['id', 'full_name', 'phone', 'city', 'payment_method',
                       'status', 'total', 'reward_entry', 'batch_number', 'created_at']
    list_filter     = ['status', 'payment_method', 'city']
    search_fields   = ['first_name', 'last_name', 'phone', 'email']
    list_editable   = ['status']
    readonly_fields = ['subtotal', 'total', 'reward_entry', 'batch_number', 'created_at', 'updated_at']
    inlines         = [OrderItemInline]

    def full_name(self, obj):
        return f'{obj.first_name} {obj.last_name}'
    full_name.short_description = 'Customer'


@admin.register(RewardCounter)
class RewardCounterAdmin(admin.ModelAdmin):
    list_display  = ['total_sales', 'current_batch', 'batch_number', 'updated_at']
    readonly_fields = ['updated_at']

    def has_add_permission(self, request):
        return not RewardCounter.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Winner)
class WinnerAdmin(admin.ModelAdmin):
    list_display  = ['winner_name', 'batch_number', 'prize_amount', 'paid', 'announced', 'created_at']
    list_filter   = ['paid', 'announced']
    list_editable = ['paid', 'announced']
    readonly_fields = ['created_at']
    actions = ['mark_as_paid', 'mark_as_announced']

    def winner_name(self, obj):
        return f'{obj.order.first_name} {obj.order.last_name}'
    winner_name.short_description = 'Winner'

    def mark_as_paid(self, request, queryset):
        for w in queryset:
            w.mark_paid()
        self.message_user(request, f'{queryset.count()} winner(s) marked as paid.')
    mark_as_paid.short_description = 'Mark selected as paid'

    def mark_as_announced(self, request, queryset):
        queryset.update(announced=True)
        self.message_user(request, f'{queryset.count()} winner(s) marked as announced.')
    mark_as_announced.short_description = 'Mark selected as announced'
