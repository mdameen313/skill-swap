from google import genai
from ..config import get_settings


def get_gemini_client():
    settings = get_settings()
    if not settings.gemini_api_key:
        return None
    return genai.Client(api_key=settings.gemini_api_key)


async def generate_embedding(text: str) -> list[float] | None:
    """Generate embedding using Gemini embedding-004 model."""
    client = get_gemini_client()
    if not client:
        return None
    try:
        result = client.models.embed_content(
            model="gemini-embedding-004",
            contents=text,
        )
        return result.embeddings[0].values
    except Exception as e:
        print(f"Embedding generation failed: {e}")
        return None


async def generate_match_explanation(
    user_a_name: str,
    user_a_teaches: list[str],
    user_b_name: str,
    user_b_wants: list[str],
) -> str:
    """Generate a one-line match explanation using Gemini Flash."""
    client = get_gemini_client()
    if not client:
        return f"{user_a_name} teaches skills that match what {user_b_name} wants to learn."

    prompt = (
        f"In one sentence, explain why {user_a_name} who teaches {', '.join(user_a_teaches)} "
        f"is a great match for {user_b_name} who wants to learn {', '.join(user_b_wants)}. "
        f"Be specific and encouraging."
    )

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
        )
        return response.text.strip()
    except Exception as e:
        print(f"Explanation generation failed: {e}")
        return f"{user_a_name} teaches skills that align with {user_b_name}'s learning goals."
