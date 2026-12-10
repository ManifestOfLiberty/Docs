---
title: Decrypting Manifests
description: Using depot keys to read encrypted filenames in a manifest.
---

# Decrypting Manifests

Manifests for paid games have their filenames encrypted with AES. Without the depot key, file paths remain unreadable ciphertext.

## Decrypting at download time

Pass `decrypt=True` to `cdn.get_manifest()`. `steam` runs `manifest.decrypt_filenames(depot_key_bytes)` before returning the manifest object so `filename` strings are readable immediately.

## Saving encrypted and decrypting later

Pass `decrypt=False` to store the `.manifest` with `filenames_encrypted=True`. A Steam injector can still decrypt paths at runtime as long as the Lua config contains the matching `addappid(depot_id, 0, "hex_key")`.

## Download with fallback

```python
def download_manifest(cdn, app_id, depot_id, manifest_gid, mrc):
    """
    Try to download with decryption first.
    If it fails (bad key or no key), save with encrypted filenames instead.

    Returns (manifest, was_decrypted: bool)
    """
    has_key = depot_id in cdn.depot_keys

    if has_key:
        try:
            manifest = cdn.get_manifest(
                app_id                = app_id,
                depot_id              = depot_id,
                manifest_gid          = manifest_gid,
                decrypt               = True,
                manifest_request_code = mrc,
            )
            return manifest, True
        except Exception as err:
            print(f"  Decryption failed ({err}), retrying without...")

    manifest = cdn.get_manifest(
        app_id                = app_id,
        depot_id              = depot_id,
        manifest_gid          = manifest_gid,
        decrypt               = False,
        manifest_request_code = mrc,
    )
    return manifest, False

manifest, decrypted = download_manifest(cdn, app_id, depot_id, manifest_gid, mrc)

if decrypted:
    for f in manifest.payload.mappings:
        print(f.filename)   # e.g. game\dota\gameinfo.gi
else:
    print("Filenames are encrypted. Add the depot key to decrypt them.")
```

::: warning Wrong key errors
AES decryption with a mismatched key produces garbage bytes that later fail protobuf or UTF-8 decoding. Double-check that the depot ID matches the 32-byte key.
:::

## How chunk decryption works

```python
import struct, lzma
from zipfile import ZipFile
from io import BytesIO
from steam.core.crypto import symmetric_decrypt

def decode_chunk(raw_bytes: bytes, depot_key: bytes) -> bytes:
    # AES decrypt using Steam's CBC mode
    data = symmetric_decrypt(raw_bytes, depot_key)

    if data[:2] == b'VZ':
        # VZ (LZMA) format
        vzfilter = lzma._decode_filter_properties(lzma.FILTER_LZMA1, data[7:12])
        vzdec    = lzma.LZMADecompressor(lzma.FORMAT_RAW, filters=[vzfilter])
        checksum, decompressed_size = struct.unpack('<II', data[-10:-2])
        data = vzdec.decompress(data[12:-9])[:decompressed_size]
    else:
        # ZIP format
        with ZipFile(BytesIO(data)) as zf:
            data = zf.read(zf.filelist[0])

    return data
```
