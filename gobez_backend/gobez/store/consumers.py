import json
import asyncio
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import RewardCounter, Product


class RewardCounterConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time reward counter updates.
    Broadcasts changes to the reward counter (sales progress, countdown, etc.)
    """
    
    async def connect(self):
        await self.channel_layer.group_add('reward_updates', self.channel_name)
        await self.accept()
        
        # Send current state immediately
        await self.send_counter_update()
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard('reward_updates', self.channel_name)
    
    async def receive(self, text_data):
        # Handle incoming messages if needed
        pass
    
    async def send_counter_update(self):
        counter = await self.get_counter()
        await self.send(text_data=json.dumps({
            'type': 'counter_update',
            'data': {
                'total_sales': counter.total_sales,
                'current_batch': counter.current_batch,
                'batch_number': counter.batch_number,
                'progress_percent': self.calculate_progress(counter.current_batch),
                'updated_at': counter.updated_at.isoformat(),
            }
        }))
    
    @database_sync_to_async
    def get_counter(self):
        return RewardCounter.get()
    
    def calculate_progress(self, current_batch):
        from django.conf import settings
        trigger = getattr(settings, 'REWARD_TRIGGER', 100)
        return round((current_batch / trigger) * 100, 1) if trigger > 0 else 0


class StockUpdateConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time stock updates.
    Broadcasts changes to product stock levels.
    """
    
    async def connect(self):
        await self.channel_layer.group_add('stock_updates', self.channel_name)
        await self.accept()
        
        # Send current stock levels for active products
        await self.send_stock_update()
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard('stock_updates', self.channel_name)
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        
        if data.get('type') == 'subscribe_product':
            # Subscribe to specific product updates
            product_id = data.get('product_id')
            if product_id:
                await self.channel_layer.group_add(f'product_{product_id}', self.channel_name)
    
    async def send_stock_update(self):
        products = await self.get_active_products()
        await self.send(text_data=json.dumps({
            'type': 'stock_update',
            'data': products
        }))
    
    @database_sync_to_async
    def get_active_products(self):
        products = Product.objects.filter(is_active=True).values('id', 'name', 'stock', 'badge')
        return list(products)


class CountdownConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time countdown updates.
    Broadcasts countdown timer for reward draws.
    """
    
    async def connect(self):
        await self.channel_layer.group_add('countdown_updates', self.channel_name)
        await self.accept()
        
        # Start countdown loop
        self.countdown_task = asyncio.create_task(self.countdown_loop())
    
    async def disconnect(self, close_code):
        if hasattr(self, 'countdown_task'):
            self.countdown_task.cancel()
        await self.channel_layer.group_discard('countdown_updates', self.channel_name)
    
    async def countdown_loop(self):
        """Send countdown updates every second"""
        try:
            while True:
                await self.send_countdown_update()
                await asyncio.sleep(1)
        except asyncio.CancelledError:
            pass
    
    async def send_countdown_update(self):
        counter = await self.get_counter()
        from django.conf import settings
        trigger = getattr(settings, 'REWARD_TRIGGER', 100)
        remaining = max(trigger - counter.current_batch, 0)
        
        # Calculate estimated time based on recent sales rate
        # This is a simplified calculation
        estimated_seconds = remaining * 360  # Assume 1 sale per hour as baseline
        
        hours = estimated_seconds // 3600
        minutes = (estimated_seconds % 3600) // 60
        seconds = estimated_seconds % 60
        
        await self.send(text_data=json.dumps({
            'type': 'countdown_update',
            'data': {
                'remaining_sales': remaining,
                'estimated_time': {
                    'hours': hours,
                    'minutes': minutes,
                    'seconds': seconds,
                },
                'progress_percent': self.calculate_progress(counter.current_batch),
            }
        }))
    
    @database_sync_to_async
    def get_counter(self):
        return RewardCounter.get()
    
    def calculate_progress(self, current_batch):
        from django.conf import settings
        trigger = getattr(settings, 'REWARD_TRIGGER', 100)
        return round((current_batch / trigger) * 100, 1) if trigger > 0 else 0


# Helper function to broadcast updates to all connected clients
async def broadcast_counter_update():
    """Broadcast counter update to all connected clients"""
    from channels.layers import get_channel_layer
    channel_layer = get_channel_layer()
    
    counter = RewardCounter.get()
    from django.conf import settings
    trigger = getattr(settings, 'REWARD_TRIGGER', 100)
    
    await channel_layer.group_send(
        'reward_updates',
        {
            'type': 'counter_message',
            'data': {
                'total_sales': counter.total_sales,
                'current_batch': counter.current_batch,
                'batch_number': counter.batch_number,
                'progress_percent': round((counter.current_batch / trigger) * 100, 1) if trigger > 0 else 0,
                'updated_at': counter.updated_at.isoformat(),
            }
        }
    )


async def broadcast_stock_update(product_id=None):
    """Broadcast stock update to all connected clients"""
    from channels.layers import get_channel_layer
    channel_layer = get_channel_layer()
    
    if product_id:
        # Send to specific product subscribers
        product = Product.objects.get(id=product_id)
        await channel_layer.group_send(
            f'product_{product_id}',
            {
                'type': 'stock_message',
                'data': {
                    'product_id': product.id,
                    'name': product.name,
                    'stock': product.stock,
                    'badge': product.badge,
                }
            }
        )
    else:
        # Send to all stock update subscribers
        products = Product.objects.filter(is_active=True).values('id', 'name', 'stock', 'badge')
        await channel_layer.group_send(
            'stock_updates',
            {
                'type': 'stock_message',
                'data': list(products)
            }
        )
