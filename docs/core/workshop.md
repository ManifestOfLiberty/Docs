---
title: Workshop & UGC Depots
description: How Steam Workshop items map PublishedFileIDs to hcontent_file manifest GIDs and configure them in Lua.
---

# Workshop & UGC Depots

Steam Workshop (UGC) stores smaller single items directly over HTTP and multi-file items (mods, maps, soundpacks) as standard SteamPipe manifests on the CDN.

## Storage types

| Type | Identifiers | Download URL | Uses Manifest? |
|------|-------------|--------------|----------------|
| Single File | `UGCHandle_t` (`hcontent_preview` / `filename`) | Direct GET from `cloud-X.steampowered.com` | No |
| SteamPipe Workshop Item | `PublishedFileId_t` + `hcontent_file` | Chunk download from `/depot/<depot_id>/chunk/<sha1>` | Yes (`hcontent_file` is the manifest GID) |

## Resolving PublishedFileIDs

Resolve the `PublishedFileId` from the Workshop URL to get its `hcontent_file` manifest GID and parent `consumer_app_id`:

```http
POST https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/
Content-Type: application/x-www-form-urlencoded

itemcount=1&publishedfileids[0]=104479831
```

Example response:

```json
{
  "response": {
    "result": 1,
    "resultcount": 1,
    "publishedfiledetails": [
      {
        "publishedfileid": "104479831",
        "result": 1,
        "creator_app_id": 4000,
        "consumer_app_id": 4000,
        "hcontent_file": "918994036723335461",
        "title": "Stacker STool"
      }
    ]
  }
}
```

- `consumer_app_id` is the base game AppID (`4000` for Garry's Mod).
- `hcontent_file` is the 64-bit manifest GID.

## Downloading the manifest

Workshop manifests sit on the regular SteamPipe CDN:

```http
GET https://<cdn_server>/depot/<workshop_depot_id>/manifest/<hcontent_file>/5
```

Even when workshop manifest metadata is readable publicly, the chunks for SteamPipe workshop depots are encrypted with the `workshopdepot` 32-byte AES key. Missing that key in the `.lua` config makes Steam fail with `CONTENT ENCRYPTED`.

Most games reuse the parent AppID as `workshop_depot_id` (such as `4000` for Garry's Mod or `3167020` for Escape From Duckov). Games with a dedicated workshop depot list it under `depots.workshopdepot` in AppInfo.

## Adding to .lua configs

Steam injectors (Signature, OpenSteamTool, SteamTools, SmokeAPI) read `.lua` files to register ownership and depot keys:

1. Call `addappid(AppID)` to register base game ownership so Steam accepts workshop subscriptions.
2. Call `addappid(workshop_depot_id, 0, "32_byte_aes_key")` so Steam can decrypt mod chunks without hitting `CONTENT ENCRYPTED`.
3. Optionally call `setManifestid(workshop_depot_id, "hcontent_file_gid")` if you want to pin a pre-cached `.manifest` file from `steamapps/depotcache/`. Live dynamic mod downloads only need the `addappid` key line.

### Example .lua file for Escape From Duckov (3167020)

```lua
-- Base game ownership
addappid(3167020)

-- Workshop depot AES key
addappid(3167020, 0, "868bad77591803956d03d9863f4775a7d402330362cbd41c1c764c994dfae9fa")

-- Game content depots
addappid(3167021, 0, "6a1377569bff7441f985074b6ed8692c0c8f6681b80a75e020dd1a10419b5dea")
setManifestid(3167021, "942677920170955747")
```

## Python helper

```python
import urllib.request
import urllib.parse
import json

def get_workshop_info(file_id: int):
    url = "https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/"
    data = urllib.parse.urlencode({
        "itemcount": 1,
        "publishedfileids[0]": file_id
    }).encode("utf-8")

    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode("utf-8"))

    item = res["response"]["publishedfiledetails"][0]
    return item["consumer_app_id"], item["hcontent_file"], item.get("title", "")

app_id, manifest_gid, title = get_workshop_info(104479831)
print(f"-- Workshop item: {title}")
print(f"addappid({app_id})")
print(f'setManifestid({app_id}, "{manifest_gid}")')
```
