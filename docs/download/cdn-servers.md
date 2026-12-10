---
title: Content Servers
---

# Content Servers

Steam distributes manifests and chunks across HTTP edge servers around the world.

## Server attributes

| Attribute | Description |
|-----------|-------------|
| `host` | Hostname, e.g. `cache1-ams1.steamcontent.com` |
| `port` | 80 for HTTP, 443 for HTTPS |
| `https` | Whether HTTPS is required |
| `type` | `SteamCache`, `EdgeCache`, `Akamai`, etc. |
| `cell_id` | Geographic region ID |
| `load` / `weighted_load` | Load metrics. CDNClient picks the server with the lowest `weighted_load`. |

## Server rotation

CDNClient stores servers in a `deque`. `get_content_server()` reads the front entry, and `get_content_server(rotate=True)` advances to the next server on HTTP errors.

::: warning OpenCache servers are excluded
CDNClient filters out `OpenCache` nodes from its server pool because they are community-run and often unreliable.
:::

## Fetching the server list

```python
import requests

def get_cdn_servers(cell_id: int = 0, max_servers: int = 20) -> list[dict]:
    url = "https://api.steampowered.com/IContentServerDirectoryService/GetServersForSteamPipe/v1/"
    r   = requests.get(url, params={"cell_id": cell_id, "max_servers": max_servers}, timeout=10)
    r.raise_for_status()
    return r.json()["response"]["servers"]
```
