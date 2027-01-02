
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from .models import UserProfile
from .serializers import (
    UserRegistrationSerializer,
    LoginSerializer,
)


class UserRegistrationView(generics.CreateAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "message": "Registration successful!",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "role": user.profile.role,
                    "phone": user.profile.phone,
                    "location": user.profile.location,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        token, created = Token.objects.get_or_create(user=user)

        return Response(
            {
                "message": "Login successful!",
                "token": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "role": user.profile.role,
                    "phone": user.profile.phone,
                    "location": user.profile.location,
                },
            },
            status=status.HTTP_200_OK,
        )
class LogoutView(APIView):

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):

        request.user.auth_token.delete()

        return Response(
            {
                "message": "Logout successful!"
            },
            status=status.HTTP_200_OK
        )