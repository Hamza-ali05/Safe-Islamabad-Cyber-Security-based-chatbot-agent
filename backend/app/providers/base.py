from __future__ import annotations
from abc import ABC, abstractmethod
from typing import AsyncIterator

class ProviderError(Exception):
    """code: not_running | model_missing | out_of_memory | timeout | invalid_key | no_internet | server_error"""
    def __init__(self, code: str):
        super().__init__(code); self.code = code

class LLMProvider(ABC):
    @abstractmethod
    def stream(self, messages: list[dict], options: dict | None = None) -> AsyncIterator[str]:
        """Async generator yielding text chunks. Must raise ProviderError, never raw exceptions."""

async def complete(provider: LLMProvider, messages: list[dict], options: dict | None = None) -> str:
    return "".join([c async for c in provider.stream(messages, options)])
