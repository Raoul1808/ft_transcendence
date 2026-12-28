*This project has been created as part of the 42 curriculum by rrobin, jlegoube, authomas, gchauvet and rdesprez.*

# Wizarena - ft_transcendence

## Description

A website in single page application featuring an arena game. The game is playable with friends via an invite system or with random people via a matchmaking system. In order to be able to play the game, creating an account is mandatory. You can also customise your profile with banner and avatar options (or gravatar) and see your friends' profiles.

## Instructions

Clone this repository.

Create a `postgres_pass.txt` file with a password to be used for the database. This password must be at least 8 characters-long.

An SSL certificate is required to play the game in your web browser. You can either bring your own (place it in `secrets/ssl_cert.pem` and `secrets/ssl_key.pem`) or create a self-signed one. To do so:
1. Run `export DOMAIN_NAME=<ip address of this machine>`
2. Run `./gen_ssl.sh`

Copy the file `.env.template` to a new file named `.env`.

A 42 intra API application is required for 42 logins. Create an API application, set `https://<ip address of this machine>:8080/Callback` as the callback URL, then set these variables in your `.env` file:
- `FT_CLIENT_ID`: intra app client ID
- `FT_CLIENT_SECRET`: intra app client secret
- `FT_REDIRECT_URL`: intra app redirect URL

Finally, run `make all` to build the game and run all services.

### Makefile rules

- `all`: build the game and run all services
- `up`: build and run all services
- `game`: build the game
- `down`: stops all services
- `vdown`: stops all services and deletes attached volumes
- `logs`: view all services logs in real-time

## Resources

See [RESOURCES.md](RESOURCES.md)

## Team Information

rrobin: Product Owner, Game Developer.

authomas: Communication Manager, Frontend Developer.

rdesprez: Tech Lead, Backend Developer, in charge of deployment.

jlegoube: Backend Developer.

gchauvet: Game Developer.

## Project Management

Project management was done through a dedicated development Discord server, team meetings, GitHub Issues and a GitHub Project towards the middle and the end of the project for better organization.

## Technical Stack

Frontend stack:
- React.js: a popular choice for building reactive websites and Single-Page Applications
- Tailwind CSS: a CSS framework packed with classes for styling web pages without the need to write CSS by hand

Backend stack:
- axum: Rust framework for building fast and robust HTTP servers
- sqlx: Rust SQL library for communicating with databases

The game was made using Godot and a plugin to bridge the game and the frontend.

The website uses PostgreSQL as a backing database. It was chosen for its speed and widespread usage.

## Database Schema

![Database schema](img/db-diagram.png)

## Features list

See [FEATURES.md](FEATURES.md)

## Modules

See [MODULES.md](MODULES.md)

## Individual Contributions

rrobin:
- Game shaders
- Game levels
- Most of the game's graphics work

gchauvet:
- Networking
- Player movement
- Weapon system
- Website graphics
- Some of the game graphics

authomas:
- Single-handedly built the website front

jlegoube:
- Developed the backend
- Handled websocket networking and forwarding with a room system

rdesprez:
- Provided starter projects and git repository
- Connected backend to the database
- Wrote docker images for frontend and backend services
- Worked on automated deployment and game export
- Developped 2FA functionality
- Added 42 intra authentication

## AI usage

AI was used sparingly for frontend debugging, frontend code assistance and documentation lookup.
