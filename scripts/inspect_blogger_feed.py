from __future__ import annotations

import json
import sys
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

FEED_URL = "https://ruitzolive.blogspot.com/feeds/posts/default?alt=atom&max-results=500"
ATOM = "http://www.w3.org/2005/Atom"


def text(node: ET.Element | None) -> str | None:
    return None if node is None else (node.text or "").strip()


def main() -> int:
    request = Request(FEED_URL, headers={"User-Agent": "RuitzoLIVE-feed-audit/1.0"})
    with urlopen(request, timeout=20) as response:
        root = ET.fromstring(response.read())

    entries = []
    for entry in root.findall(f"{{{ATOM}}}entry"):
        links = {
            link.attrib.get("rel", "alternate"): link.attrib.get("href")
            for link in entry.findall(f"{{{ATOM}}}link")
            if link.attrib.get("href")
        }
        entry_id = text(entry.find(f"{{{ATOM}}}id"))
        entries.append({
            "id": entry_id,
            "title": text(entry.find(f"{{{ATOM}}}title")),
            "published": text(entry.find(f"{{{ATOM}}}published")),
            "updated": text(entry.find(f"{{{ATOM}}}updated")),
            "url": links.get("alternate"),
            "content_type": entry.find(f"{{{ATOM}}}content").attrib.get("type") if entry.find(f"{{{ATOM}}}content") is not None else None,
        })

    print(json.dumps({"feed_url": FEED_URL, "count": len(entries), "entries": entries}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
