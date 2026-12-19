---
title: Anonymous vs Full Login
description: What you can do with an anonymous Steam session versus a logged-in account that owns the game.
---

# Anonymous vs Full Login

You do not need a Steam password for most SteamPipe workflows. An anonymous session can connect to the CM, download manifests (using a mirror MRC), and download encrypted chunks (using a depot key).

What anonymous sessions **cannot** do is request metadata, depot keys, or MRCs directly from Steam for paid games.

| Capability | Anonymous | Full (owned account) |
|------------|-----------|----------------------|
| Connect to CM | Yes | Yes |
| `get_product_info()` for free apps | Yes | Yes |
| `get_product_info()` for paid apps | No (needs access token) | Yes |
| `get_depot_key()` for free depots | Yes | Yes |
| `get_depot_key()` for paid depots | No (`AccessDenied`) | Yes |
| `get_manifest_request_code()` for free content | Yes | Yes |
| `get_manifest_request_code()` for paid content | No (`AccessDenied`) | Yes |
| Download manifest with an MRC from a mirror | Yes | Yes |
| Download chunks (with depot key) | Yes | Yes |

## Minimal anonymous session

```python
from steam.client import SteamClient
from steam.client.cdn import CDNClient

client = SteamClient()
client.anonymous_login()

try:
    cdn = CDNClient(client)
    # Use cdn here
finally:
    client.disconnect()
```
