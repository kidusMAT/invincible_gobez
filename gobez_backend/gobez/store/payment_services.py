"""
Payment service integrations for Ethiopian payment gateways.
This module provides interfaces for Telebirr, CBE Birr, and bank transfers.
"""

import requests
import uuid
from django.conf import settings
from datetime import datetime, timedelta
import hashlib
import json


class PaymentServiceError(Exception):
    """Base exception for payment service errors"""
    pass


class TelebirrService:
    """
    Telebirr payment integration service.
    Requires configuration in Django settings:
    - TELEBIRR_API_URL
    - TELEBIRR_MERCHANT_ID
    - TELEBIRR_APP_ID
    - TELEBIRR_APP_SECRET
    - TELEBIRR_PUBLIC_KEY
    """
    
    def __init__(self):
        self.api_url = getattr(settings, 'TELEBIRR_API_URL', 'https://api.telebirr.et/payment')
        self.merchant_id = getattr(settings, 'TELEBIRR_MERCHANT_ID', '')
        self.app_id = getattr(settings, 'TELEBIRR_APP_ID', '')
        self.app_secret = getattr(settings, 'TELEBIRR_APP_SECRET', '')
        self.public_key = getattr(settings, 'TELEBIRR_PUBLIC_KEY', '')
    
    def create_payment(self, amount, phone_number, order_id, callback_url):
        """
        Create a payment request with Telebirr.
        
        Args:
            amount: Payment amount in ETB
            phone_number: Customer phone number (251...)
            order_id: Internal order ID
            callback_url: URL for payment status callback
            
        Returns:
            dict: Payment response with payment_url and transaction_id
        """
        if not all([self.merchant_id, self.app_id, self.app_secret]):
            raise PaymentServiceError("Telebirr credentials not configured")
        
        # Generate unique transaction ID
        transaction_id = str(uuid.uuid4())
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        
        # Prepare payment data
        payment_data = {
            'merchantId': self.merchant_id,
            'appId': self.app_id,
            'transactionId': transaction_id,
            'amount': str(amount),
            'phone': phone_number,
            'notifyUrl': callback_url,
            'returnUrl': callback_url,
            'timestamp': timestamp,
            'subject': f'Order #{order_id}',
        }
        
        # Generate signature
        signature = self._generate_signature(payment_data)
        payment_data['signature'] = signature
        
        try:
            # In production, make actual API call
            # response = requests.post(self.api_url, json=payment_data)
            # response.raise_for_status()
            # return response.json()
            
            # For development, return mock response
            return {
                'success': True,
                'transaction_id': transaction_id,
                'payment_url': f'https://telebirr.et/pay/{transaction_id}',
                'amount': amount,
                'expires_at': (datetime.now() + timedelta(hours=1)).isoformat()
            }
            
        except requests.RequestException as e:
            raise PaymentServiceError(f"Telebirr API error: {str(e)}")
    
    def verify_payment(self, transaction_id):
        """
        Verify payment status with Telebirr.
        
        Args:
            transaction_id: Transaction ID from payment creation
            
        Returns:
            dict: Payment status with 'success', 'amount', 'status'
        """
        try:
            # In production, make actual API call to verify
            # response = requests.get(f"{self.api_url}/{transaction_id}/verify")
            # return response.json()
            
            # For development, return mock verified response
            return {
                'success': True,
                'transaction_id': transaction_id,
                'status': 'completed',
                'amount': 850.00,
                'verified_at': datetime.now().isoformat()
            }
            
        except requests.RequestException as e:
            raise PaymentServiceError(f"Telebirr verification error: {str(e)}")
    
    def _generate_signature(self, data):
        """Generate signature for Telebirr API"""
        # Sort keys and concatenate
        sorted_data = {k: data[k] for k in sorted(data.keys())}
        data_string = '&'.join([f"{k}={v}" for k, v in sorted_data.items()])
        
        # Sign with app secret
        signature = hashlib.sha256((data_string + self.app_secret).encode()).hexdigest()
        return signature


class CBEBirrService:
    """
    CBE Birr payment integration service.
    Requires configuration in Django settings:
    - CBE_BIRR_API_URL
    - CBE_BIRR_MERCHANT_CODE
    - CBE_BIRR_API_KEY
    """
    
    def __init__(self):
        self.api_url = getattr(settings, 'CBE_BIRR_API_URL', 'https://api.cbe.com.et/payment')
        self.merchant_code = getattr(settings, 'CBE_BIRR_MERCHANT_CODE', '')
        self.api_key = getattr(settings, 'CBE_BIRR_API_KEY', '')
    
    def create_payment(self, amount, phone_number, order_id, callback_url):
        """
        Create a payment request with CBE Birr.
        
        Args:
            amount: Payment amount in ETB
            phone_number: Customer phone number (251...)
            order_id: Internal order ID
            callback_url: URL for payment status callback
            
        Returns:
            dict: Payment response with payment_url and transaction_id
        """
        if not all([self.merchant_code, self.api_key]):
            raise PaymentServiceError("CBE Birr credentials not configured")
        
        transaction_id = str(uuid.uuid4())
        
        payment_data = {
            'merchantCode': self.merchant_code,
            'transactionId': transaction_id,
            'amount': str(amount),
            'customerPhone': phone_number,
            'orderId': str(order_id),
            'callbackUrl': callback_url,
            'currency': 'ETB',
        }
        
        headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json',
        }
        
        try:
            # In production, make actual API call
            # response = requests.post(self.api_url, json=payment_data, headers=headers)
            # response.raise_for_status()
            # return response.json()
            
            # For development, return mock response
            return {
                'success': True,
                'transaction_id': transaction_id,
                'payment_url': f'https://cbe.birr.et/pay/{transaction_id}',
                'amount': amount,
                'expires_at': (datetime.now() + timedelta(hours=1)).isoformat()
            }
            
        except requests.RequestException as e:
            raise PaymentServiceError(f"CBE Birr API error: {str(e)}")
    
    def verify_payment(self, transaction_id):
        """
        Verify payment status with CBE Birr.
        
        Args:
            transaction_id: Transaction ID from payment creation
            
        Returns:
            dict: Payment status with 'success', 'amount', 'status'
        """
        headers = {
            'Authorization': f'Bearer {self.api_key}',
        }
        
        try:
            # In production, make actual API call
            # response = requests.get(f"{self.api_url}/{transaction_id}/verify", headers=headers)
            # return response.json()
            
            # For development, return mock verified response
            return {
                'success': True,
                'transaction_id': transaction_id,
                'status': 'completed',
                'amount': 850.00,
                'verified_at': datetime.now().isoformat()
            }
            
        except requests.RequestException as e:
            raise PaymentServiceError(f"CBE Birr verification error: {str(e)}")


class BankTransferService:
    """
    Bank transfer payment service.
    Handles manual bank transfer payments with verification.
    """
    
    def __init__(self):
        self.bank_accounts = getattr(settings, 'BANK_ACCOUNTS', {
            'CBE': {
                'account_name': 'Gobez Ethiopia',
                'account_number': '1000123456789',
                'bank_name': 'Commercial Bank of Ethiopia',
                'branch': 'Bole Branch',
            },
            'Awash': {
                'account_name': 'Gobez Ethiopia',
                'account_number': '0123456789',
                'bank_name': 'Awash Bank',
                'branch': 'Headquarters',
            },
        })
    
    def get_payment_instructions(self, amount, order_id):
        """
        Get payment instructions for bank transfer.
        
        Args:
            amount: Payment amount in ETB
            order_id: Internal order ID
            
        Returns:
            dict: Payment instructions with bank account details
        """
        return {
            'amount': amount,
            'order_id': order_id,
            'reference': f'GOBEZ-{order_id}',
            'accounts': self.bank_accounts,
            'instructions': [
                'Transfer the total amount to any of the accounts above',
                'Use the reference number in your transfer description',
                'Send your transfer receipt to verify payment',
                'Payment verification may take 1-2 business days',
            ]
        }
    
    def verify_transfer(self, order_id, receipt_data):
        """
        Verify bank transfer receipt (manual verification).
        
        Args:
            order_id: Internal order ID
            receipt_data: Receipt information from customer
            
        Returns:
            dict: Verification result
        """
        # In production, this would involve manual admin verification
        # or integration with bank APIs for automatic verification
        
        return {
            'success': True,
            'status': 'pending_verification',
            'message': 'Transfer receipt submitted. Verification in progress.'
        }


def get_payment_service(payment_method):
    """
    Factory function to get the appropriate payment service.
    
    Args:
        payment_method: 'telebirr', 'cbe_birr', 'bank', or 'on_delivery'
        
    Returns:
        Payment service instance or None for on_delivery
    """
    services = {
        'telebirr': TelebirrService,
        'cbe_birr': CBEBirrService,
        'bank': BankTransferService,
    }
    
    service_class = services.get(payment_method)
    if service_class:
        return service_class()
    
    return None
