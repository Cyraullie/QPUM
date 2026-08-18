from django.urls import path
from .views.pool_views import create_pool

urlpatterns = [
   path("create_pool/", create_pool),
   
]