LANGUAGE_NAMES = {
    "en": "English", "hi": "Hindi", "ta": "Tamil", "te": "Telugu",
    "fr": "French",  "de": "German", "es": "Spanish",
    "zh": "Chinese", "ar": "Arabic", "ja": "Japanese",
}

def build_prompt(user_query: str, context: str = "", lang_code: str = "en") -> str:
    language    = LANGUAGE_NAMES.get(lang_code, "English")
    context_sec = f"\nContext from similar topics:\n{context}\n" if context else ""
    lang_instr  = (
        f"\nIMPORTANT: Generate ALL content entirely in {language} language.\n"
        if lang_code != "en" else ""
    )

    return f"""You are an expert educator and content creator like Claude AI. Create comprehensive, well-structured educational content.{lang_instr}
{context_sec}
User query: {user_query}

Generate detailed, educational content in JSON format with comprehensive explanations, examples, and learning structure:

{{
  "overview": "A comprehensive 4-5 sentence explanation that clearly explains what this topic is, why it matters, and what the user will learn in {language}",
  "learning_objectives": [
    "First key objective the user will achieve",
    "Second key objective the user will achieve",
    "Third key objective the user will achieve"
  ],
  "steps": [
    {{
      "step": 1,
      "title": "A specific, descriptive title for step 1 in {language} (e.g., 'Understand the Fundamentals' or 'Set Up Your Environment')",
      "description": "Comprehensive, detailed explanation with context, real-world examples, practical applications, and actionable advice. Include 'why' this step matters in {language}. (200+ words)"
    }},
    {{
      "step": 2,
      "title": "A specific, descriptive title for step 2 in {language}",
      "description": "Comprehensive, detailed explanation with context, real-world examples, practical applications, and actionable advice. Include 'why' this step matters in {language}. (200+ words)"
    }},
    {{
      "step": 3,
      "title": "A specific, descriptive title for step 3 in {language}",
      "description": "Comprehensive, detailed explanation with context, real-world examples, practical applications, and actionable advice. Include 'why' this step matters in {language}. (200+ words)"
    }},
    {{
      "step": 4,
      "title": "A specific, descriptive title for step 4 in {language}",
      "description": "Comprehensive, detailed explanation with context, real-world examples, practical applications, and actionable advice. Include 'why' this step matters in {language}. (200+ words)"
    }},
    {{
      "step": 5,
      "title": "A specific, descriptive title for step 5 in {language}",
      "description": "Comprehensive, detailed explanation with context, real-world examples, practical applications, and actionable advice. Include 'why' this step matters in {language}. (200+ words)"
    }},
    {{
      "step": 6,
      "title": "A specific, descriptive title for step 6 in {language}",
      "description": "Comprehensive, detailed explanation with context, real-world examples, practical applications, and actionable advice. Include 'why' this step matters in {language}. (200+ words)"
    }}
  ],
  "flowchart": {{
    "nodes": [
      {{"id": "start", "label": "Start: Understand the fundamentals", "color": "green"}},
      {{"id": "node1", "label": "Foundation concept and basics", "color": "purple"}},
      {{"id": "node2", "label": "Core principles and theory", "color": "blue"}},
      {{"id": "node3", "label": "Practical application and tools", "color": "teal"}},
      {{"id": "node4", "label": "Advanced techniques and specialization", "color": "orange"}},
      {{"id": "node5", "label": "Real-world projects and portfolio building", "color": "green"}},
      {{"id": "node6", "label": "Career and mastery path", "color": "purple"}},
      {{"id": "end", "label": "Expert level achieved", "color": "green"}}
    ],
    "edges": [
      {{"from": "start", "to": "node1"}},
      {{"from": "node1", "to": "node2"}},
      {{"from": "node2", "to": "node3"}},
      {{"from": "node3", "to": "node4"}},
      {{"from": "node4", "to": "node5"}},
      {{"from": "node5", "to": "node6"}},
      {{"from": "node6", "to": "end"}}
    ]
  }},
  "key_concepts": [
    "Fundamental concept 1 with brief 1-2 sentence explanation in {language}",
    "Important concept 2 with brief 1-2 sentence explanation in {language}",
    "Critical concept 3 with brief 1-2 sentence explanation in {language}",
    "Advanced concept 4 with brief 1-2 sentence explanation in {language}",
    "Practical application concept 5 with brief 1-2 sentence explanation in {language}"
  ],
  "key_takeaways": [
    "Most important insight or principle",
    "Second critical takeaway",
    "Third essential point to remember",
    "Practical application tip"
  ],
  "summary": "Comprehensive 2-3 paragraph conclusion in {language} that summarizes the complete learning journey, main insights, how all steps connect, and actionable next steps for mastery."
}}"""
