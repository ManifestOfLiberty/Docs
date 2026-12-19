---
title: App Info & Product Info
description: What Steam's product info response looks like and how to handle restricted apps.
---

# App Info & Product Info

Once connected to the CM, `client.get_product_info(apps=[app_id])` returns a nested dictionary parsed from Valve's VDF format. It tells you the app's name, DLC IDs, depots, manifest GIDs, and release branches.

```python
product_info = {
    "apps": {
        570: {
            "common": {
                "name": "Dota 2",
                "type": "game",
                "dlc": {"0": "570001", "1": "570002"},
            },
            "depots": {
                "373301": {
                    "name": "Dota 2 Content",
                    "config": {"oslist": "windows,linux,macos"},
                    "manifests": {
                        "public": {
                            "gid": "6397590570861788404",
                            "size": "31541145600",
                            "download": "10823000064",
                        },
                    },
                },
                "branches": {
                    "public": {"buildid": "12345678", "timeupdated": "1703000000"},
                    "internal": {"buildid": "12345679", "pwdrequired": "1"},
                },
            },
        }
    }
}
```

::: warning Paid apps require a token or fallback
Anonymous sessions only get full metadata for free apps. For paid apps, Steam returns `_missing_token: True` with no depot list. Either pass an [App Access Token](/auth/app-access-tokens) or fall back to the mirror below.
:::

## Fallback: steamtools.games

When `get_product_info()` comes back locked, fetch the prebuilt Lua file (verified responding `200 OK` on **Dec 19, 2026**):

```text
https://steamtools.games/api/files/{app_id}/lua
```

The response is plain Lua containing `addappid()` and `setManifestid()` calls with manifest GIDs (and depot keys where available) that you can parse directly.
