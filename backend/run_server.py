"""Entry point for PyInstaller / Electron-spawned backend."""
from __future__ import annotations
import argparse
import sys
import uvicorn

def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--host", default="127.0.0.1")
    p.add_argument("--port", type=int, required=True)
    args = p.parse_args()
    # Import app object so frozen binaries do not rely on module-path string reload
    from app.main import app
    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")

if __name__ == "__main__":
    main()
