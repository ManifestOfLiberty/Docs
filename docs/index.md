---
layout: home

hero:
  name: "Contract"
  text: "The complete CDN reference"
  tagline: How SteamPipe splits games into depots and chunks, authorizes manifest requests, and writes Lua configs for Steam tools.
  actions:
    - theme: brand
      text: Get started
      link: /intro/overview
    - theme: alt
      text: Full download flow
      link: /download/download-flow

features:
  - title: Architecture
    details: How Steam separates CM sessions from HTTP CDN delivery, where tokens come from, and how CDNClient bridges both.
    link: /intro/architecture

  - title: Manifest Request Code
    details: Why anonymous sessions fail on paid games, what an MRC authorizes on the CDN, and how public mirror APIs supply codes.
    link: /auth/mrc

  - title: Depot Keys
    details: Permanent 32-byte AES keys for chunks and filenames, loading community key dumps, and pre-registering keys on CDNClient.
    link: /auth/depot-keys

  - title: Full Download Pipeline
    details: End-to-end steps from an AppID to serialized .manifest files with a working Python walkthrough.
    link: /download/download-flow

  - title: Decryption
    details: Decrypting manifest filenames and file chunks across AES-CBC, VZ-LZMA, and ZIP payloads.
    link: /download/decrypt

  - title: Lua Config Output
    details: How addappid() and setManifestid() work and what Steam injectors expect from the generated .lua file.
    link: /output/lua-config

  - title: Gotchas
    details: Common failure modes with string vs int GIDs, gevent blocking, VZ bounds, and DLC app IDs.
    link: /reference/gotchas

  - title: Workshop & UGC Depots
    details: Mapping PublishedFileIDs to hcontent_file manifest GIDs, fetching Workshop manifests, and binding keys in Lua.
    link: /core/workshop
---
