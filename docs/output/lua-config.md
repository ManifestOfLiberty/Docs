---
title: Lua Config File
---

# Lua Config File

Third-party Steam injectors (Goldberg, CreamAPI, SmokeAPI) read `{app_id}.lua` to grant ownership entries, register depot decryption keys, and override which manifest versions Steam reads from disk.

## Example output

```lua
-- Auto-generated config for Dota 2 (AppID: 570)
addappid(570)

-- Associated DLC AppIDs
addappid(570001)
addappid(570002)

-- Depot unlocks and manifest overrides
addappid(373301, 0, "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2")
setManifestid(373301, "6397590570861788404")

addappid(373302, 0, "ff00aa11bb22cc33dd44ee55ff66aa77bb88cc99dd00ee11ff22aa33bb44cc55")
setManifestid(373302, "3561463682334619841")

addappid(373305)          -- no key for this depot, just unlock it
setManifestid(373305, "4435851250675935801")
```

## Function reference

| Function | Signature | What it does |
|----------|-----------|--------------|
| `addappid` | `addappid(app_id)` | Treats the AppID as owned |
| `addappid` | `addappid(depot_id, 0, "hex_key")` | Same as above and registers the 32-byte AES depot key |
| `setManifestid` | `setManifestid(depot_id, "gid")` | Pins the depot to the manifest with that GID from the local cache |

## Workshop Items (UGC)

For in-game Steam Workshop downloads, the injector needs the 32-byte AES key of the Workshop depot to unpack chunks. Without it, Steam fails with `CONTENT ENCRYPTED`.

```lua
-- Grant parent AppID ownership
addappid(3167020)

-- Register Workshop Depot AES key (prevents "CONTENT ENCRYPTED")
addappid(3167020, 0, "868bad77591803956d03d9863f4775a7d402330362cbd41c1c764c994dfae9fa")

-- Optional: bind a pre-cached Workshop item manifest GID (hcontent_file)
-- setManifestid(3167020, "918994036723335461")
```

See [Workshop & UGC Depots](/core/workshop) for resolving PublishedFileIDs and downloading Workshop manifests.

::: info Missing manifests are skipped
The generator checks whether the `.manifest` file exists on disk before writing a `setManifestid` line, omitting depots that failed to download.
:::
