# Buns N Roses — Cafe Table Service & Billing App

A cross-platform **React + Vite (JavaScript)** Progressive Web App styled in an iOS 26 **Liquid Glass** theme for **iPhone (iOS), Android, Tablet, and Windows Desktop**, synced in real time with **Firebase Firestore**.

## Features

- **Two-Floor Interactive Map**:
  - **Main Floor**: Matches the cafe layout (14 tables, `Plants`, `Waiting` benches, `Hand wash / Restroom`, `Service counter`, `Cashier`, `Store room`, `Round stairs to cafe`, `Sakyaa Textiles`).
  - **Upstairs Cafe & AC Room**: Connected via `Round stairs` (`Cafe Bar`, `Cafe 1–4`, enclosed `AC ROOM` with `AC 1` & `AC 2`, `Coffee machine and area`, `Cafe store room`).
- **Flexible Table Number Lifecycle (`1–15, 20`)**:
  - Tables start unallocated (`+ No.`).
  - Assign a table number, add menu items, lock as `Cooking` → `Ready to Serve` (animated beacon route from counter) → `Served` → **Bill Paid** (`UPI` / `Cash` / `Card`) → **Wiping & Cleaning** (releases table number) → **Cleaned** (re-opens table & auto-splits merged tables).
- **Swiggy & District Reservations**: Lock tables as `Reserved` with platform badge, guest name, and time slot, then seat on arrival.
- **Short-Distance Table Merging & Guest-Synced Extra Chairs**: Merge nearby tables for `6–15` guests; extra chairs auto-sync on empty sides (1 per empty side) based on guest count.
- **Menu & GST Bill Calculator**: Full Buns N Roses menu across 9 categories with Veg filter, GST (`0%`, `5%`, `12%`, `18%`), discount, and receipt copy.
- **Sales Dashboard**: Separate `Dashboard` tab tracking Total Tables Ordered, Amount Received (`₹`), payment mode breakdown, top items, and paid bills.
- **Automatic Indian Seasons & Festivals Themes**: Dynamic Liquid Glass palettes that switch automatically by IST (`Asia/Kolkata`) date, with manual preview in Settings.
- **Hold & Drag Liquid Glass Tab Bar** + **Auto-Landscape on Mobile**.

## Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` with your Firebase Web App credentials (or paste your Firebase config JSON directly in the in-app **Settings** tab).
