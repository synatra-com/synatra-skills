#!/usr/bin/env python3
"""Snapshot selected diagnostic files for exact approval and retry; never submit."""
import argparse
import base64
import hashlib
import json
import mimetypes
import os
from pathlib import Path
import uuid

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--title", required=True)
parser.add_argument("--description-file", type=Path, required=True)
parser.add_argument("--request-id", default=None)
parser.add_argument("--file", action="append", type=Path, default=[])
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
if len(args.file) > 3:
    parser.error("Select at most three diagnostic files")
description = args.description_file.read_text(encoding="utf-8")
if not args.title.strip() or len(args.title) > 200 or not description.strip() or len(description) > 8000:
    parser.error("A nonblank title (200 characters) and description (8000 characters) are required")
payload = {"title": args.title, "description": description, "requestId": args.request_id or str(uuid.uuid4())}
files, manifest = [], []
for path in args.file:
    with path.open("rb") as stream:
        data = stream.read(512 * 1024 + 1)
    if not data or len(data) > 512 * 1024:
        parser.error(f"{path.name}: select a nonempty file of at most 512 KiB")
    content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    files.append({"fileName": path.name, "contentType": content_type, "dataBase64": base64.b64encode(data).decode("ascii")})
    manifest.append({"fileName": path.name, "contentType": content_type, "sizeBytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
    if sum(file["sizeBytes"] for file in manifest) > 512 * 1024:
        parser.error("Selected diagnostic files must total at most 512 KiB")
if files:
    payload["attachments"] = files
# Exclusive creation prevents silently replacing an already reviewed snapshot.
with open(args.output, "x", encoding="utf-8", opener=lambda path, flags: os.open(path, flags, 0o600)) as stream:
    json.dump(payload, stream, ensure_ascii=False)
print(json.dumps({"title": payload["title"], "description": description, "requestId": payload["requestId"], "files": manifest, "inputFile": str(args.output)}, ensure_ascii=False, indent=2))
