# ft_transcendence Modules

## Table of contents

Major modules:
- [Real-time features](#real-time-features)
- [User interactions](#user-interactions)
- [User management and authentication](#user-management-and-authentication)
- [Web-based game](#web-based-game)
- [Remote players](#remote-players)

Minor modules:
- [Frontend framework](#frontend-framework)
- [Backend framework](#backend-framework)
- [Support for additional browsers](#support-for-additional-browsers)
- [Complete Notification System](#complete-notification-system)
- [Game stats and history](#game-stats-and-history)
- [Remote authentication](#remote-authentication)
- [Two-Factor authentication](#two-factor-authentication)
- [Game customization options](#game-customization-options)
- [Badges, achievements and progression system](#badges-achievements-and-progression-system)

Module points total: 19

## Frontend framework

Author: authomas

The website uses React.js and Tailwind CSS for its User Interface.

The website runs as a Single-Page Application, with a client-side router and sending API requests to the backend.

## Backend framework

Authors: jlegoube, rdesprez

The website uses axum + sqlx for a backend written in Rust.

The backend handles connections with the database and a redis cache, and handles every request and response in JSON.

## Real-time features

Author: jlegoube, rdesprez

A WebSocket route is exposed by the backend for the game to use.

Multiplayer features of the game and its chat system run through this WebSocket.

## User interactions

Authors: jlegoube, authomas

Users can send messages during a game and send friend requests to other users.

## Support for additional browsers

Authors: authomas

The website runs on Chrome, Chromium-based browsers and Firefox without any issues.

## Complete Notification System

Authors: jlegoube, authomas

for all creation, update, and deletion actions.

## User management and authentication

Authors: jlegoube, authomas

Users can update their profile, change their username and password, link and unlink a 42 profile and enable or disable 2FA.

## Game stats and history

TODO: game stats and history

## Remote authentication

Authors: rdesprez, authomas

Users can log in using their 42 intra account using OAuth 2.0.

## Two-Factor authentication

Authors: rdesprez, authomas

Users can set up an additional layer of security in the form of Time-Based One Time Password authentication.

## Web-based game

Authors: rrobin, gchauvet

Users can play a game on their web browser. The game is created with Godot and is compiled to WASM.

## Remote players

Authors: jlegoube, rdesprez, rrobin, gchauvet

Players can play online in 1v1 matches. Online functionality is implemented using an exposed WebSocket route on the backend.

## Game customization options

Authors: rrobin, gchauvet

TODO: game customization options

## Badges, achievements and progression system

Authors: rrobin, jlegoube, gchauvet, authomas

Players will gain experience points when playing. They can unlock evolving badges and achievements that will be displayed on their profile.
