---
title: Depot Keys
description: AES-256 keys that decrypt chunks and manifest filenames, where they come from and how to use them.
---

# Depot Keys

Every depot has a permanent **32-byte AES key** (64 hex characters). Unlike manifest GIDs and MRCs, depot keys never change when a game updates.

## What the key unlocks

- **File chunks**: encrypted with AES-CBC on Steam's CDN
- **Manifest filenames**: encrypted with AES-ECB when `filenames_encrypted` is true

## Reading keys with an owned account

On a full authenticated session, request the key directly from the CM:

```python
msg = client.get_depot_key(app_id, depot_id)
raw_key = msg.depot_encryption_key   # bytes, 32 bytes long
```

## depotkeys.json

The project includes `depotkeys.json`, an ~17 MB community map of `{depot_id: 64_char_hex_key}` entries:

```python
import json

def load_depot_keys(path: str = "depotkeys.json") -> dict[int, str]:
    """Returns {depot_id (int): hex_key (str)}."""
    with open(path, "r") as f:
        raw = json.load(f)
    return {int(k): v for k, v in raw.items()}

keys = load_depot_keys("depotkeys.json")

depot_id = 373301
if depot_id in keys:
    hex_key = keys[depot_id]          # 64 hex chars = 32 bytes
    raw_key = bytes.fromhex(hex_key)
    print(f"Key for depot {depot_id}: {hex_key[:8]}...")
```

## Registering keys with CDNClient

```python
def register_keys(cdn, depot_keys: dict) -> None:
    """Pre-register known depot keys so CDNClient does not need to ask Steam."""
    for depot_id, hex_key in depot_keys.items():
        try:
            cdn.depot_keys[int(depot_id)] = bytes.fromhex(hex_key)
        except ValueError:
            print(f"Warning: invalid key for depot {depot_id}")

register_keys(cdn, keys)

# Single manual key:
cdn.depot_keys[373301] = bytes.fromhex("a1b2c3d4e5f6...")
```

## Downloading without a key

- Manifests still download and write to disk normally; only the filename strings stay encrypted.
- Chunks stay encrypted as raw ciphertext and cannot be decompressed.
- Pass `decrypt=False` to `cdn.get_manifest()` so `steam` skips filename decryption; the Steam injector can still decrypt at runtime from your Lua key.

::: warning Wrong key errors
AES decryption with a mismatched key succeeds silently at the cipher layer and emits garbage bytes, which fails protobuf/filename decoding later with an unrelated parse error. Confirm that the key belongs to that exact depot ID and is 32 bytes (64 hex characters).
:::
