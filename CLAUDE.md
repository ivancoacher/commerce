# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**B2C 商城系统** — 面向 C 端消费者的全渠道商城，同时服务两类客户：

- **零售消费者**：个人用户，标准购物流程（浏览→下单→支付→收货）
- **批发商**：企业/批量采购客户，享有专属批发价、阶梯价、询报价等增值服务，通过自助门户管理采购流程

> 核心定位：这是一个 B2C 商城，不是 B2B2C 多商家平台。平台直接面向消费者卖货，其中批发商是特殊类型的消费者。

Mobile uses **uni-app** (one codebase compiles to both mini-program and H5).

## Two Customer Types

| | 零售消费者 | 批发商 |
|---|----------|--------|
| 身份 | 普通个人用户 | 企业/批量采购客户（需资质审核） |
| 价格 | 零售价 | 批发价 + 阶梯价（买越多越便宜） |
| 下单 | 直接下单 | 批量下单 / Excel导入采购清单 |
| 询报价 | 不涉及 | 可提交询价单（含附件），商家报价后转订单，最多3轮还价协商 |
| 付款 | 微信/支付宝 | 额外支持对公转账、信用额度 |
| 入口 | 零售商城 | 批发采购通道 + 批发商自助门户 |
| 管理 | 无 | 自助门户：询价单、报价单、订单、账户 |

## Current Status (2026-06-10)

项目处于**需求规划阶段**，尚未开始编码。已完成：

- PRD 文档（中文）
- 用户故事（CSV，可导入 Notion）
- 功能需求确认清单（供客户签字，含批发商门户和询报价增强）
- 功能报价清单（Markdown + Excel，按 1000 元/人/天）
- 简易需求清单（Markdown + PDF，合作前版）
- 自动 git commit hook

**总报价**：¥562,000 / 4,496 小时 / 562 人天（不含积分商城）

## Repository Files

| 文件 | 说明 |
|------|------|
| `PRD-全渠道商城系统.md` | 主 PRD（Notion 优化版） |
| `功能需求确认清单.md` | 详细功能清单，客户签字确认用 |
| `简易需求清单.md` | 合作前期功能概览（简易版） |
| `简易需求清单.pdf` | 合作前期功能概览（PDF） |
| `功能报价清单.md` | 报价明细（Markdown） |
| `功能报价清单.xlsx` | 报价明细（Excel，7 Sheet） |
| `用户故事.csv` | 用户故事，可导入 Notion |
| `模块总览.csv` | 子模块总览 |

## Core Business Concepts

- **零批隔离**: 零售和批发在前端展示、价格体系、购买流程上完全隔离。商品通过 `sale_type`（retail/wholesale/both）控制可见性。
- **阶梯价**: 批发专属，采购数量越多单价越低。不同批发商等级（银牌/金牌/钻石）对应不同价格表。
- **询报价**: 批发商专属功能 — 批发商提交询价单（含附件） → 商家回复报价单（含有效期，默认7天） → 最多3轮还价协商 → 接受后生成订单（价格锁定）。零售消费者不涉及此流程。
- **批发商自助门户**: 不需要独立后台系统。批发商登录后进入专属门户页面，管理询价单、报价单、采购订单、账户信息（信用额度/对公转账/企业资质）。
- **批发采购通道**: 批发商专属购物界面，展示阶梯价、支持批量下单和 Excel 采购清单导入。
- **Excel 批量操作**: 后台管理工具，支持批量上品和批量改价。

## Key Domain Entities

- SPU → SKU hierarchy
- Retail Order vs Wholesale Order (`order_type`)
- Customer: `user_type` = retail（普通消费者） / wholesaler（批发商，需资质审核）
- Inquiry Sheet (inquiry_sheet) → Quotation Sheet (quotation_sheet) → Order（批发专属转化链）
- Negotiation History: 最多3轮还价，嵌套在报价单内
- Wholesaler Tier: silver / gold / diamond
- Quotation validity: 默认7天，可自定义（3/7/15/30天）

## Architecture Decisions

- Frontend-backend separation, RESTful API
- **Mobile: uni-app**（一套代码 → 小程序 + H5）
- PC: separate web frontend (Vue 3 / React)
- Admin: independent SPA (Ant Design / Element Plus)
- API path isolation: `/api/retail/*`, `/api/wholesale/*`, `/api/admin/*`
- 12 backend modules: User, Product, Pricing, Order, Wholesale, Marketing, Payment, Shipping, CMS, Analytics, IO, Notification
- MySQL 8.0 + Redis; object storage for images/Excel
- Async processing for bulk operations
- 批发商门户复用前台用户体系，通过 `user_type` = wholesaler 控制可见页面

## Phased Delivery

| Phase | Scope | Hours | Quote |
|-------|-------|-------|-------|
| 1 (MVP) | 零售基础：uni-app移动端 + PC + 零批隔离 + 商品管理 | 1,312h | ¥164,000 |
| 2 | 批发体系：批发商管理 + 阶梯价 + 采购通道 + 询报价（增强） + 批发商门户 | 884h | ¥110,500 |
| 3 | 运营增强：店铺 + 客户 + 客群维护 | 520h | ¥65,000 |
| 4 | 效率工具：订单 + 配送 + 资产 + 营销 + 分析 | 1,220h | ¥152,500 |
| **Total** | + 项目管理/UI/架构/部署 | 4,496h | **¥562,000** |

## Tech Stack (Planned)

- Mobile: **uni-app** (→ 小程序 + H5)
- PC/Admin: Vue 3 + TypeScript
- Backend: Spring Boot / NestJS
- DB: MySQL 8.0 + Redis
- Search: Elasticsearch
- Queue: RabbitMQ / Kafka
- Storage: OSS / S3

## Auto Git Commit

`.claude/settings.local.json` 配置了 PostToolUse hook，每次 Edit/Write 后自动 `git add -A && git commit`。

## Language

PRD documents, commit messages, code comments: Chinese. Variable names and API endpoints: English.
