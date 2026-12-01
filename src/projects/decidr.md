---
title: Decidr
summary: A mobile app that ends the "where do you want to eat?" debate by picking a great nearby restaurant for your group.
event: ACM Projects
date: 2025-12-01
role: Full Stack Developer
team: 5 People
tech:
  - React Native
  - Expo
  - TypeScript
  - Node.js
  - REST API
repo: jadenseangmany/decidr
links:
  - { label: Code, url: https://github.com/jadenseangmany/decidr }
images:
  - { src: /media/decidr-home-page.png, alt: Decidr login screen }
  - { src: /media/decidr-map.png, alt: Decidr screen showing map with user location }
  - { src: /media/decidr-profile.png, alt: Decidr profile screen with recently visited restaurants }
  - { src: /media/decidr-rec-generator.png, alt: Decidr recommendation screen with user preferences }
---

## Overview

Decidr uses your current location to find nearby restaurants and recommends one. Instead of trusting star ratings alone, it uses a rating-count weighted score. A 4.8-star spot with 3 reviews shouldn't automatically beat a 4.5-star spot with 2,000. It then picks randomly from the top results so you get variety, and you can reroll if the first pick doesn't sound good.

## What I did

- Built the **profile screen** and the **restaurant history screen** in React Native
- Implemented the **visited restaurants** feature end to end, from the app's POST request to the backend endpoints that store and return it
- Wrote REST endpoints so each user's history loads on their profile
