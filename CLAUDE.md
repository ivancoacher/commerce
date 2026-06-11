# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**工业品MRO自营商城** — 扬州人民机电的线上自营商城，从京东企业购迁移至自建平台。

- **商业模式**：卖方自营商城（非平台、非多商家）
- **行业**：机电行业 MRO 工业品（起始：低压电器/断路器 → 目标：全品类MRO）
- **核心诉求**：流程定制化（招投标对接 + 内部ERP/仓储/财务对接）
- **建站动机**：京东企业购无法满足业务定制需求

Mobile uses **uni-app** (one codebase compiles to both mini-program and H5).

## Dual-Mode Purchase Model

商城支持两种购买方式，用户自由选择，统一下单流程：

| | 一口价购买 | 询报价采购 |
|---|----------|-----------|
| 适用场景 | 少量标准品采购 | 批量采购、定制价格 |
| 价格 | 商品标价直接购买 | 提交询价单 → 商家报价 → 最多3轮协商 → 锁定价格 |
| 流程 | 加入购物车 → 结算 | 加入询价单 → 提交 → 收到报价 → 接受/还价 |
| 下单 | 直接下单 | 报价转订单 |

> **关键认知**：不存在零售/批发的身份区分。所有用户都是企业采购人员，可以选择一口价直接买，也可以选择询价批量买。两种方式最终走同一个下单流程。

## Current Status (2026-06-11)

项目从 B2C 商城重新定义为 **MRO 工业品自营商城**。已完成：

- 市场调研报告（MRO行业规模、竞品分析、品类体系）
- 京东店铺商品数据分析（型号/品牌/价格/参数模板）
- 系统设计文档（基于现有B2C架构改造方案）
- 旧 B2C 文档归档保留（PRD、用户故事、报价清单等）

## Repository Files

### MRO 项目文档（当前）

| 文件 | 说明 |
|------|------|
| `docs/specs/2026-06-11-mro-industrial-mall-design.md` | MRO 商城系统设计文档 |
| `docs/工业品MRO自营商城-系统设计文档.docx` | 设计文档 Word 版 |
| `docs/MRO市场调研报告.md` | MRO 市场调研（Markdown） |
| `docs/MRO市场调研报告.docx` | 市场调研 Word 版 |
| `docs/京东店铺商品数据分析.md` | 京东店铺抓取数据分析、参数模板参考 |

### 旧 B2C 文档（归档）

| 文件 | 说明 |
|------|------|
| `PRD-全渠道商城系统.md` | 原 B2C PRD（已废弃） |
| `功能需求确认清单.md` | 原 B2C 功能清单（已废弃） |
| `简易需求清单.md` | 原 B2C 简易清单（已废弃） |
| `功能报价清单.md` | 原 B2C 报价明细（已废弃） |
| `用户故事.csv` | 原 B2C 用户故事（已废弃） |
| `模块总览.csv` | 原 B2C 子模块总览（已废弃） |

### 工具脚本

| 文件 | 说明 |
|------|------|
| `scripts/md-to-docx.js` | Markdown → Word 转换工具 |

## Core Business Concepts

- **双模购买**: 一口价（标价直接买）+ 询报价（询价单→报价单→协商→转订单），两种方式共存。
- **询报价**: 用户提交询价单（含商品清单+数量+附件） → 商家回复报价单（含单价/有效期） → 最多3轮还价协商 → 接受后生成订单（价格锁定）。
- **阶梯价**: 按采购数量区间设置价格基准，询报价时作为参考。
- **招投标对接**: 与央企/国企招投标平台对接，自动同步招标信息、辅助报价、上报投标。
- **ERP集成**: 商品/库存/订单/客户/发票数据与内部 ERP/WMS/财务系统双向同步。
- **合同管理**: 框架协议管理，合同关联订单。
- **型号搜索**: 以商品型号为核心搜索键（如 CM3-630H/4200A），配合参数筛选和品牌对比。
- **动态参数模板**: 不同品类有不同参数结构（断路器：极数/电流/分断能力/脱扣类型），后台可配置。
- **Excel 批量操作**: 批量上品、批量改价、批量导入型号。
- **商品 `sale_type`**: pricing（一口价）/ inquiry（仅询价）/ both（两者均可）。

## Key Domain Entities

- Brand → Product → SKU hierarchy（品牌驱动，型号为核心标识）
- Product Param Template（动态参数模板，按品类配置）
- Product Model Number（型号，搜索主键，唯一索引）
- Inquiry Sheet (inquiry_sheet) → Quotation Sheet (quotation_sheet) → Order（询报价核心转化链）
- Negotiation Log: 最多3轮还价，嵌套在报价单内
- Customer: 企业客户（企业认证 + 母子账号 + 信用额度 + 账期）
- Customer Tier: standard / vip / strategic
- Quotation validity: 默认7天（可配置 3/7/15/30天）
- Bid Project: 招投标项目（关联招标公告、投标报价、中标结果）
- Contract: 框架协议（关联订单、价格锁定、履约跟踪）

## Client Business Context

- **客户**：扬州人民机电
- **现有平台**：京东企业购 gstore.jd.com/mall/home?p=yzrmjsjdh
- **主营品类**：断路器（塑壳/微型/万能式/漏电/电机保护/直流）
- **代理品牌**：ABB、西门子、施耐德、德力西、正泰、常熟开关、天正、良信、伊顿穆勒、三菱等 10+
- **价格区间**：¥25 ~ ¥44,247
- **交易模式**：~70% 有标价，~30% 必须询价（"请咨询"）

## Architecture Decisions

- Frontend-backend separation, RESTful API
- **Mobile: uni-app**（一套代码 → 小程序 + H5）
- PC: separate web frontend (Vue 3 / React)
- Admin: independent SPA (Ant Design / Element Plus)
- API paths: `/api/product/*`, `/api/inquiry/*`, `/api/quotation/*`, `/api/order/*`, `/api/customer/*`, `/api/search/*`, `/api/bid/*`, `/api/contract/*`, `/api/admin/*`, `/api/integration/*`
- Modules: 商品(增强), 询报价(增强), 订单, 客户, 搜索(新增), 招投标(新增), 合同(新增), ERP集成(新增), 审批流(新增), 经营分析, 业务员助手(新增)
- MySQL 8.0 + Redis + Elasticsearch（型号搜索核心）
- Object storage for images/Excel/attachments
- Async processing for bulk operations
- 集成中间层对接 ERP/WMS/财务/招投标平台

## Phased Delivery

| Phase | Scope | 说明 |
|-------|-------|------|
| 1 (MVP) | 核心交易闭环 | 一口价+询报价 + 商品管理(增强) + 搜索 + 客户管理 + 订单 + 支付结算 + 管理后台 |
| 2 | 业务增强 | 招投标对接 + ERP/仓储/财务集成 + 合同管理 + 发票管理 |
| 3 | 效率提升 | 业务员助手 + 经营分析 + 审批流(可选) + 开放API + 全品类扩展 |

## Tech Stack (Planned)

- Mobile: **uni-app** (→ 小程序 + H5)
- PC/Admin: Vue 3 + TypeScript
- Backend: Spring Boot / NestJS
- DB: MySQL 8.0 + Redis
- Search: **Elasticsearch**（型号搜索核心）
- Queue: RabbitMQ / Kafka
- Storage: OSS / S3 / MinIO

## Auto Git Commit

`.claude/settings.local.json` 配置了 PostToolUse hook，每次 Edit/Write 后自动 `git add -A && git commit`。

## Language

PRD documents, commit messages, code comments: Chinese. Variable names and API endpoints: English.
