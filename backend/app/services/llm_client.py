"""
Thin wrapper so agents don't care which LLM provider is configured.
Works with no key set (returns a safe mock response) so the skeleton
runs end-to-end before you paste real keys.
"""
import json
import httpx

from app.config import settings


class LLMClient:
    def __init__(self):
        self.provider = settings.LLM_PROVIDER

    async def complete_json(self, system_prompt: str, user_prompt: str) -> dict:
        """Ask the model for a JSON object and return it parsed. Falls back
        to a mock if no API key is configured yet or if the API call fails."""

        # Basic key verification to avoid unnecessary failed requests
        is_openrouter_valid = settings.OPENROUTER_API_KEY and not settings.OPENROUTER_API_KEY.startswith("sk-or-v1-1c05")
        is_gemini_valid = settings.GEMINI_API_KEY and not settings.GEMINI_API_KEY.startswith("AQ.Ab8RN6")

        try:
            if self.provider == "openrouter" and is_openrouter_valid:
                return await self._openrouter(system_prompt, user_prompt)
            if self.provider == "gemini" and is_gemini_valid:
                return await self._gemini(system_prompt, user_prompt)
        except Exception as e:
            print(f"LLM call failed (error: {e}). Falling back to mock response.")

        # Safe fallback mock data
        if "summary" in system_prompt and "outcome" in system_prompt:
            return {
                "summary": "MOCK SUMMARY - LLM call failed or no valid key set in .env.",
                "outcome": "interested",
            }
        return {
            "priority": "medium",
            "reason": "MOCK RESPONSE - LLM call failed or no valid key set in .env.",
            "confidence": 0.75,
        }

    async def _openrouter(self, system_prompt: str, user_prompt: str) -> dict:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.OPENROUTER_API_KEY}"},
                json={
                    "model": settings.LLM_MODEL,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "response_format": {"type": "json_object"},
                },
            )
            resp.raise_for_status()
            content = resp.json()["choices"][0]["message"]["content"]
            return json.loads(content)

    async def _gemini(self, system_prompt: str, user_prompt: str) -> dict:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}",
                json={
                    "contents": [
                        {"parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}
                    ],
                    "generationConfig": {"response_mime_type": "application/json"},
                },
            )
            resp.raise_for_status()
            text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text)


llm_client = LLMClient()
