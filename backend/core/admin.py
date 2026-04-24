from django.contrib import admin
from .models import Topic, GeneratedContent

@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display  = ("id", "title", "user", "created_at")
    list_filter   = ("created_at",)
    search_fields = ("title", "query", "user__username")
    ordering      = ("-created_at",)

@admin.register(GeneratedContent)
class GeneratedContentAdmin(admin.ModelAdmin):
    list_display  = ("id", "topic", "created_at")
    list_filter   = ("created_at",)
    search_fields = ("topic__title", "overview", "summary")
    ordering      = ("-created_at",)
    readonly_fields = ("topic", "overview", "steps", "flowchart",
                       "key_concepts", "learning_objectives", "key_takeaways", "summary", "json_file", "created_at")
