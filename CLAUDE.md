# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

全渠道 B2B2C 商城系统 (Multi-Platform Commerce System). A full-stack e-commerce platform serving both retail (C2C/B2C) and wholesale (B2B) channels across WeChat Mini-Program, H5 Mobile, and PC web.

## Core Business Concepts

- **零批隔离 (Retail-Wholesale Isolation)**: Retail and wholesale are fully isolated — separate product visibility, pricing, and purchase flows. Controlled via `sale_type` field (retail/wholesale/both) on products.
- **阶梯价 (Tiered Pricing)**: Wholesale prices decrease with quantity brackets. Different wholesaler tiers (silver/gold/diamond) get different price tables.
- **询报价 (Inquiry-Quotation)**: Wholesalers submit inquiry forms; merchants respond with quotations. Quotations can be converted to orders.
- **批发采购通道 (Wholesale Purchase Channel)**: Dedicated B2B storefront with tier pricing display, bulk order entry, and Excel purchase list import.
- **Excel批量操作 (Excel Bulk Operations)**: Bulk product creation and price updates via Excel upload/download.

## Key Domain Entities

- SPU (Standard Product Unit) → SKU (Stock Keeping Unit) hierarchy
- Retail Order vs Wholesale Order (different flows, `order_type` field)
- Retail Customer vs Wholesaler (`user_type` field, wholesalers have credential verification)
- Inquiry Sheet → Quotation Sheet → Order (conversion chain)

## PRD Documents

- `PRD-全渠道商城系统.md` — Main PRD (Chinese, Notion-optimized). Start here.
- `PRD-Multi-Platform-Commerce-System.md` — English version of the PRD.
- `用户故事.csv` — 155 user stories with module/role/priority columns.
- `模块总览.csv` — 22 sub-modules with priority and target platform.

## Architecture Decisions (from PRD)

- Frontend-backend separation with RESTful API
- Shared backend API across all client platforms (mini-program / H5 / PC), differentiated by channel identifier
- API path isolation: `/api/retail/*`, `/api/wholesale/*`, `/api/admin/*`
- 12 core backend modules: User, Product, Pricing, Order, Wholesale, Marketing, Payment, Shipping, CMS, Analytics, IO (import/export), Notification
- MySQL 8.0 + Redis; object storage for images/Excel files
- Async processing for bulk operations with progress tracking

## Phased Delivery

1. **MVP**: Retail basics (product, order, payment, basic marketing)
2. **Phase 2**: Wholesale system (wholesaler management, tiered pricing, inquiry/quotation, purchase channel)
3. **Phase 3**: Operations (points mall, customer groups, analytics)
4. **Phase 4**: Efficiency (Excel bulk ops, advanced marketing, shipping optimization)

## Language

All PRD documents, commit messages, and code comments should be in Chinese. Variable names and API endpoints use English.
