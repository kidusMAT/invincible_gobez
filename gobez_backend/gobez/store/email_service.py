"""
Email notification service for Gobez.
Handles sending emails for orders, winners, and other important updates.
"""

from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from django.utils import timezone


class EmailService:
    """
    Service for sending various types of transactional emails.
    """
    
    def __init__(self):
        self.default_from = getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@gobez.et')
        self.frontend_url = getattr(settings, 'FRONTEND_URL', 'https://gobez.et')
    
    def send_order_confirmation(self, order):
        """
        Send order confirmation email to customer.
        
        Args:
            order: Order object
        """
        subject = f'Order #{order.id} Confirmed - Gobez'
        
        context = {
            'order': order,
            'order_items': order.items.all(),
            'frontend_url': self.frontend_url,
            'reward_entry': order.reward_entry,
            'batch_number': order.batch_number,
        }
        
        # Create HTML email body
        html_message = render_to_string('emails/order_confirmation.html', context)
        plain_message = render_to_string('emails/order_confirmation.txt', context)
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=[order.email] if order.email else [order.phone],
            html_message=html_message,
            fail_silently=False
        )
    
    def send_order_status_update(self, order, previous_status):
        """
        Send order status update email to customer.
        
        Args:
            order: Order object
            previous_status: Previous status string
        """
        subject = f'Order #{order.id} Status Update - {order.status.title()}'
        
        context = {
            'order': order,
            'previous_status': previous_status,
            'frontend_url': self.frontend_url,
        }
        
        html_message = render_to_string('emails/order_status_update.html', context)
        plain_message = render_to_string('emails/order_status_update.txt', context)
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=[order.email] if order.email else [order.phone],
            html_message=html_message,
            fail_silently=False
        )
    
    def send_winner_notification(self, winner):
        """
        Send winner notification email.
        
        Args:
            winner: Winner object
        """
        subject = f'🎉 Congratulations! You won {winner.prize_amount} ETB!'
        
        context = {
            'winner': winner,
            'order': winner.order,
            'frontend_url': self.frontend_url,
        }
        
        html_message = render_to_string('emails/winner_notification.html', context)
        plain_message = render_to_string('emails/winner_notification.txt', context)
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=[winner.order.email] if winner.order.email else [winner.order.phone],
            html_message=html_message,
            fail_silently=False
        )
    
    def send_winner_announcement(self, winner):
        """
        Send winner announcement to admin team.
        
        Args:
            winner: Winner object
        """
        subject = f'Winner Selected - Batch #{winner.batch_number}'
        
        context = {
            'winner': winner,
            'order': winner.order,
            'frontend_url': self.frontend_url,
        }
        
        html_message = render_to_string('emails/winner_announcement.html', context)
        plain_message = render_to_string('emails/winner_announcement.txt', context)
        
        admin_emails = getattr(settings, 'ADMIN_EMAILS', ['admin@gobez.et'])
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=admin_emails,
            html_message=html_message,
            fail_silently=False
        )
    
    def send_creator_application_received(self, application):
        """
        Send confirmation email for creator application.
        
        Args:
            application: CreatorApplication object
        """
        subject = 'Creator Application Received - Gobez'
        
        context = {
            'application': application,
            'frontend_url': self.frontend_url,
        }
        
        html_message = render_to_string('emails/creator_application_received.html', context)
        plain_message = render_to_string('emails/creator_application_received.txt', context)
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=[application.phone],  # Using phone as identifier
            html_message=html_message,
            fail_silently=False
        )
    
    def send_creator_application_approved(self, creator):
        """
        Send approval email to creator.
        
        Args:
            creator: Creator object
        """
        subject = 'Welcome to Gobez! Your application has been approved'
        
        context = {
            'creator': creator,
            'frontend_url': self.frontend_url,
        }
        
        html_message = render_to_string('emails/creator_approved.html', context)
        plain_message = render_to_string('emails/creator_approved.txt', context)
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=[creator.email] if creator.email else [creator.phone],
            html_message=html_message,
            fail_silently=False
        )
    
    def send_reward_counter_notification(self, current, threshold):
        """
        Send notification when reward counter is close to completion.
        
        Args:
            current: Current counter value
            threshold: Threshold value
        """
        subject = f'Reward Counter at {current}/{threshold} - Almost there!'
        
        context = {
            'current': current,
            'threshold': threshold,
            'remaining': threshold - current,
            'frontend_url': self.frontend_url,
        }
        
        html_message = render_to_string('emails/reward_counter_notification.html', context)
        plain_message = render_to_string('emails/reward_counter_notification.txt', context)
        
        # Send to all subscribed users (would need user subscription model)
        # For now, send to admins
        admin_emails = getattr(settings, 'ADMIN_EMAILS', ['admin@gobez.et'])
        
        return send_mail(
            subject=subject,
            message=plain_message,
            from_email=self.default_from,
            recipient_list=admin_emails,
            html_message=html_message,
            fail_silently=False
        )


def send_order_confirmation_email(order):
    """Convenience function to send order confirmation email."""
    service = EmailService()
    return service.send_order_confirmation(order)


def send_winner_notification_email(winner):
    """Convenience function to send winner notification email."""
    service = EmailService()
    return service.send_winner_notification(winner)


def send_winner_announcement_email(winner):
    """Convenience function to send winner announcement to admins."""
    service = EmailService()
    return service.send_winner_announcement(winner)
