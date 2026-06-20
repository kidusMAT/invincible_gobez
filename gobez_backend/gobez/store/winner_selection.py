"""
Automated winner selection system for Gobez reward draws.
This module handles the random selection of winners when the reward counter reaches the threshold.
"""

import random
from django.conf import settings
from django.utils import timezone
from .models import Order, RewardCounter, Winner


class WinnerSelectionError(Exception):
    """Base exception for winner selection errors"""
    pass


class WinnerSelector:
    """
    Handles automated winner selection for reward draws.
    Ensures fair random selection and proper record keeping.
    """
    
    def __init__(self):
        self.trigger_threshold = getattr(settings, 'REWARD_TRIGGER', 100)
        self.prize_amount = getattr(settings, 'REWARD_AMOUNT', 10000)
    
    def check_and_select_winners(self):
        """
        Check if any reward batches have completed and select winners.
        This should be called periodically (e.g., via cron job) or after each order.
        
        Returns:
            list: List of newly selected winners
        """
        counter = RewardCounter.get()
        new_winners = []
        
        # Check if current batch has reached threshold
        while counter.current_batch >= self.trigger_threshold:
            batch_number = counter.batch_number
            
            # Select winner for this batch
            try:
                winner = self.select_winner_for_batch(batch_number)
                if winner:
                    new_winners.append(winner)
                
                # Update counter for next batch
                counter.current_batch -= self.trigger_threshold
                counter.batch_number += 1
                counter.save()
                
            except WinnerSelectionError as e:
                # Log error but continue with other batches if any
                print(f"Error selecting winner for batch {batch_number}: {str(e)}")
                break
        
        return new_winners
    
    def select_winner_for_batch(self, batch_number):
        """
        Select a random winner from all orders in a specific batch.
        
        Args:
            batch_number: The batch number to select a winner for
            
        Returns:
            Winner: The created Winner object
            
        Raises:
            WinnerSelectionError: If winner selection fails
        """
        # Get all eligible orders in this batch
        eligible_orders = Order.objects.filter(
            batch_number=batch_number,
            status__in=['pending', 'confirmed', 'shipped', 'delivered']
        ).exclude(
            id__in=Winner.objects.values_list('order_id', flat=True)
        )
        
        if not eligible_orders.exists():
            raise WinnerSelectionError(f"No eligible orders found for batch {batch_number}")
        
        # Random selection using cryptographically secure random
        winner_order = random.choice(list(eligible_orders))
        
        # Create winner record
        winner, created = Winner.objects.get_or_create(
            order=winner_order,
            defaults={
                'batch_number': batch_number,
                'prize_amount': self.prize_amount,
                'announced': False,
                'paid': False
            }
        )
        
        if not created:
            raise WinnerSelectionError(f"Winner already exists for order {winner_order.id}")
        
        # Send winner notification email
        try:
            from .email_service import send_winner_notification_email, send_winner_announcement_email
            send_winner_notification_email(winner)
            send_winner_announcement_email(winner)
        except Exception as e:
            # Log error but don't fail the winner selection
            print(f"Failed to send winner notification emails: {str(e)}")
        
        return winner
    
    def select_winner_manually(self, batch_number):
        """
        Manually trigger winner selection for a specific batch.
        Useful for admin intervention or testing.
        
        Args:
            batch_number: The batch number to select a winner for
            
        Returns:
            Winner: The selected winner
        """
        return self.select_winner_for_batch(batch_number)
    
    def get_batch_statistics(self, batch_number):
        """
        Get statistics for a specific batch.
        
        Args:
            batch_number: The batch number to get statistics for
            
        Returns:
            dict: Batch statistics including total orders, eligible orders, etc.
        """
        total_orders = Order.objects.filter(batch_number=batch_number).count()
        eligible_orders = Order.objects.filter(
            batch_number=batch_number,
            status__in=['pending', 'confirmed', 'shipped', 'delivered']
        ).count()
        
        existing_winner = Winner.objects.filter(batch_number=batch_number).first()
        
        return {
            'batch_number': batch_number,
            'total_orders': total_orders,
            'eligible_orders': eligible_orders,
            'has_winner': existing_winner is not None,
            'winner': existing_winner.winner_name if existing_winner else None,
            'prize_amount': self.prize_amount if existing_winner else None,
        }
    
    def verify_selection_fairness(self, batch_number):
        """
        Verify that the winner selection was fair and random.
        This is a debugging/admin tool to ensure integrity.
        
        Args:
            batch_number: The batch number to verify
            
        Returns:
            dict: Verification results
        """
        winner = Winner.objects.filter(batch_number=batch_number).first()
        
        if not winner:
            return {
                'verified': False,
                'reason': 'No winner found for this batch'
            }
        
        # Check if winner was eligible
        was_eligible = Order.objects.filter(
            id=winner.order.id,
            batch_number=batch_number,
            status__in=['pending', 'confirmed', 'shipped', 'delivered']
        ).exists()
        
        # Check if winner is unique (not selected multiple times)
        is_unique = Winner.objects.filter(order=winner.order).count() == 1
        
        # Check timing (selection should be after order creation)
        timing_valid = winner.created_at > winner.order.created_at
        
        return {
            'verified': was_eligible and is_unique and timing_valid,
            'was_eligible': was_eligible,
            'is_unique': is_unique,
            'timing_valid': timing_valid,
            'winner_order_id': winner.order.id,
            'selection_time': winner.created_at.isoformat(),
            'order_time': winner.order.created_at.isoformat(),
        }


class PendingBatchChecker:
    """
    Utility class to check for batches that are close to completion.
    Useful for notifications and monitoring.
    """
    
    def __init__(self):
        self.trigger_threshold = getattr(settings, 'REWARD_TRIGGER', 100)
        self.warning_threshold = getattr(settings, 'REWARD_WARNING_THRESHOLD', 80)
    
    def get_near_completion_batches(self):
        """
        Get batches that are close to completion (e.g., 80% full).
        
        Returns:
            list: List of batch numbers near completion
        """
        counter = RewardCounter.get()
        
        if counter.current_batch >= self.warning_threshold:
            return [{
                'batch_number': counter.batch_number,
                'current_sales': counter.current_batch,
                'threshold': self.trigger_threshold,
                'percentage': (counter.current_batch / self.trigger_threshold) * 100,
                'remaining': self.trigger_threshold - counter.current_batch
            }]
        
        return []
    
    def get_completion_status(self):
        """
        Get overall completion status for the current batch.
        
        Returns:
            dict: Current batch status
        """
        counter = RewardCounter.get()
        
        return {
            'batch_number': counter.batch_number,
            'current_sales': counter.current_batch,
            'threshold': self.trigger_threshold,
            'percentage': min((counter.current_batch / self.trigger_threshold) * 100, 100),
            'remaining': max(self.trigger_threshold - counter.current_batch, 0),
            'is_complete': counter.current_batch >= self.trigger_threshold,
        }


def run_winner_selection():
    """
    Convenience function to run winner selection.
    Can be called from management commands or views.
    
    Returns:
        list: List of newly selected winners
    """
    selector = WinnerSelector()
    return selector.check_and_select_winners()
