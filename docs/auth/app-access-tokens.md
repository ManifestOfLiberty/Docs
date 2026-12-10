---
title: App Access Tokens
description: PICS App Access Tokens, what they unlock on anonymous sessions, and how the token database works.
---

# App Access Tokens

::: info Summary
An App Access Token is a 64-bit integer tied to a single AppID. Passing it in a PICS product info request lets Steam's CM return full depot metadata for paid or restricted apps instead of returning an empty dict.
:::

## What PICS does

Every `client.get_product_info(apps=[app_id])` call queries PICS (Product Info Cache Service) on the CM. Free-to-play apps need no token. For paid or protected apps, the CM checks for a valid token first; without it, the response has `_missing_token: True` and no depot list.

## Why anonymous sessions lack tokens

Anonymous sessions only carry **package 17906**, the free-to-play bundle, so Valve never issues access tokens to them for paid apps. Once someone with access retrieves a token for an app, that token is valid across any session.

## The token database

`appaccesstokens.json` stores community-collected PICS tokens keyed by string AppID:

```json
{
  "570":  "7620803809741004454",
  "730":  "6631264976498983397",
  "400":  "1234567890123456789"
}
```

| Key | Value |
|-----|-------|
| App ID (as string) | PICS access token (uint64, stored as string) |

## Using a token

### Pass it inline

```python
import json
from steam.client import SteamClient

client = SteamClient()
client.anonymous_login()

with open("appaccesstokens.json") as f:
    tokens = json.load(f)

app_id = 223540
token  = int(tokens.get(str(app_id), 0))

# auto_access_tokens=False stops the library from trying to
# fetch the token from Steam itself, which always fails on anon sessions
product_info = client.get_product_info(
    apps=[{'appid': app_id, 'access_token': token}],
    auto_access_tokens=False,
)

app_data = product_info['apps'].get(app_id, {})

if app_data.get('_missing_token'):
    print("Token was rejected, app data still locked")
else:
    depots = app_data.get('depots', {})
    print(f"Got {len(depots)} depots")
```

### Pre-register on the client

```python
client._app_access_tokens[app_id] = token
product_info = client.get_product_info(apps=[app_id])
```

::: warning Private attribute
`client._app_access_tokens` is internal to the `steam` library and could change across releases. Passing the token inline is safer.
:::

## Metadata vs downloads

::: info Tokens unlock metadata only
Passing an access token clears `_missing_token` and reveals the depot list and manifest GIDs. It has no effect on `get_manifest_request_code()`, which still needs an owned license or a mirror service.
:::

| With a valid token | Without effect |
|--------------------|----------------|
| `_missing_token` flips to `False` | MRC from CM still returns `EResult 15` |
| Depot list becomes readable | Mirrors are still required for MRCs |
| Manifest GID readable from depot info | Depot key requirement stays the same |

## Reading the manifest GID with a token

Use an access token when fetching the manifest GID for a paid app that is absent from public SteamDB dumps:

```python
depot_info   = app_data['depots'][str(depot_id)]
manifest_gid = int(depot_info['manifests']['public']['gid'])

import requests
r   = requests.get(f"http://gmrc.wudrm.com/manifest/{manifest_gid}")
mrc = int(r.text.strip())

manifest = cdn.get_manifest(
    app_id=app_id,
    depot_id=depot_id,
    manifest_gid=manifest_gid,
    decrypt=True,
    manifest_request_code=mrc,
)
```

## Helper function

```python
def get_product_info_with_token(client, app_id: int, tokens: dict) -> dict:
    """
    Fetch product info for an app, injecting a token from the community
    database if one exists. Returns the app data dict, or empty dict
    if the app is inaccessible.
    """
    token = int(tokens.get(str(app_id), 0))

    if token:
        result = client.get_product_info(
            apps=[{'appid': app_id, 'access_token': token}],
            auto_access_tokens=False,
        )
    else:
        result = client.get_product_info(apps=[app_id])

    app_data = result.get('apps', {}).get(app_id, {})

    if app_data.get('_missing_token'):
        print(f"No valid token for app {app_id}, depot info unavailable")
        return {}

    return app_data
```

## Token vs Depot Key

| | App Access Token | Depot Key |
|-|------------------|-----------|
| **Purpose** | Unlocks reading app and depot metadata from CM | Decrypts file content (chunks and filenames) |
| **Type** | uint64 integer | 32-byte AES key |
| **Scope** | Per AppID | Per DepotID |
| **Stored in** | `appaccesstokens.json` | `depotkeys.json` |
| **Used in** | `get_product_info()` | `cdn.get_manifest(decrypt=True)` and chunk decryption |
| **Changes?** | Rarely | Never, permanent once issued |
