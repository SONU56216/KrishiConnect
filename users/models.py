
from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ("FARMER", "Farmer"),
        ("BUYER", "Buyer"),
        ("ADMIN", "Admin"),
    ]

    BUSINESS_TYPES = [
        ("WHOLESALER", "Wholesaler"),
        ("RETAILER", "Retailer"),
        ("TRADER", "Trader"),
        ("COOPERATIVE", "Cooperative"),
        ("AGRO_COMPANY", "Agro Company"),
        ("RESTAURANT", "Restaurant"),
        ("OTHER", "Other"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES
    )

    phone = models.CharField(
        max_length=15,
        unique=True
    )

    location = models.CharField(max_length=150)

    farm_area = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    business_type = models.CharField(
        max_length=20,
        choices=BUSINESS_TYPES,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.role}"
