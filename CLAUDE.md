# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

全渠道 B2B2C 商城系统. Full-stack e-commerce platform for retail + wholesale across WeChat Mini-Program, H5 Mobile, and PC web. Mobile uses **uni-app** (one codebase compiles to both mini-program and H5).

## Current Status (2026-06-09)

项目处于**需求规划阶段**，尚未开始编码。已完成：

- PRD 文档（中文 + 英文）
- 155 条用户故事（CSV）
- 功能需求确认清单（供客户签字）
- 功能报价清单（Markdown + Excel，按 1000 元/人/天）
- 自动 git commit hook 已配置

**总报价**：¥568,000 / 4,544 小时 / 568 人天

## Repository Files

| 文件 | 说明 |
|------|------|
| `PRD-全渠道商城系统.md` | 主 PRD，Notion 优化版，从这里开始 |
| `PRD-Multi-Platform-Commerce-System.md` | 英文版 PRD |
| `功能需求确认清单.md` | 客户签字确认用，15 个模块逐项确认 |
| `功能报价清单.md` | 报价明细（Markdown） |
| `功能报价清单.xlsx` | 报价明细（Excel，7 个 Sheet） |
| `用户故事.csv` | 155 条用户故事，可导入 Notion |
| `模块总览.csv` | 22 个子模块总览 |
| `CLAUDE.md` | 本文件，项目上下文 |
| `.claude/settings.local.json` | PostToolUse hook：Edit/Write 后自动 git commit |

## Core Business Concepts

- **零批隔离**: Retail and wholesale fully isolated — visibility, pricing, purchase flows. `sale_type` field (retail/wholesale/both).
- **阶梯价**: Wholesale prices decrease with quantity brackets. Wholesaler tiers (silver/gold/diamond) get different price tables.
- **询报价**: Wholesaler submits inquiry → merchant replies quotation → quotation converts to order.
- **批发采购通道**: Dedicated B2B storefront with tier pricing, bulk order entry, Excel purchase list import.
- **Excel 批量操作**: Bulk product creation and price updates via Excel upload/download.

## Key Domain Entities

- SPU → SKU hierarchy
- Retail Order vs Wholesale Order (`order_type`)
- Retail Customer vs Wholesaler (`user_type`, wholesalers need credential verification)
- Inquiry Sheet → Quotation Sheet → Order (conversion chain)

## Architecture Decisions

- Frontend-backend separation, RESTful API
- **Mobile: uni-app** (one codebase → mini-program + H5, only count one set of dev effort)
- PC: separate web frontend (Vue 3 / React)
- Admin: independent SPA (Ant Design / Element Plus)
- API path isolation: `/api/retail/*`, `/api/wholesale/*`, `/api/admin/*`
- 12 backend modules: User, Product, Pricing, Order, Wholesale, Marketing, Payment, Shipping, CMS, Analytics, IO, Notification
- MySQL 8.0 + Redis; object storage for images/Excel
- Async processing for bulk operations

## Phased Delivery

| Phase | Scope | Hours | Quote |
|-------|-------|-------|-------|
| 1 (MVP) | Retail: uni-app mobile + PC + 零批隔离 + 商品管理 | 1,312h | ¥164,000 |
| 2 | Wholesale: 批发商 + 阶梯价 + 采购通道 + 询报价 | 748h | ¥93,500 |
| 3 | Operations: 店铺 + 客户 + 客群维护 | 520h | ¥65,000 |
| 4 | Tools: 订单 + 配送 + 资产 + 营销 + 分析 + 积分 | 1,404h | ¥175,500 |
| **Total** | + 项目管理/UI/架构/部署 | 4,544h | **¥568,000** |

## Tech Stack (Planned)

- Mobile: **uni-app** (compiles to mini-program + H5)
- PC/Admin: Vue 3 + TypeScript
- Backend: Spring Boot / NestJS
- DB: MySQL 8.0 + Redis
- Search: Elasticsearch
- Queue: RabbitMQ / Kafka
- Storage: OSS / S3

## Auto Git Commit

`.claude/settings.local.json` 配置了 PostToolUse hook，每次 Edit/Write 后自动 `git add -A && git commit`。

换设备后需重新打开 `/hooks` 或重启会话以加载 hook 配置。

## Language

PRD documents, commit messages, code comments: Chinese. Variable names and API endpoints: English.
