
import os
import logging
from urllib.parse import urlparse

from tavily import TavilyClient
from dotenv import load_dotenv

load_dotenv()

log = logging.getLogger(__name__)

API_KEY = os.getenv("TAVILY_API_KEY")

if not API_KEY:
    raise RuntimeError("TAVILY_API_KEY is missing from .env file")

client = TavilyClient(api_key=API_KEY)


def tavily_search(query: str):

    if not isinstance(query, str) or not query.strip():
        return "No valid hotel search query provided."

    try:
        response = client.search(
            query=query.strip(),
            search_depth="basic",
            topic="general",
            max_results=8,
            include_answer=False,
            timeout=20,
        )

        results = response.get("results", [])

        if not results:
            return "No relevant hotel search results were found."

        formatted_results = []
        seen_urls = set()

        for result in results:

            title = result.get("title") or "Unknown"
            url = result.get("url") or ""
            snippet = (result.get("content") or "").strip()

            # Ignore invalid URLs.
            if not url.startswith(("http://", "https://")):
                continue

            # Remove duplicate URLs.
            normalized_url = urlparse(url)._replace(
                fragment=""
            ).geturl().rstrip("/")

            if normalized_url in seen_urls:
                continue

            seen_urls.add(normalized_url)

            # Limit snippet length.
            if len(snippet) > 350:
                snippet = snippet[:350].rsplit(" ", 1)[0] + "..."

            formatted_results.append(
                f"""
{len(formatted_results) + 1}. {title}
URL: {url}
Information: {snippet}
"""
            )

            if len(formatted_results) >= 8:
                break

        if not formatted_results:
            return "No valid hotel search links were found."

        return (
            "Hotel search results (informational only; "
            "availability and prices are not verified):\n"
            + "\n".join(formatted_results)
        )

    except Exception:

        log.exception("Tavily hotel search failed")

        return {
            "success": False,
            "error": "Hotel search is temporarily unavailable."
        }
