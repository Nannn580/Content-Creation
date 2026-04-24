import json, uuid, os
from rest_framework.views      import APIView
from rest_framework.response   import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth       import authenticate
from .models      import Topic, GeneratedContent
from .serializers import RegisterSerializer, TopicSerializer, GeneratedContentSerializer
from .services.llm_service    import generate_content
from .services.vector_service import search_similar, store_embedding
from .services.prompt_builder import build_prompt


class RegisterView(APIView):
    permission_classes = []
    def post(self, request):
        s = RegisterSerializer(data=request.data)
        if s.is_valid():
            user    = s.save()
            refresh = RefreshToken.for_user(user)
            return Response({"access": str(refresh.access_token), "refresh": str(refresh)}, status=201)
        # Normalize serializer errors so frontend can display a human-friendly message.
        errors = s.errors
        message = "Registration failed"
        if isinstance(errors, dict):
            first_key = next(iter(errors), None)
            if first_key is not None:
                first_val = errors.get(first_key)
                if isinstance(first_val, (list, tuple)) and first_val:
                    message = str(first_val[0])
                elif first_val:
                    message = str(first_val)
        return Response({"error": message, "details": errors}, status=400)


class LoginView(APIView):
    permission_classes = []
    def post(self, request):
        user = authenticate(username=request.data.get("username"),
                            password=request.data.get("password"))
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({"access": str(refresh.access_token), "refresh": str(refresh)})
        return Response({"error": "Invalid credentials"}, status=401)


class GenerateContentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        query     = request.data.get("query", "").strip()
        lang_code = request.data.get("lang", "en")

        if not query:
            return Response({"error": "Query is required"}, status=400)

        context_docs = search_similar(query)
        context      = "\n".join(context_docs)
        prompt       = build_prompt(query, context, lang_code)
        content      = generate_content(prompt)

        topic = Topic.objects.create(
            user=request.user, title=query[:100],
            query=query, lang=lang_code
        )
        gc = GeneratedContent.objects.create(
            topic        = topic,
            overview     = content.get("overview", ""),
            steps        = content.get("steps", []),
            flowchart    = content.get("flowchart", {}),
            key_concepts = content.get("key_concepts", []),
            summary      = content.get("summary", ""),
            lang         = lang_code,
        )

        os.makedirs("data/generated_content", exist_ok=True)
        file_name = f"data/generated_content/{uuid.uuid4()}.json"
        with open(file_name, "w", encoding="utf-8") as f:
            json.dump({**content, "topic_id": topic.id, "query": query, "lang": lang_code}, f,
                      indent=2, ensure_ascii=False)
        gc.json_file = file_name
        gc.save()

        store_embedding(str(gc.id), query, {"topic": query[:100], "lang": lang_code})

        return Response({**content, "lang": lang_code}, status=200)


class HistoryView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        topics = Topic.objects.filter(user=request.user).order_by("-created_at")[:20]
        return Response(TopicSerializer(topics, many=True).data)


class ContentDetailView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request, topic_id):
        try:
            topic = Topic.objects.get(id=topic_id, user=request.user)
            gc    = GeneratedContent.objects.filter(topic=topic).latest("created_at")
            return Response(GeneratedContentSerializer(gc).data)
        except (Topic.DoesNotExist, GeneratedContent.DoesNotExist):
            return Response({"error": "Not found"}, status=404)
