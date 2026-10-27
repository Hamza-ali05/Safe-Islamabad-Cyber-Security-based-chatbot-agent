from ..kb import KB

def is_crisis(norm: str, kb: KB) -> bool:
    """Self-harm or immediate-danger signals in English, Urdu and Roman Urdu. Runs before everything else."""
    return bool(kb.hits(norm, "crisis"))
