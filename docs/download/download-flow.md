---
title: Full Download Flow
description: End-to-end walkthrough from an AppID to a saved .manifest file on disk.
---

# Full Download Flow

Everything you need to go from an **AppID** to a saved `.manifest` file.

## Pipeline steps

| Step | What happens | Call |
|------|--------------|------|
| 1 | Load depot keys from `depotkeys.json` | `json.load()` |
| 2 | Connect to Steam CM anonymously | `client.anonymous_login()` |
| 3 | Fetch app metadata (pass an access token for paid apps) | `client.get_product_info(apps=[app_id])` |
| 4 | Pick depots for your OS and cast each `gid` to `int` | `int(depot["manifests"]["public"]["gid"])` |
| 5 | Fallback if metadata is locked | `https://steamtools.games/api/files/{app_id}/lua` |
| 6 | Register depot keys on `CDNClient` | `cdn.depot_keys[depot_id] = bytes.fromhex(...)` |
| 7 | Fetch an MRC from a working mirror | `get_mrc(manifest_gid)` |
| 8 | Download the manifest (`decrypt=True` if you have the key) | `cdn.get_manifest(...)` |
| 9 | Save bytes to `{depot_id}_{manifest_gid}.manifest` | `manifest.serialize()` |
| 10 | Write `{app_id}.lua` and disconnect | `client.disconnect()` |

## Working Python example

```python
import json
import os
import requests
from steam.client import SteamClient
from steam.client.cdn import CDNClient

# 1. Load depot keys (optional, needed to decrypt filenames)
depot_keys = {}
if os.path.exists("depotkeys.json"):
    with open("depotkeys.json", "r") as f:
        depot_keys = {int(k): v for k, v in json.load(f).items()}
    print(f"Loaded {len(depot_keys)} depot keys")

# 2. Connect anonymously
client = SteamClient()
client.anonymous_login()

# 3. Fetch metadata (example: Dota 2)
app_id = 570
depot_id = 373301
info = client.get_product_info(apps=[app_id])
depot_info = info["apps"][app_id]["depots"][str(depot_id)]
manifest_gid = int(depot_info["manifests"]["public"]["gid"])

# 4. Fetch MRC from public mirrors (gmrc.wudrm.com checked working Dec 2026)
def get_mrc(gid: int) -> int | None:
    mirrors = [
        f"http://gmrc.wudrm.com/manifest/{gid}",
        f"https://manifest.opensteamtool.com/{gid}",
        f"https://manifest.steam.run/api/manifest/{gid}",
    ]
    headers = {"User-Agent": "Mozilla/5.0"}
    for url in mirrors:
        try:
            r = requests.get(url, timeout=5, headers=headers)
            text = r.text.strip()
            if r.status_code == 200 and text.isdigit():
                return int(text)
        except requests.RequestException:
            continue
    return None

mrc = get_mrc(manifest_gid)
if not mrc:
    raise RuntimeError("All MRC mirrors failed")

# 5. Configure CDNClient and register the depot key if available
cdn = CDNClient(client)
if depot_id in depot_keys:
    cdn.depot_keys[depot_id] = bytes.fromhex(depot_keys[depot_id])

# 6. Download manifest (only decrypt if we have the key)
manifest = cdn.get_manifest(
    app_id=app_id,
    depot_id=depot_id,
    manifest_gid=manifest_gid,
    decrypt=depot_id in cdn.depot_keys,
    manifest_request_code=mrc,
)

# 7. Save to disk
os.makedirs("downloads", exist_ok=True)
out_path = f"downloads/{depot_id}_{manifest_gid}.manifest"
with open(out_path, "wb") as f:
    f.write(manifest.serialize())

print(f"Saved {out_path}")
client.disconnect()
```
