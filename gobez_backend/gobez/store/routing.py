from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/reward/$', consumers.RewardCounterConsumer.as_asgi()),
    re_path(r'ws/stock/$', consumers.StockUpdateConsumer.as_asgi()),
    re_path(r'ws/countdown/$', consumers.CountdownConsumer.as_asgi()),
]
