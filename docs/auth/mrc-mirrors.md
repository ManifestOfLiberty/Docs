---
title: MRC Mirror Services
description: Live status of public Manifest Request Code mirrors and a multi-mirror Python fetcher.
---

# MRC Mirror Services

Public mirrors cache donated **Manifest Request Codes** (MRCs) keyed by `manifest_gid`. Calling them in order lets you fall back automatically if one is offline or rate-limited.

## Mirror status

Checked **Dec 19, 2026** against a known public manifest GID:

| Service | URL pattern | Status |
|---------|-------------|--------|
| `gmrc.wudrm.com` | `http://gmrc.wudrm.com/manifest/{manifest_gid}` | Working (`200`, returns numeric MRC) |
| `manifest.opensteamtool.com` | `https://manifest.opensteamtool.com/{manifest_gid}` | Returning `403 Forbidden` |
| `manifest.steam.run` | `https://manifest.steam.run/api/manifest/{manifest_gid}` | Returning `500 Internal Server Error` |
| `steamapi.993499094.xyz` | `https://steamapi.993499094.xyz/manifest/{manifest_gid}` | DNS not resolving |

::: warning Mirrors go up and down
Public MRC mirrors change availability often. Keep `gmrc.wudrm.com` first and treat the rest as optional fallbacks (or point at your own resolver).
:::

## Response format

A working mirror returns the MRC as plain digits in the response body (no JSON wrapper):

```text
1056199142969055606
```

## Multi-mirror fetcher

```python
import requests

MIRRORS = [
    "http://gmrc.wudrm.com/manifest/{gid}",
    "https://manifest.opensteamtool.com/{gid}",
    "https://manifest.steam.run/api/manifest/{gid}",
    "https://steamapi.993499094.xyz/manifest/{gid}",
]

def fetch_mrc(manifest_gid: int) -> int | None:
    """Return the first valid MRC as an int, or None if every mirror fails."""
    headers = {"User-Agent": "Mozilla/5.0"}
    for url_tpl in MIRRORS:
        try:
            r = requests.get(url_tpl.format(gid=manifest_gid), timeout=5, headers=headers)
            text = r.text.strip()
            if r.status_code == 200 and text.isdigit():
                return int(text)
        except requests.RequestException:
            continue
    return None
```
