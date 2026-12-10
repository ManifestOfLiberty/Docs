---
title: Overview
description: What SteamPipe is and how all the pieces connect.
---

# Overview

Steam distributes games through SteamPipe. Each game is split into named groups of files called **depots**, every depot has a **manifest** mapping its files, and file contents live on HTTP edge servers as encrypted **chunks**.

::: info The full chain
AppID -> Depot IDs -> Manifest GID -> Manifest Request Code -> Download manifest -> Depot key to decrypt -> Iterate chunks -> Reconstruct files
:::

## Topics covered

- How Steam splits its CM session layer from its HTTP CDN
- Pulling app and depot metadata through `get_product_info()`
- Fetching Manifest Request Codes from mirror services
- Downloading and decrypting manifest files
- Loading depot keys and registering them on `CDNClient`
- Writing `.lua` configs for Steam injectors

## Pipeline order

| Step | What happens |
|------|--------------|
| 1 | Connect to Steam CM anonymously |
| 2 | Fetch app and depot metadata |
| 3 | Parse the depot list and grab manifest GIDs |
| 4 | Fetch the Manifest Request Code from a mirror service |
| 5 | Download the manifest via CDNClient |
| 6 | Decrypt manifest filenames using the depot key (if available) |
| 7 | Save the `.manifest` file to disk |
| 8 | Write the `.lua` config with depot keys and manifest overrides |
