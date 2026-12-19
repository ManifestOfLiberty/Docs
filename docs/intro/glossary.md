---
title: Glossary
description: Plain definitions for common SteamPipe and CDN terms used across these docs.
---

# Glossary

| Term | What it means |
|------|---------------|
| **AppID** | Unique number for any Steam product (for example, `570` is Dota 2, `730` is CS2). |
| **DepotID** | Unique number for one group of files inside an app. Most games have several. |
| **Manifest** | Binary protobuf index listing every file in one depot version and its chunk map. |
| **Manifest GID** | 64-bit ID for one exact version of a manifest. Changes every time the depot updates. |
| **MRC** | Manifest Request Code — a short-lived `uint64` pass placed in the CDN URL to allow a manifest download. |
| **Depot Key** | Permanent 32-byte AES key (64 hex chars) used to decrypt chunks and encrypted filenames. |
| **CDN** | Content Delivery Network — HTTP edge servers that send manifest and chunk bytes. |
| **CM** | Connection Manager — Steam's control servers for login, metadata, keys, and MRCs. |
| **SteamClient** | ValvePython class that manages the CM connection. |
| **CDNClient** | ValvePython wrapper around `SteamClient` for downloading manifests and chunks. |
| **cell_id** | Steam region ID used to pick nearby CDN servers. |
| **Branch** | Named release channel. `public` is the default live build; others are betas or staging. |
| **VDF** | Valve Data Format — Valve's key-value format for app metadata. |
| **Payload** | Section inside a manifest holding the list of files and chunks. |
| **Chunk SHA** | SHA-1 hash of a chunk's raw bytes, used both as its CDN path and for integrity checks. |
| **depotfromapp** | Depot field indicating its files actually live under a different AppID. |
| **VZ format** | Steam's custom LZMA chunk format (starts with the ASCII bytes `VZ`). |
| **SteamPipe** | Valve's content delivery system for downloading and updating games. |
