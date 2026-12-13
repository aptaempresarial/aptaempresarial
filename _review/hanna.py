"""Offline reference only. No HTTP listener, SDK, secret, model or business integration."""
from dataclasses import dataclass
import asyncio
import time
from collections import Counter
from threading import Lock
from types import MappingProxyType

# Public navigation only. Release requires explicit approval of this snapshot.
PUBLIC = MappingProxyType({
    'pt-BR': ('Soluções', 'Diagnóstico empresarial', 'Falar com a equipe por e-mail'),
    'en': ('Solutions', 'Business assessment', 'Email our team')
})
TOPICS = ('services', 'assessment', 'human')
HUMAN = 'human'

def validate_in(data):
    if type(data) is not dict or set(data) != {'lang','topic'}:
        raise ValueError()
    lang, topic = data['lang'], data['topic']
    if type(lang) is not str or lang not in PUBLIC or type(topic) is not str or topic not in TOPICS:
        raise ValueError()
    return lang, topic

def validate_out(raw, expected):
    # Never release provider text or partial tokens. UI resolves the ID locally.
    if type(raw) is not str or raw not in TOPICS or raw != expected:
        raise ValueError()
    return raw

@dataclass
class Gate:
    # Local fixture. Production requires strongly consistent shared reads.
    enabled: bool = False
    def check(self):
        if self.enabled is not True:
            raise PermissionError()

class Quota:
    def __init__(self):
        self.count = Counter()
        self.window = None
        self.lock = Lock()

    def take(self, client):
        if type(client) is not str or not 1 <= len(client) <= 128:
            raise ValueError()
        with self.lock:
            window = int(time.monotonic() // 60)
            if self.window != window:
                self.count.clear()
                self.window = window
            if self.count.total() >= 60 or self.count[client] >= 5:
                raise PermissionError()
            self.count[client] += 1

async def handle(request, trusted_bucket, gate, quota, provider):
    try:
        gate.check()
        quota.take(trusted_bucket)
        lang, topic = validate_in(request)
        if topic == HUMAN:
            return HUMAN
        # Adapter receives only fixed public values, never request metadata.
        async def collect():
            result = ''
            async for part in provider(lang, topic, PUBLIC[lang]):
                if type(part) is not str or not part or len(result) + len(part) > 16:
                    raise ValueError()
                result += part
            return result
        raw = await asyncio.wait_for(collect(), timeout=2)
        safe = validate_out(raw, topic)
        gate.check()
        return safe
    except Exception:
        return HUMAN


class AdminGate:
    """Single host, unprivileged service. Root-owned directory outside web root."""
    def check(self):
        import os, stat
        def verify(fd, predicate):
            info = os.fstat(fd)
            if info.st_uid != 0 or info.st_mode & 0o022 or not predicate(info.st_mode):
                raise PermissionError()
        directory = os.open('/etc/apta-hanna', os.O_DIRECTORY | os.O_NOFOLLOW)
        try:
            verify(directory, stat.S_ISDIR)
            fd = os.open('enabled', os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory)
            try:
                verify(fd, stat.S_ISREG)
                if os.read(fd, 4) != b'on\n':
                    raise PermissionError()
            finally:
                os.close(fd)
        finally:
            os.close(directory)
