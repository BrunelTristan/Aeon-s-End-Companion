<div align="center">

<img src="public/pwa-192x192.png" width="96" alt="" />

# Aeon's End Companion

**Less setup, less bookkeeping, more time defending Gravehold.**

A free companion app for the cooperative deck-building game _Aeon's End_.<br />
It draws your game, then runs the turn order and the nemesis while you play.

[What it does](#from-the-shelf-to-the-last-breach) · [Your boxes](#every-box-from-wave-1-to-wave-9) · [Get the app](#get-the-app) · [What's next](#whats-next)

<img src="docs/images/computer-nemesis-turn.webp" width="900" alt="A four-player game against Rageborne on a computer: turn order, nemesis cards in play, the four mages and the market on one screen" />

</div>

## From the shelf to the last breach

|                                                    1. Pick your boxes                                                    |                                                             2. Draw the game                                                              |                                                                    3. Face the nemesis                                                                     |                                                                  4. Fight back                                                                  |
| :----------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="docs/images/phone-collection.webp" width="170" alt="Phone screen to choose the boxes you own, wave by wave" /> | <img src="docs/images/phone-drawn-game.webp" width="170" alt="Phone screen of a drawn game: nemesis, four mages and nine market cards" /> | <img src="docs/images/phone-nemesis-turn.webp" width="170" alt="Phone screen of the nemesis turn, with one minion highlighted and a new card to reveal" /> | <img src="docs/images/phone-player-turn.webp" width="170" alt="Phone screen of a player's turn, with the life, charges and breaches of Mist" /> |
|                                         Once. The app remembers your collection.                                         |                                            Nemesis, mages and market: random, or your choice.                                             |                                                    The app draws the cards and takes you through them.                                                     |                                                    Life, charges and breaches, one tap away.                                                    |

### Ready to play in a few taps

- **Draw everything, or only what you can't agree on.** Pick your favourite mage and let chance choose the rest.
- **Set the challenge**: 1 to 4 players, nemesis by difficulty, official market setups or a fully random market.
- **Not convinced by a card?** Draw another one, or ban it for good.

### The nemesis plays itself

- **No nemesis deck to build or shuffle.** The app builds it for your player count and draws from it.
- **No forgotten minion.** Cards in play come up one by one, the oldest first, then the new card is revealed.
- **No missed power.** Its tokens go down by themselves, and the app tells you when it triggers.

### The whole table at a glance

- **Whose turn is it?** The turn order deck is drawn and reshuffled for you.
- **Everything that changes is counted**: Gravehold, nemesis, minions, mages, charges, breaches and market piles.
- **Stop whenever you like.** The game is saved at every tap; continue it later on the same device.

You keep the best part in your hands: your cards, your deck and your spells stay on the table.

## Every box, from wave 1 to wave 9

**27 boxes · 67 nemeses · 102 mages · 382 market cards**

Tell the app which boxes you own, from the original _Aeon's End_ to _The Returned_, and it only draws from those.

It is made for the device you have at the table: one-handed on a **phone**, the whole game on one screen on a **tablet** or a **computer**. It speaks **English and French**, with some nemesis cards still in English only. There is no account to create.

## Get the app

There is no public website yet: you run the app at home, on a computer, a NAS or a Raspberry Pi, and everyone opens it in their browser. With [Docker](https://docs.docker.com/get-docker/):

1. Copy the image digest (`sha256:…`) from the [latest release](https://github.com/BrunelTristan/Aeon-s-End-Companion/releases/latest).
2. Start the app:

   ```bash
   docker run -d -p 9000:8080 ghcr.io/bruneltristan/aeon-s-end-companion@sha256:<digest>
   ```

3. Open `http://<address of that computer>:9000` on your phone, choose your boxes, and play.

To install it on your home screen and use it offline, serve it over HTTPS. See the [self-hosting guide](docs/SELF_HOSTING.md) for that, Docker Compose, upgrades and image verification.

## What's next

The app is young and keeps growing. For now, some mechanics specific to a nemesis or a mage (corruptions, husks with their own life, prophecies…) still need the pieces from your box. Next in line: those mechanics, an end-of-game screen, undo and more French cards.

See the [backlog](TODO.md) for the plans and the [support of each box](docs/EXPANSION_SUPPORT.md) for the details.

**An idea, a bug, a wrong card?** [Open an issue](https://github.com/BrunelTristan/Aeon-s-End-Companion/issues): suggestions are welcome.

## For developers

React and TypeScript, in clean architecture. With Node.js 26, `npm install` then `npm run dev` starts it.

- [Development guide](docs/DEVELOPMENT.md): stack, scripts, releases
- [Architecture](docs/ARCHITECTURE.md): layers and folders

## Credits and licence

_Aeon's End_ is designed by Kevin Riley and published by Indie Boards & Cards. This is an unofficial fan project, not affiliated with the publishers.

The code is under the [MIT licence](LICENSE). The game's artwork and texts are **not** covered by it and belong to their rights holders (Action Phase Games, Indie Boards & Cards). The app icon combines an opened breach token and the aether symbol, both taken from the [Aeon's End wiki](https://aeonsend.wiki.gg); card texts show the same aether symbol, redrawn as a vector icon.
