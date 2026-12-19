---
title: Manifest Request Code
description: What an MRC authorizes, why anonymous logins cannot mint one for paid games, and how mirrors help.
---

# Manifest Request Code (MRC)

::: warning Required for every manifest download
Every manifest URL on Steam's CDN ends with an MRC. Leave it out or pass a bad one and the server responds with `401` or `403`.
:::

## What an MRC is

Think of an MRC as a **temporary download pass** for one specific manifest. It is a 64-bit unsigned integer (`uint64`) created by Steam's CM when you call `ContentServerDirectory.GetManifestRequestCode` with `app_id`, `depot_id`, and `manifest_id`.

Before handing out a code, Steam checks whether your account owns the depot.

## Why anonymous sessions fail on paid games

Anonymous logins only include **package 17906** (free-to-play titles). Asking the CM for an MRC on a paid depot returns `AccessDenied`.

## Getting an MRC directly (owned account)

```python
mrc = cdn.get_manifest_request_code(
    app_id=570,
    depot_id=373301,
    manifest_gid=6397590570861788404,
)
```

## How mirrors solve this

When an account that *does* own the game requests an MRC, Steam's CDN does not tie that code back to the requester's account. Public mirror databases collect donated MRCs by `manifest_gid` so anonymous sessions can reuse them.

See [MRC Mirror Services](/auth/mrc-mirrors) for current mirror status and fetcher code.
