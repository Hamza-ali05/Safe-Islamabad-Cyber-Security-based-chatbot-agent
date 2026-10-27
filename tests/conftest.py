import asyncio, pytest
from app.kb import get_kb
from app.pipeline import SessionState, handle_message
from app.providers.base import LLMProvider, ProviderError
from app import templates as T
import re

class FakeProvider(LLMProvider):
    """Mimics a well-behaved model: answers in the requested language using the reviewed templates."""
    def __init__(self, reply=None, error=None, classifier="in"):
        self.calls, self.reply, self.error, self.classifier = 0, reply, error, classifier
    async def stream(self, messages, options=None):
        self.calls += 1
        if self.error:
            raise ProviderError(self.error)
        sysmsg = messages[0]["content"]
        if "classify a message" in sysmsg:
            yield '{"in_scope": %s, "confidence": 0.9}' % ("true" if self.classifier == "in" else "false")
            return
        if self.reply is not None:
            yield self.reply; return
        lang = {"English": "en", "Urdu": "ur", "Roman Urdu": "roman"}[re.search(r"Reply in (.+?) using", sysmsg).group(1)]
        tier = re.search(r"RISK TIER \(.*?\): (\w+)", sysmsg).group(1).lower()
        yield T.TIER[tier][lang]

def run(coro): return asyncio.run(coro)

@pytest.fixture
def kb(): return get_kb()

def ask(text, provider=None, state=None, lang="auto"):
    provider = provider or FakeProvider()
    state = state or SessionState()
    return run(handle_message(text, state, provider, lang)), provider
