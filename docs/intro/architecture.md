---
title: CM vs CDN Architecture
---

# CM vs CDN Architecture

Steam splits session coordination and file delivery across two separate networks.

## CM (Connection Manager)

You connect to the CM over TCP or WebSocket using the `steam` Python library. The CM handles accounts, tokens, and metadata, and never sends game bytes.

- Log in anonymously or with an account
- Request product info, depot keys, manifest request codes, and license checks
- In code: `SteamClient -> client.connect() -> client.anonymous_login()`

## CDN (Content Delivery Network)

CDN nodes are standard HTTP servers that serve manifests and encrypted chunks. You query `IContentServerDirectoryService/GetServersForSteamPipe` to get an active list ranked by load, type (`SteamCache`, `EdgeCache`), and HTTPS support.

::: tip How CDNClient bridges the two
CDNClient wraps SteamClient to ask the CM for keys and tokens, then pulls manifest and chunk payloads from CDN HTTP servers so you work against one interface.
:::

## Finding CDN servers

```python
import requests

def get_cdn_servers(cell_id: int = 0, max_servers: int = 20) -> list[dict]:
    url = "https://api.steampowered.com/IContentServerDirectoryService/GetServersForSteamPipe/v1/"
    r   = requests.get(url, params={"cell_id": cell_id, "max_servers": max_servers}, timeout=10)
    r.raise_for_status()
    return r.json()["response"]["servers"]

servers = get_cdn_servers()
for s in servers[:3]:
    scheme = "https" if s["https_support"] == "mandatory" else "http"
    print(f"  [{s['type']}]  {scheme}://{s['host']}  load={s['weighted_load']}")
```
