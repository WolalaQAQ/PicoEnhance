<div align="center">

# PicoEnhance

**面向 PICO 4 / PICO 4 Pro / PICO Neo 3 的开源增强套件总入口——涵盖 90 Hz 眼动面捕、Hexagon HTA 手追、Virtual Desktop 增强、Valve Index MixedVR 与系统工具。**

[![Web Portal](https://img.shields.io/badge/访问网页总入口-PicoEnhance-0A24FF?style=for-the-badge)](https://wolalaqaq.github.io/PicoEnhance/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[English](README.md) | **简体中文**

[网页入口](#网页入口) · [模块一览](#模块一览) · [架构](#架构) · [推荐组合](#推荐组合) · [社区](#社区)

</div>

---

**PicoEnhance** 汇总了面向 PICO 头显（`PICO OS 5.13.7`，Android 10）与 Windows PC 的开源增强模块。各模块保持独立仓库、独立发版与文档；本仓库提供总览入口与交互式官网。

## 网页入口

**[wolalaqaq.github.io/PicoEnhance](https://wolalaqaq.github.io/PicoEnhance/)**

- **模块频道**：按分类与设备浏览全部模块，查看实时星标、环境要求、核心特性与仓库 / Release 直链。
- **系统拓扑**：交互查看头显模块、协议与 PC 工具的上下游关系。
- **发布日志**：按时间倒序聚合全部模块的最新版本、更新说明与资产下载（GitHub Actions 自动同步）。

## 模块一览

### 眼动与面部追踪

| 模块 | 最新版本 | 端侧 | Root | 机型 | 简介 |
| --- | --- | --- | --- | --- | --- |
| **[PicoET-Enhance](https://github.com/WolalaQAQ/PicoET-Enhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoET-Enhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoET-Enhance/releases) | 头显 + PC Studio | Magisk | PICO 4 Pro | 真实瞳孔、左右眼独立表情、90/90 Hz 眼嘴、后处理面板与局域网相机广播。 |
| **[PicoFacialBridge](https://github.com/WolalaQAQ/PicoFacialBridge)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoFacialBridge?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoFacialBridge/releases) | 头显 APK | 免 Root | PICO 4 Pro | 免 Root 局域网眼动面捕桥接（UDP 9030 `BridgeSplit`）。 |
| **[UnifiedPicoModule](https://github.com/WolalaQAQ/UnifiedPicoModule)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/UnifiedPicoModule?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/UnifiedPicoModule/releases) | Windows PC | 免 Root | PICO 4 Pro | 统一 VRCFT 5.4.5 / 6.0 接收 DLL，兼容 Bridge、PICO Connect 等发送端。 |
| **[VRCFT-Enhance](https://github.com/WolalaQAQ/VRCFT-Enhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/VRCFT-Enhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/VRCFT-Enhance/releases) | Windows PC | 免 Root | 通用 | VRCFT 6.0 / 5.4.5 的 4 ms 轮询、1 ms 定时租约与完整快照补丁。 |

### 手追、串流与 MixedVR

| 模块 | 最新版本 | 端侧 | Root | 机型 | 简介 |
| --- | --- | --- | --- | --- | --- |
| **[PicoHandEnhance](https://github.com/WolalaQAQ/PicoHandEnhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoHandEnhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoHandEnhance/releases) | 头显 | Magisk | PICO 4 / 4 Pro / Neo 3 | Hexagon HTA 加速 Quest 2 v2.10.0 热切换手追与系统级 OpenXR 多模态层。 |
| **[VD-PicoEnhance](https://github.com/WolalaQAQ/VD-PicoEnhance)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/VD-PicoEnhance?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/VD-PicoEnhance/releases) | 头显 + PC | Magisk + Zygisk | PICO 4 / 4 Pro | VD 光学手追、Quest 式手部透视、3 倍码率与高画质档位、眼动修正与手柄电量。 |
| **[PicoIndexBridge](https://github.com/WolalaQAQ/PicoIndexBridge)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoIndexBridge?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoIndexBridge/releases) | 头显 + PC | Magisk + Zygisk | PICO 4 Pro | 原生系统直连 Index 指虎、SteamVR 自动交接、手追热切换与蓝牙基站电源。 |

### 系统工具

| 模块 | 最新版本 | 端侧 | Root | 机型 | 简介 |
| --- | --- | --- | --- | --- | --- |
| **[PicoRegionSwitch](https://github.com/WolalaQAQ/PicoRegionSwitch)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoRegionSwitch?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoRegionSwitch/releases) | 头显 | Magisk | PICO 4 Pro（国区） | 头显内离线免重启切换 8 个国区 / 全球区官方应用，双区数据独立隔离。 |
| **[PicoUSB-Quiet](https://github.com/WolalaQAQ/PicoUSB-Quiet)** | [![Release](https://img.shields.io/github/v/release/WolalaQAQ/PicoUSB-Quiet?include_prereleases&style=flat-square&label=)](https://github.com/WolalaQAQ/PicoUSB-Quiet/releases) | 头显 | Magisk + Zygisk | PICO OS（Android 10） | 消除 USB 扩展坞重连时的退出确认框与授权面板闪烁。 |

## 架构

```mermaid
flowchart LR
    subgraph Headset["PICO 头显端（PICO OS 5.13.7）"]
        direction TB
        ET["PicoET-Enhance<br/>Magisk · 90/90 Hz 眼嘴"]
        Bridge["PicoFacialBridge<br/>免 Root APK · BridgeSplit"]
        Hand["PicoHandEnhance<br/>Magisk · Quest 2 HTA 手追"]
        VD["VD-PicoEnhance<br/>Zygisk · VD 增强与手部透视"]
        Region["PicoRegionSwitch<br/>Magisk · 国区/全球区切换"]
        USB["PicoUSB-Quiet<br/>Zygisk · 消除 USB 弹窗"]
    end

    subgraph PC["Windows PC 端"]
        direction TB
        UMod["UnifiedPicoModule<br/>VRCFT 统一接收模块"]
        VRCFT["VRCFT-Enhance<br/>4 ms 轮询 · 1 ms 定时补丁"]
        Index["PicoIndexBridge<br/>守护进程 · Zygisk · 蓝牙基站"]
        VDS["Virtual Desktop Streamer / SteamVR"]
    end

    ET -->|"EPI1 v2 / 共享内存"| Bridge
    Bridge -->|"UDP 9030"| UMod
    UMod --> VRCFT
    Hand -->|"OpenXR / HTA 共享内存"| VD
    Hand -->|"手追租约"| Index
    VD <-->|"局域网 / OpenVR"| VDS
    VD <-->|"HANDL/R 热切换"| Index
```

## 推荐组合

| 场景 | 头显端 | PC 端 | Root | 说明 |
| --- | --- | --- | --- | --- |
| **免 Root 眼动面捕** | [PicoFacialBridge](https://github.com/WolalaQAQ/PicoFacialBridge) | [UnifiedPicoModule](https://github.com/WolalaQAQ/UnifiedPicoModule)（可选 [VRCFT-Enhance](https://github.com/WolalaQAQ/VRCFT-Enhance)） | 免 Root | PICO 4 Pro；可与 VD 并行。 |
| **90/90 Hz 眼嘴 + 真实瞳孔** | [PicoET-Enhance](https://github.com/WolalaQAQ/PicoET-Enhance) → [PicoFacialBridge](https://github.com/WolalaQAQ/PicoFacialBridge) | [UnifiedPicoModule](https://github.com/WolalaQAQ/UnifiedPicoModule) + [VRCFT-Enhance](https://github.com/WolalaQAQ/VRCFT-Enhance) | Magisk | PICO 4 Pro；搭配 `VRCFT-Enhance` 达 ~87–88 Hz 独立 OSC。 |
| **VD + Quest 2 HTA 手追** | [PicoHandEnhance](https://github.com/WolalaQAQ/PicoHandEnhance) → [VD-PicoEnhance](https://github.com/WolalaQAQ/VD-PicoEnhance) | 随包 OpenVR 驱动 | Magisk + Zygisk | PICO 4 / 4 Pro；HTA 手追、手部透视、3 倍码率。 |
| **Index 指虎 MixedVR** | [PicoHandEnhance](https://github.com/WolalaQAQ/PicoHandEnhance) + [VD-PicoEnhance](https://github.com/WolalaQAQ/VD-PicoEnhance) + [PicoIndexBridge](https://github.com/WolalaQAQ/PicoIndexBridge) | PicoIndexBridge 守护与托盘 | Magisk + Zygisk | PICO 4 Pro；原生系统直操 + 指虎 ⇄ 手追热切换。 |
| **系统工具** | [PicoRegionSwitch](https://github.com/WolalaQAQ/PicoRegionSwitch)、[PicoUSB-Quiet](https://github.com/WolalaQAQ/PicoUSB-Quiet) | 无 | Magisk / Zygisk | 按需独立安装。 |

## 本地开发

```bash
npm install
npm run sync   # 同步 GitHub Stars 与 Release -> public/data/releases.json
npm run dev    # 本地预览
npm run build  # 构建静态产物 -> dist/
```

## 社区

<a href="https://discord.gg/ueSEydeVD8"><img src="https://img.shields.io/badge/Discord-Join%20Pico--Enhance-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="加入 Pico-Enhance Discord"></a>

**QQ 群：** 1129699813

<img src="assets/community/qq-group-qr.png" alt="Pico-Enhance QQ 群二维码" width="240">

---

独立开源社区工具，与 PICO、Virtual Desktop、Valve 或 Meta 无关。
