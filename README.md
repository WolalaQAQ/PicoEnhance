<div align="center">

# PicoEnhance

**Open-source enhancement suite for PICO 4, PICO 4 Pro, and PICO Neo 3 — 90 Hz eye & face tracking, Hexagon HTA hand tracking, Virtual Desktop enhancements, Valve Index MixedVR, and system utilities.**

[![Web Portal](https://img.shields.io/badge/Web%20Portal-PicoEnhance-0A24FF?style=for-the-badge)](https://wolalaqaq.github.io/PicoEnhance/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

**English** | [简体中文](README_zh.md)

[Web Portal](#web-portal) · [Modules](#modules) · [Architecture](#architecture) · [Stacks](#recommended-stacks) · [Community](#community)

</div>

---

Central index and interactive portal for the **PicoEnhance** suite on PICO headsets (`PICO OS 5.13.7`, Android 10) and Windows PC. Each module maintains its own repository, releases, and documentation.

## Web Portal

**[wolalaqaq.github.io/PicoEnhance](https://wolalaqaq.github.io/PicoEnhance/)**

- **Modules**: browse every module with live stars, requirements, highlights, and direct GitHub / Release links.
- **Topology**: interactive map of headset modules, protocols, and PC tools.
- **Release Log**: unified changelog and direct asset downloads across all modules, synced automatically via GitHub Actions.

## Modules

### Eye & Face Tracking

| Module | Latest | Side | Root | Devices | Summary |
| --- | --- | --- | --- | --- | --- |
| **[PicoET-Enhance](https://github.com/WolalaQAQ/PicoET-Enhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoET-Enhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoET-Enhance/releases) | Headset + PC Studio | Magisk | PICO 4 Pro | True pupil diameter, per-eye expressions, 90/90 Hz tracking, post-processing panel, LAN camera stream. |
| **[PicoFacialBridge](https://github.com/WolalaQAQ/PicoFacialBridge)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoFacialBridge?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoFacialBridge/releases) | Headset APK | None | PICO 4 Pro | Rootless LAN eye & face bridge over UDP 9030 (`BridgeSplit`). |
| **[UnifiedPicoModule](https://github.com/WolalaQAQ/UnifiedPicoModule)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/UnifiedPicoModule?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/UnifiedPicoModule/releases) | Windows PC | None | PICO 4 Pro | Unified VRCFT 5.4.5 / 6.0 DLL supporting Bridge, PICO Connect, and Streaming Assistant. |
| **[VRCFT-Enhance](https://github.com/WolalaQAQ/VRCFT-Enhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/VRCFT-Enhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/VRCFT-Enhance/releases) | Windows PC | None | All | 4 ms polling, 1 ms timer lease, and atomic snapshot patch for VRCFT 6.0 / 5.4.5. |

### Hand Tracking, Streaming & MixedVR

| Module | Latest | Side | Root | Devices | Summary |
| --- | --- | --- | --- | --- | --- |
| **[PicoHandEnhance](https://github.com/WolalaQAQ/PicoHandEnhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoHandEnhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoHandEnhance/releases) | Headset | Magisk | PICO 4 / 4 Pro / Neo 3 | Hexagon HTA Quest 2 v2.10.0 live-swappable hand tracking and OpenXR multimodal layer. |
| **[VD-PicoEnhance](https://github.com/WolalaQAQ/VD-PicoEnhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/VD-PicoEnhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/VD-PicoEnhance/releases) | Headset + PC | Magisk + Zygisk | PICO 4 / 4 Pro | Optical hands, Quest-style hand passthrough, 3× bitrate & high-res tiers, gaze smoothing, controller battery. |
| **[PicoIndexBridge](https://github.com/WolalaQAQ/PicoIndexBridge)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoIndexBridge?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoIndexBridge/releases) | Headset + PC | Magisk + Zygisk | PICO 4 Pro | Native PICO OS Index Knuckles control, SteamVR USB handoff, hands hot-swap, BLE base station power. |

### System Utilities

| Module | Latest | Side | Root | Devices | Summary |
| --- | --- | --- | --- | --- | --- |
| **[PicoRegionSwitch](https://github.com/WolalaQAQ/PicoRegionSwitch)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoRegionSwitch?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoRegionSwitch/releases) | Headset | Magisk | PICO 4 Pro (CN) | Offline, reboot-free CN / Global switching for 8 official PICO apps with isolated data banks. |
| **[PicoUSB-Quiet](https://github.com/WolalaQAQ/PicoUSB-Quiet)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoUSB-Quiet?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoUSB-Quiet/releases) | Headset | Magisk + Zygisk | PICO OS (Android 10) | Silences "Exit current app" popups and USB confirmation flashes on hub reconnect. |

## Architecture

```mermaid
flowchart LR
    subgraph Headset["PICO Headset (PICO OS 5.13.7)"]
        direction TB
        ET["PicoET-Enhance<br/>Magisk · 90/90 Hz Eye & Mouth"]
        Bridge["PicoFacialBridge<br/>Rootless APK · BridgeSplit"]
        Hand["PicoHandEnhance<br/>Magisk · Quest 2 HTA Hands"]
        VD["VD-PicoEnhance<br/>Zygisk · VD Mod & Passthrough"]
        Region["PicoRegionSwitch<br/>Magisk · CN / Global"]
        USB["PicoUSB-Quiet<br/>Zygisk · Silence USB Popups"]
    end

    subgraph PC["Windows PC"]
        direction TB
        UMod["UnifiedPicoModule<br/>VRCFT Receiver DLL"]
        VRCFT["VRCFT-Enhance<br/>4 ms Poll · 1 ms Timer Patch"]
        Index["PicoIndexBridge<br/>Daemon · Zygisk · BLE Base Stations"]
        VDS["Virtual Desktop Streamer / SteamVR"]
    end

    ET -->|"EPI1 v2 / SHM"| Bridge
    Bridge -->|"UDP 9030"| UMod
    UMod --> VRCFT
    Hand -->|"OpenXR / HTA SHM"| VD
    Hand -->|"Hand Lease"| Index
    VD <-->|"LAN / OpenVR"| VDS
    VD <-->|"HANDL/R Hot-Swap"| Index
```

## Recommended Stacks

| Goal | Headset | PC | Root | Notes |
| --- | --- | --- | --- | --- |
| **Rootless Eye & Face (VRChat)** | [PicoFacialBridge](https://github.com/WolalaQAQ/PicoFacialBridge) | [UnifiedPicoModule](https://github.com/WolalaQAQ/UnifiedPicoModule) (+ optional [VRCFT-Enhance](https://github.com/WolalaQAQ/VRCFT-Enhance)) | None | PICO 4 Pro; runs alongside Virtual Desktop. |
| **90/90 Hz Eye & Mouth + Pupil** | [PicoET-Enhance](https://github.com/WolalaQAQ/PicoET-Enhance) → [PicoFacialBridge](https://github.com/WolalaQAQ/PicoFacialBridge) | [UnifiedPicoModule](https://github.com/WolalaQAQ/UnifiedPicoModule) + [VRCFT-Enhance](https://github.com/WolalaQAQ/VRCFT-Enhance) | Magisk | PICO 4 Pro; ~87–88 Hz unique OSC with `VRCFT-Enhance`. |
| **VD + Quest 2 HTA Hands** | [PicoHandEnhance](https://github.com/WolalaQAQ/PicoHandEnhance) → [VD-PicoEnhance](https://github.com/WolalaQAQ/VD-PicoEnhance) | Bundled OpenVR driver | Magisk + Zygisk | PICO 4 / 4 Pro; HTA hands, hand passthrough, 3× bitrate. |
| **Index Knuckles MixedVR** | [PicoHandEnhance](https://github.com/WolalaQAQ/PicoHandEnhance) + [VD-PicoEnhance](https://github.com/WolalaQAQ/VD-PicoEnhance) + [PicoIndexBridge](https://github.com/WolalaQAQ/PicoIndexBridge) | PicoIndexBridge daemon & GUI | Magisk + Zygisk | PICO 4 Pro; native OS control + Knuckles ⇄ hands hot-swap. |
| **System Utilities** | [PicoRegionSwitch](https://github.com/WolalaQAQ/PicoRegionSwitch), [PicoUSB-Quiet](https://github.com/WolalaQAQ/PicoUSB-Quiet) | None | Magisk / Zygisk | Standalone modules. |

## Development

```bash
npm install
npm run sync   # Sync GitHub stars & releases -> public/data/releases.json
npm run dev    # Local preview
npm run build  # Build static site -> dist/
```

## Community

<a href="https://discord.gg/ueSEydeVD8"><img src="https://img.shields.io/badge/Discord-Join%20Pico--Enhance-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Join Pico-Enhance on Discord"></a>

**QQ group:** 1129699813

<img src="assets/community/qq-group-qr.png" alt="Pico-Enhance QQ group QR code" width="240">

---

Independent open-source community projects; not affiliated with PICO, Virtual Desktop, Valve, or Meta.
