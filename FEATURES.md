# List of features

## Authentication

Authors: rdesprez, jlegoube, authomas

Players can authenticate using their email address and password. Users are remembered with the use of a session cookie.

## 42 Authentication

Authors: rdesprez, authomas

Users can create an account and login using their 42 profile.

## Two-Factor Authentication

Authors: rdesprez, authomas

Users can set up additionnal protection in the form of a Time-based One Time Password. They can set up 2FA with an authenticator app, and will be asked for a code on every subsequent login.

## Responsiveness

Author: authomas

The website layout adapts to screen sizes.

## Single-Page Application

Authors: rdesprez, jlegoube, authomas

The backend and frontend are loosely-coupled. The backend serves API routes and the frontend queries the backend on every action.

## Game

Authors: rrobin, gchauvet

Users can play a game on the website. The game is made with Godot.

## Multiplayer

Authors: gchauvet, jlegoube

The game can be played online in 1v1 rounds. Online connectivity is handled with the use of a WebSocket.

## Gravatar implementation

Author: rdesprez

Users can use their gravatar profile picture, granted they provided a correct email address and a gravatar account was created with their associated email address. For security purposes, Gravatar avatars are downloaded, cached and served directly from the backend.

## Friends, profiles and history

Authors: jlegoube, authomas

Users can add friends and invite friends to play matches. Users can see their friends profiles and view match history.

## Simple matchmaking

Authors: jlegoube, authomas

In quick run mode, users waiting in a lobby are matched together.

## Complete user management system

Authors: jlegoube, authomas

Users can:
- Update their username
- Update their password
- Link/unlink their 42 intra account
- Enable/disable Gravatar
- Enable/disable 2FA
- Delete their account

## Notifications

Author: authomas

Every action will display a toast notification on the website.
