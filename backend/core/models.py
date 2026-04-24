from django.db import models
from django.contrib.auth.models import User

class Topic(models.Model):
    user       = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    title      = models.CharField(max_length=255)
    query      = models.TextField()
    lang       = models.CharField(max_length=10, default="en")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class GeneratedContent(models.Model):
    topic                = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="contents")
    overview             = models.TextField()
    steps                = models.JSONField(default=list)
    flowchart            = models.JSONField(default=dict)
    key_concepts         = models.JSONField(default=list)
    learning_objectives  = models.JSONField(default=list)
    key_takeaways        = models.JSONField(default=list)
    summary              = models.TextField()
    lang                 = models.CharField(max_length=10, default="en")
    json_file            = models.CharField(max_length=500, blank=True)
    created_at           = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Content for: {self.topic.title}"
