from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Topic, GeneratedContent

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model  = User
        fields = ("username", "email", "password")

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Topic
        fields = ("id", "title", "query", "created_at")

class GeneratedContentSerializer(serializers.ModelSerializer):
    class Meta:
        model  = GeneratedContent
        fields = ("id", "overview", "steps", "flowchart", "key_concepts", "learning_objectives", "key_takeaways", "summary", "created_at")
