---
title: Gotchas & Edge Cases
---

# Gotchas & Edge Cases

Common failure modes when calling `steam` and SteamPipe endpoints directly.

## manifest_gid type confusion

Product info returns `gid` as a **string**, whereas `cdn.get_manifest()` requires an **int** (and the raw CDN URL formats it back into a string segment).

```python
# Wrong: string passed where int is required
manifest_gid = depot_info["manifests"]["public"]["gid"]   # "6397590570861788404"
cdn.get_manifest(app_id, depot_id, manifest_gid, ...)      # fails at runtime

# Correct
manifest_gid = int(depot_info["manifests"]["public"]["gid"])
```

## DLC app_id vs parent app_id

Pass the DLC's own `app_id` to `cdn.get_manifest()` and `cdn.get_cdn_auth_token()`. Passing the parent game AppID causes license verification failures.

## CDNClient infinite server rotation

When every CDN node returns an unexpected non-2xx / non-4xx status code, `cdn_cmd()` rotates indefinitely. Wrap manifest fetches in a timeout or greenlet guard so hung hosts cannot stall the process.

## Manifest in-memory cache

`cdn.manifests` caches downloads keyed by `(app_id, depot_id, manifest_gid)`. Repeated `get_manifest()` calls return the cached instance until you call `cdn.clear_cache()`.

## depotkeys.json memory usage

Because `depotkeys.json` is ~17 MB of JSON, loading it into a Python dict uses noticeable RAM per process. Long-running services are better off indexing it in SQLite by `depot_id`.

## Gevent vs requests

ValvePython runs on `gevent`, while `requests` uses blocking sockets by default. Call `steam.monkey.patch_minimal()` at the top of your entrypoint before other imports so HTTP requests yield properly.

## VZ decompression edge case

Decoded LZMA output can differ slightly from header bounds. Passing `data[12:-9]` into `LZMADecompressor` and slicing `[:decompressed_size]` keeps trailing bytes from breaking decompression.

## Wrong depot key

AES decryption accepts an incorrect key without raising and emits corrupted bytes that fail later during protobuf parsing. Confirm the depot ID matches its 32-byte (64-hex-character) key before debugging parser errors.

## Empty oslist means include the depot

An absent or empty `config.oslist` means the depot targets all platforms (common for shared content depots). Skip a depot only when `oslist` is non-empty and omits your OS.

## OpenCache servers

Steam's web API occasionally lists community-hosted `OpenCache` nodes. `CDNClient` strips them automatically, and any custom server selector should ignore `type='OpenCache'` too.
