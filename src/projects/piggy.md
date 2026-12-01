---
title: Piggy.ai
summary: An AI budgeting app that reads your bank statement PDFs and turns them into a spending dashboard you can ask questions about.
event: DiamondHacks
date: 2026-05-01
role: Backend Developer
team: 4 People
tech:
  - React
  - TypeScript
  - Node.js
  - Express
  - MongoDB
  - Gemini API
  - JWT
  - Google OAuth
repo: katiemoc/piggy.ai
links:
  - { label: Live Site, url: https://piggy-ai.tech/ }
  - { label: Code, url: https://github.com/katiemoc/piggy.ai }
  - { label: Devpost, url: https://devpost.com/software/piggy-ai }
video: { src: "https://www.youtube.com/embed/8bYfnF-SW1s", title: Piggy.ai demo video }
award: 3rd Place Overall at DiamondHacks 2026
---

## Overview

Piggy.ai helps you understand where your money goes. You upload your bank statements as PDFs, and Gemini pulls out the transactions. Piggy then shows your spending and balance in charts and a transaction list, and a chat assistant answers questions about your habits.

## What I did

- Built the **authentication** system with **JWT** sessions and **Google OAuth** sign-in on the Express backend
- Wrote the **PDF parsing scripts** that prepare bank statements for **Gemini** and turn its output into structured transaction data
