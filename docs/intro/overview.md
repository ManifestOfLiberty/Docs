---
title: Overview
description: Plain-English guide to how SteamPipe delivers games and what each piece does.
---

# Overview

Steam installs games through **SteamPipe**. Instead of sending one giant archive, it splits every game into three layers:

1. **Depot** — a group of related files (game data, Windows binaries, a language pack, or a DLC).
2. **Manifest** — a small index listing every file inside one version of a depot and how to rebuild it.
3. **Chunks** — encrypted pieces of file data (up to 1 MB each) served over HTTP from Steam's CDN.

::: info The whole flow in one line
AppID → Depot IDs → Manifest GID → Manifest Request Code → Download manifest → Depot key decrypts files → Download chunks → Rebuild game
:::

## What you need for a paid game

An anonymous Steam login can talk to Steam's servers, but it only has access to free-to-play titles. For a paid game, you supply three things yourself:

| Piece | What it unlocks | Changes on updates? |
|-------|-----------------|---------------------|
| **App Access Token** | Reading the game's depot list and manifest GIDs | Rarely |
| **Manifest Request Code (MRC)** | Downloading the `.manifest` file from the CDN | Yes (short-lived) |
| **Depot Key** | Decrypting filenames and game chunks | Never (permanent) |

## Pipeline order

| Step | What happens |
|------|--------------|
| 1 | Connect to Steam's Connection Manager (CM) anonymously |
| 2 | Fetch app metadata (with an access token if the app is paid) |
| 3 | Pick the depots for your OS and read each `manifest_gid` |
| 4 | Fetch an MRC for each `manifest_gid` from a mirror |
| 5 | Download the `.manifest` file from a Steam CDN server |
| 6 | Decrypt filenames with the depot key (or leave them encrypted) |
| 7 | Save `{depot_id}_{manifest_gid}.manifest` to disk |
| 8 | Write `{app_id}.lua` with the depot keys and manifest GIDs |
