from django.shortcuts import render
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from django.conf import settings
from django.contrib.auth import authenticate
from django.utils import timezone
from django.contrib.auth.hashers import check_password
from django.core.exceptions import ValidationError
from django.contrib.auth.password_validation import validate_password


from apps.users.serializers import UserSerializer, FriendProfileSerializer
from apps.users.auth.authentication import OptionalJWTAuthentication
from apps.users.models import User

@api_view(["POST"])
@authentication_classes([OptionalJWTAuthentication])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get("username")
    re_pass = request.data.get("re_password")
    password = request.data.get("password")
    
    if (User.objects.filter(username=username).exists()):
        return Response(
            {"error": "This username is already used"},
            status=403
        )

    if (re_pass != password):
        return Response(
            {"error": (f"Passwords must match!")},
            status=400
        )
    
    try:
        validate_password(password)
        
    except ValidationError as e:
        for error in e.messages:
            return Response(
                {"error": (f"Password validation error: {error}")},
                status=400
            )
            
    serializer = UserSerializer(data=request.data)
    if not serializer.is_valid():

        errors = {}
    
        for field, messages in serializer.errors.items():
            errors[field] = messages[0]
    
        return Response(errors, status=400)
    if serializer.is_valid():
        user = serializer.save()
        username = user.username

        user = authenticate(username=username, password=password)
        if user is not None:
            user.last_login = timezone.now()
            
            user.save(update_fields=["last_login"])
    
            refresh = RefreshToken.for_user(user)
        else:
            return Response(
                {"error": (f"There was an issue registering. Please try again.")},
                status=408
            )
        
        access_token = refresh.access_token
        refresh_token = refresh
        
        res = Response()
        res.data = {'success': True,  "id":user.id, "has_pass":user.has_password}
        res.set_cookie(
            key='access_token',
            value=access_token,
            httponly=True,  ## Prevents javascript from accessing cookie
            secure=True, ## Only sends when request is https compliant ***Except on localhost
            samesite='None', ## Cookie cannot be sent with crosssite requests (maybe in prod we should switch to secure or lax)
            path='/', ## Only sends to host that sent them and not any other host
            max_age=settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"]  #sets expiry for token, required otherwise token is just kept for session
        )
        
        res.set_cookie(
            key='refresh_token',
            value=refresh_token,
            httponly=True,  ## Prevents javascript from accessing cookie
            secure=True, ## Only sends when request is https compliant ***Except on localhost
            samesite='None', ## Cookie cannot be sent with crosssite requests (maybe in prod we should switch to secure or lax)
            path='/', ## Only sends to host that sent them and not any other host
            max_age=settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]  #sets expiry for token, required otherwise token is just kept for session
        )
        
        return res
        
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@authentication_classes([OptionalJWTAuthentication])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if password == "":
        return Response(
            {"error": "Password empty"},
            status=401
        )
    user = authenticate(username=username, password=password)

    if user is not None:
        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])

        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token
        refresh_token = refresh
        
        res = Response()
        res.data = {'success': True, "id":user.id, "has_pass":user.has_password}
        res.set_cookie(
            key='access_token',
            value=access_token,
            httponly=True,  ## Prevents javascript from accessing cookie
            secure=True, ## Only sends when request is https compliant ***Except on localhost
            samesite='None', ## Cookie cannot be sent with crosssite requests (maybe in prod we should switch to secure or lax)
            path='/', ## Only sends to host that sent them and not any other host
            max_age=settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"]  #sets expiry for token, required otherwise token is just kept for session
        )
        
        res.set_cookie(
            key='refresh_token',
            value=refresh_token,
            httponly=True,  ## Prevents javascript from accessing cookie
            secure=True, ## Only sends when request is https compliant ***Except on localhost
            samesite='None', ## Cookie cannot be sent with crosssite requests (maybe in prod we should switch to secure or lax)
            path='/', ## Only sends to host that sent them and not any other host *** maybe should be changed to just refresh path but in production tbc ...
            max_age=settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]  #sets expiry for token, required otherwise token is just kept for session
        )
        
        return res

    return Response(
        {"error": "Invalid credentials"},
        status=401
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    if not User.objects.filter(id=request.user.id).exists():
        return Response(status=400)
    res = Response()
    res.data = {'success': True}
    
    res.delete_cookie(key="access_token")
    res.delete_cookie(key="refresh_token")
    
    return res


