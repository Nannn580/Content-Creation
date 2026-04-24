from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (RegisterView, LoginView, GenerateContentView,
                    HistoryView, ContentDetailView)

urlpatterns = [
    path("api/register/",                RegisterView.as_view()),
    path("api/login/",                   LoginView.as_view()),
    path("api/token/refresh/",           TokenRefreshView.as_view()),
    path("api/generate/",                GenerateContentView.as_view()),
    path("api/history/",                 HistoryView.as_view()),
    path("api/history/<int:topic_id>/",  ContentDetailView.as_view()),
    path("api/history/<int:topic_id>/delete/", HistoryView.as_view()),
]
