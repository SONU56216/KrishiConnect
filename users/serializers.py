
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile

from django.contrib.auth import authenticate
from rest_framework import serializers


class LoginSerializer(serializers.Serializer):

    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        username = attrs.get("username")
        password = attrs.get("password")

        user = authenticate(
            username=username,
            password=password
        )

        if not user:
            raise serializers.ValidationError(
                "Invalid username or password."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "This account is inactive."
            )

        attrs["user"] = user
        return attrs



class UserRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    role = serializers.ChoiceField(
        choices=[
            ("FARMER", "Farmer"),
            ("BUYER", "Buyer"),
        ]
    )

    phone = serializers.CharField(max_length=15)

    location = serializers.CharField(max_length=150)

    farm_area = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        required=False,
        allow_null=True
    )

    business_type = serializers.ChoiceField(
        choices=UserProfile.BUSINESS_TYPES,
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User
        fields = [
            "username",
            "first_name",
            "last_name",
            "email",
            "password",
            "role",
            "phone",
            "location",
            "farm_area",
            "business_type",
        ]

    def validate(self, attrs):
        role = attrs.get("role")

        if role == "FARMER" and attrs.get("farm_area") is None:
            raise serializers.ValidationError({
                "farm_area": "Farm area is required for farmers."
            })

        if role == "BUYER" and not attrs.get("business_type"):
            raise serializers.ValidationError({
                "business_type": "Business type is required for buyers."
            })

        return attrs

    def create(self, validated_data):
        profile_data = {
            "role": validated_data.pop("role"),
            "phone": validated_data.pop("phone"),
            "location": validated_data.pop("location"),
            "farm_area": validated_data.pop("farm_area", None),
            "business_type": validated_data.pop("business_type", ""),
        }

        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            **profile_data
        )

        return user
