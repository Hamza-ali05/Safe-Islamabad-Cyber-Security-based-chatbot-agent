from __future__ import annotations
import json
import httpx
from .base import LLMProvider, ProviderError

class AnthropicProvider(LLMProvider):
    """Optional. User supplies their own key (stored via Electron safeStorage; never logged or bundled).
    Messages leave the device with this provider; the UI must obtain explicit opt-in first."""
    def __init__(self, api_key: str, model: str, timeout: float = 60):
        self.api_key, self.model, self.timeout = api_key, model, timeout

    async def stream(self, messages, options=None):
        system = "\n\n".join(m["content"] for m in messages if m["role"] == "system")
        convo = [m for m in messages if m["role"] != "system"]
        opts = options or {}
        max_tokens = int(opts.get("max_tokens") or opts.get("num_predict") or 700)
        body = {"model": self.model, "max_tokens": max_tokens, "stream": True, "system": system, "messages": convo,
                "temperature": opts.get("temperature", 0.3)}
        headers = {"x-api-key": self.api_key, "anthropic-version": "2023-06-01", "content-type": "application/json"}
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(self.timeout, connect=5.0)) as c:
                async with c.stream("POST", "https://api.anthropic.com/v1/messages", json=body, headers=headers) as r:
                    if r.status_code in (401, 403):
                        raise ProviderError("invalid_key")
                    if r.status_code == 404:
                        raise ProviderError("model_missing")
                    if r.status_code == 429:
                        raise ProviderError("rate_limited")
                    if r.status_code >= 400:
                        # drain body so the stream error is not opaque
                        try:
                            await r.aread()
                        except Exception:
                            pass
                        raise ProviderError("server_error")
                    async for line in r.aiter_lines():
                        if line.startswith("data:"):
                            try:
                                d = json.loads(line[5:].strip())
                            except ValueError:
                                continue
                            if d.get("type") == "error":
                                raise ProviderError("server_error")
                            if d.get("type") == "content_block_delta":
                                t = d.get("delta", {}).get("text", "")
                                if t:
                                    yield t
        except ProviderError:
            raise
        except httpx.ConnectError:
            raise ProviderError("no_internet")
        except httpx.TimeoutException:
            raise ProviderError("timeout")
        except httpx.HTTPError:
            raise ProviderError("server_error")
