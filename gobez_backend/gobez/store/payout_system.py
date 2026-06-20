"""
Revenue payout system for creator payments.
Handles calculation, tracking, and processing of creator revenue shares.
"""

from django.db.models import Sum, Q
from django.utils import timezone
from django.conf import settings
from .models import Creator, Order, OrderItem, Product


class PayoutCalculationError(Exception):
    """Base exception for payout calculation errors"""
    pass


class PayoutCalculator:
    """
    Calculates creator revenue shares based on product sales.
    """
    
    def __init__(self):
        self.default_revenue_share = 30  # Default 30% revenue share
    
    def calculate_creator_revenue(self, creator_id, start_date=None, end_date=None):
        """
        Calculate total revenue for a creator within a date range.
        
        Args:
            creator_id: Creator ID
            start_date: Start date for calculation (optional)
            end_date: End date for calculation (optional)
            
        Returns:
            dict: Revenue breakdown including total sales, creator share, etc.
        """
        try:
            creator = Creator.objects.get(id=creator_id)
        except Creator.DoesNotExist:
            raise PayoutCalculationError(f"Creator {creator_id} not found")
        
        # Get all products by this creator
        products = Product.objects.filter(creator=creator)
        
        # Build order items query
        order_items_query = OrderItem.objects.filter(product__in=products)
        
        # Filter by date range if provided
        if start_date:
            order_items_query = order_items_query.filter(order__created_at__gte=start_date)
        if end_date:
            order_items_query = order_items_query.filter(order__created_at__lte=end_date)
        
        # Only include delivered/paid orders
        order_items_query = order_items_query.filter(
            order__status__in=['delivered', 'confirmed']
        )
        
        # Calculate totals
        total_sales = order_items_query.aggregate(
            total_revenue=Sum('price'),
            total_quantity=Sum('quantity')
        )
        
        total_revenue = total_sales['total_revenue'] or 0
        total_quantity = total_sales['total_quantity'] or 0
        
        # Calculate creator's share
        revenue_share = creator.revenue_share or self.default_revenue_share
        creator_revenue = (total_revenue * revenue_share) / 100
        
        # Get order count
        order_count = order_items_query.values('order').distinct().count()
        
        return {
            'creator_id': creator.id,
            'creator_name': creator.name,
            'revenue_share': revenue_share,
            'total_sales': total_revenue,
            'total_quantity': total_quantity,
            'creator_revenue': creator_revenue,
            'order_count': order_count,
            'start_date': start_date.isoformat() if start_date else None,
            'end_date': end_date.isoformat() if end_date else None,
            'calculated_at': timezone.now().isoformat(),
        }
    
    def calculate_all_creators_revenue(self, start_date=None, end_date=None):
        """
        Calculate revenue for all creators within a date range.
        
        Args:
            start_date: Start date for calculation (optional)
            end_date: End date for calculation (optional)
            
        Returns:
            list: List of revenue calculations for all creators
        """
        creators = Creator.objects.filter(status='approved')
        results = []
        
        for creator in creators:
            try:
                revenue = self.calculate_creator_revenue(creator.id, start_date, end_date)
                results.append(revenue)
            except PayoutCalculationError:
                continue
        
        return results
    
    def calculate_product_revenue(self, product_id):
        """
        Calculate revenue for a specific product.
        
        Args:
            product_id: Product ID
            
        Returns:
            dict: Product revenue breakdown
        """
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            raise PayoutCalculationError(f"Product {product_id} not found")
        
        # Get order items for this product
        order_items = OrderItem.objects.filter(
            product=product,
            order__status__in=['delivered', 'confirmed']
        )
        
        total_sales = order_items.aggregate(
            total_revenue=Sum('price'),
            total_quantity=Sum('quantity')
        )
        
        total_revenue = total_sales['total_revenue'] or 0
        total_quantity = total_sales['total_quantity'] or 0
        
        # Calculate creator's share
        revenue_share = product.creator.revenue_share or self.default_revenue_share
        creator_revenue = (total_revenue * revenue_share) / 100
        
        return {
            'product_id': product.id,
            'product_name': product.name,
            'creator_id': product.creator.id,
            'creator_name': product.creator.name,
            'revenue_share': revenue_share,
            'total_sales': total_revenue,
            'total_quantity': total_quantity,
            'creator_revenue': creator_revenue,
            'order_count': order_items.values('order').distinct().count(),
        }


class PayoutProcessor:
    """
    Processes and tracks creator payouts.
    """
    
    def __init__(self):
        self.calculator = PayoutCalculator()
        self.minimum_payout = getattr(settings, 'MINIMUM_PAYOUT_AMOUNT', 500)  # Minimum 500 ETB
    
    def process_monthly_payouts(self, year, month):
        """
        Process payouts for a specific month.
        
        Args:
            year: Year (e.g., 2024)
            month: Month (1-12)
            
        Returns:
            list: List of processed payouts
        """
        from datetime import datetime
        
        start_date = datetime(year, month, 1)
        if month == 12:
            end_date = datetime(year + 1, 1, 1)
        else:
            end_date = datetime(year, month + 1, 1)
        
        # Calculate revenue for all creators
        revenues = self.calculator.calculate_all_creators_revenue(start_date, end_date)
        
        # Filter creators who meet minimum payout threshold
        eligible_payouts = [
            r for r in revenues 
            if r['creator_revenue'] >= self.minimum_payout
        ]
        
        return eligible_payouts
    
    def create_payout_record(self, creator_id, amount, period_start, period_end):
        """
        Create a payout record for a creator.
        
        Args:
            creator_id: Creator ID
            amount: Payout amount
            period_start: Period start date
            period_end: Period end date
            
        Returns:
            dict: Payout record details
        """
        # This would create a Payout model if we had one
        # For now, return the details
        return {
            'creator_id': creator_id,
            'amount': amount,
            'period_start': period_start.isoformat(),
            'period_end': period_end.isoformat(),
            'status': 'pending',
            'created_at': timezone.now().isoformat(),
        }
    
    def get_payout_summary(self, creator_id):
        """
        Get payout summary for a creator.
        
        Args:
            creator_id: Creator ID
            
        Returns:
            dict: Payout summary
        """
        # Calculate total revenue for all time
        revenue = self.calculator.calculate_creator_revenue(creator_id)
        
        return {
            'creator_id': creator_id,
            'total_revenue': revenue['total_sales'],
            'total_creator_revenue': revenue['creator_revenue'],
            'total_orders': revenue['order_count'],
            'pending_payouts': 0,  # Would be calculated from payout records
            'completed_payouts': 0,  # Would be calculated from payout records
            'last_payout_date': None,  # Would be fetched from payout records
        }


def calculate_creator_revenue(creator_id, start_date=None, end_date=None):
    """Convenience function to calculate creator revenue."""
    calculator = PayoutCalculator()
    return calculator.calculate_creator_revenue(creator_id, start_date, end_date)


def calculate_all_creators_revenue(start_date=None, end_date=None):
    """Convenience function to calculate all creators revenue."""
    calculator = PayoutCalculator()
    return calculator.calculate_all_creators_revenue(start_date, end_date)
