---
title: OpenSteamTool
description: Technical reference for OpenSteamTool, an open-source SteamTools alternative with Lua hot reloading, manifest pinning, and DRM ticket handling.
---

# OpenSteamTool

::: info Contract migrated to Signature
Current builds of **Contract** use **Signature** (`Signature.dll`, `dwmapi.dll`, `xinput1_4.dll`, and `signature.toml`) instead of OpenSteamTool. Legacy `opensteamtool.toml` files are automatically migrated to `signature.toml` on install. This page stays as a technical reference for upstream OpenSteamTool and its compatible Lua config format.
:::

[OpenSteamTool](https://github.com/OpenSteam001/OpenSteamTool) is an open-source DLL proxy and hooking toolkit for Steam. It handles unowned game and DLC unlocks, manifest version pinning, DRM ticket injection, achievement syncing, and live Lua script hot-reloading.

## How it works

Placing `OpenSteamTool.dll`, `dwmapi.dll`, and `xinput1_4.dll` in the Steam root folder causes Steam to load the proxy on startup.

At launch, OpenSteamTool hashes `steamclient64.dll` and `steamui.dll` on disk and pulls matching signature patterns from [OpenSteam001/steam-monitor](https://github.com/OpenSteam001/steam-monitor) (with jsDelivr fallback and local caching), avoiding manual binary offsets across routine Steam updates.

## Capabilities

- Watches `<Steam>/config/lua` and reloads `.lua` scripts automatically without restarting Steam
- Registers unowned base AppIDs, DLCs, and depot AES keys via Lua
- Pins depot GIDs with `setManifestid()` to lock versions against updates
- Resolves MRCs upstream through `opensteamtool`, `wudrm`, or `steamrun` (see [MRC Mirror Services](/auth/mrc-mirrors) for current availability)
- Forges SteamStub tickets from Steam's local `ConfigStore` and writes Denuvo `AppTicket`/`ETicket` entries to the registry
- Unlocks Family Sharing titles registered via `addappid` for participating accounts running OpenSteamTool
- Syncs stats and achievements using custom SteamIDs or `https://stats.opensteamtool.com/{appid}`
- Supports `-onlinefix` launch mode for AppID 480 lobby matchmaking

## Lua configuration reference

Place `.lua` scripts inside `<Steam>/config/lua/` (such as `C:\Program Files (x86)\Steam\config\lua\main.lua`). Function names are case-insensitive.

```lua
-- Unlock an app or DLC
addappid(1361510)

-- Unlock a depot with an explicit 32-byte AES key
addappid(1361511, 0, "5954562e7f5260400040a818bc29b60b335bb690066ff767e20d145a3b6b4af0")

-- Add a PICS access token for protected metadata
addtoken(1361510, "2764735786934684318")

-- Pin a depot to a specific manifest GID (optional third param is size in bytes)
setManifestid(1361511, "5656605350306673283")
setManifestid(1361511, "5656605350306673283", 12345678)

-- Write Denuvo AppTicket and ETicket hex to the Windows Credential Store
setAppTicket(1361510, "1400000000...")
setETicket(1361510, "0100000000...")

-- Custom SteamID for achievement and stat tracking
setStat(1361510, "76561197960287930")
```

## Denuvo and SteamStub DRM mechanics

### SteamStub
SteamStub games do not require ticket dumps. OpenSteamTool reads and forges requested AppID entries from Steam's local `ConfigStore` ticket directly without injecting hooks into game processes.

### Denuvo
Denuvo titles require real ticket hex payloads written into `HKCU\Software\Valve\Steam\Apps\<AppId>` (`AppTicket` and `ETicket`).

::: warning Denuvo ticket expiration
Denuvo authorization tickets expire roughly every 30 minutes. Once stale, game launches fail with Denuvo error `88500005` until fresh ticket strings are supplied.
:::

### Extracting tickets with extract_tickets.exe

When logged into an account that owns the target Denuvo game, run `extract_tickets.exe`:

```cmd
extract_tickets.exe 1361510
```

It reads the registry via `steamclient64.dll` and writes `<appid>/tickets.txt`:

```text
appid:1361510
appticket(184 bytes):14000000...
eticket(143 bytes):...
```

Copy those hex values into `setAppTicket()` and `setETicket()` inside your Lua script.

## Configuration file (opensteamtool.toml)

Place `opensteamtool.toml` in the Steam root folder next to `steam.exe`. Changes reload automatically.

```toml
[log]
level = "info"

[manifest]
# Upstream MRC resolver provider ("opensteamtool", "steamrun", or "wudrm")
url = "opensteamtool"
timeout_resolve_ms = 5000
timeout_connect_ms = 5000
timeout_send_ms    = 10000
timeout_recv_ms    = 10000

[stats]
# Query stats.opensteamtool.com/{appid} when no Lua setStat override exists
enable_api = true

[lua]
# Extra directories to watch for Lua scripts
paths = []

[inject]
# Optional DLL injection into game processes matching architecture
enabled = false
# library_x64 = "OpenSteamTool.GameHook.x64.dll"
# library_x86 = "OpenSteamTool.GameHook.x86.dll"
```

## Custom Manifest Resolvers in Lua

When pointing at your own MRC endpoint, Lua exposes an HTTP helper:

```lua
function fetch_manifest_code_ex(app_id, depot_id, gid)
    local headers = { ["User-Agent"] = "Mozilla/5.0" }
    local body, status = http_get("https://your-custom-api.com/mrc?app=" .. app_id .. "&gid=" .. gid, headers)
    if status == 200 then
        return body
    end
    return nil
end
```

## Setup

1. Download or compile OpenSteamTool (`build.bat`).
2. Copy `OpenSteamTool.dll`, `dwmapi.dll`, and `xinput1_4.dll` into your Steam root folder (e.g. `C:\Program Files (x86)\Steam\`).
3. Create `<Steam>\config\lua\` and add your `.lua` scripts. OpenSteamTool picks them up on launch and on change.
