# Expansion support

What the app supports for the cards of each box. Update it by hand when a box moves forward.

- ✅ holds for **every** card of that kind in the box
- ❌ does not, or not for all of them (the number of cards done is given when some are)
- – the catalogue has no such card or mage for this box

**Mage cards** are the unique cards of each mage: those they start with and their side cards (swap zone, facet deck, …), not the ability printed on the mage board. **Nemesis cards** are the basic cards, the own cards of each nemesis and their side cards.

## Mechanics

- **Manual**: the app has the controls the players need to apply every effect by hand, on a phone too. The tokens and side decks of a mage or nemesis (husks, Fury, strikes, corruptions, …) must be in the app: using the physical ones does not count
- **Automatic**: the app applies every effect by itself

| Wave | Box                    | Mage: manual | Mage: automatic | Nemesis: manual | Nemesis: automatic |
| ---- | ---------------------- | ------------ | --------------- | --------------- | ------------------ |
| 1    | Aeon's End             | ❌           | ❌              | ❌              | ❌                 |
| 1    | The Depths             | ❌           | ❌              | ❌              | ❌                 |
| 1    | The Nameless           | ❌           | ❌              | ❌              | ❌                 |
| 2    | War Eternal            | ❌           | ❌              | ❌              | ❌                 |
| 2    | The Void               | ❌           | ❌              | ❌              | ❌                 |
| 2    | The Outer Dark         | ❌           | ❌              | ❌              | ❌                 |
| 3    | Legacy                 | –            | –               | ❌              | ❌                 |
| 3    | Buried Secrets         | –            | –               | ❌              | ❌                 |
| 4    | The New Age            | ❌           | ❌              | ❌              | ❌                 |
| 4    | The Ancients           | ❌           | ❌              | ❌              | ❌                 |
| 4    | Shattered Dreams       | ❌           | ❌              | ❌              | ❌                 |
| 4    | Into the Wild          | ❌           | ❌              | ❌              | ❌                 |
| 5    | Outcasts               | ❌           | ❌              | ❌              | ❌                 |
| 5    | Return to Gravehold    | ❌           | ❌              | ❌              | ❌                 |
| 5    | Southern Village       | ❌           | ❌              | ❌              | ❌                 |
| 6    | Legacy of Gravehold    | ❌           | ❌              | ❌              | ❌                 |
| 6    | The Ruins              | –            | –               | –               | –                  |
| 7    | Past and Future        | ❌           | ❌              | ❌              | ❌                 |
| 7    | Origins                | ❌           | ❌              | ❌              | ❌                 |
| 7    | Evolution              | ❌           | ❌              | ❌              | ❌                 |
| 8    | The Descent            | ❌           | ❌              | ❌              | ❌                 |
| 8    | The Caverns            | ❌           | ❌              | ❌              | ❌                 |
| 8    | The Abyss              | ❌           | ❌              | ❌              | ❌                 |
| 8    | Tales of Old Gravehold | ❌           | ❌              | –               | –                  |
| 9    | Beyond the Breach      | ❌           | ❌              | ❌              | ❌                 |
| 9    | The Surface            | ❌           | ❌              | ❌              | ❌                 |
| 9    | The Returned           | ❌           | ❌              | ❌              | ❌                 |

## Translation

Every card of that kind is in the catalogue with a text in that language. English is the reference, so it has no column. For a new language, add its two columns on the right.

| Wave | Box                    | French Mage | French Nemesis |
| ---- | ---------------------- | ----------- | -------------- |
| 1    | Aeon's End             | ✅          | ✅             |
| 1    | The Depths             | ✅          | ❌             |
| 1    | The Nameless           | ✅          | ✅             |
| 2    | War Eternal            | ❌          | ✅             |
| 2    | The Void               | ❌          | ✅             |
| 2    | The Outer Dark         | ❌          | ❌ (3/21)      |
| 3    | Legacy                 | –           | ❌             |
| 3    | Buried Secrets         | –           | ❌             |
| 4    | The New Age            | ❌          | ❌             |
| 4    | The Ancients           | ❌          | ❌             |
| 4    | Shattered Dreams       | ❌          | ❌             |
| 4    | Into the Wild          | ❌          | ✅             |
| 5    | Outcasts               | ❌          | ❌             |
| 5    | Return to Gravehold    | ❌          | ❌             |
| 5    | Southern Village       | ❌          | ❌             |
| 6    | Legacy of Gravehold    | ❌          | ❌             |
| 6    | The Ruins              | –           | –              |
| 7    | Past and Future        | ❌          | ❌             |
| 7    | Origins                | ❌          | ❌             |
| 7    | Evolution              | ❌          | ❌             |
| 8    | The Descent            | ❌          | ❌             |
| 8    | The Caverns            | ❌          | ❌             |
| 8    | The Abyss              | ❌          | ❌             |
| 8    | Tales of Old Gravehold | ❌          | –              |
| 9    | Beyond the Breach      | ❌          | ❌             |
| 9    | The Surface            | ❌          | ❌             |
| 9    | The Returned           | ❌          | ❌             |

## What is missing

- **Mage cards**: the catalogue has them all in English, but the app does not show or use them yet.
- **Breaches**: every mage starts with the breaches of their board, special costs included. Three things are not in the app yet: what an opened breach adds to a spell (+1 damage, a charge, …), the breaches a mage gains during the game (Dezmodia's Sigil breaches, Rhys's Artificial breaches), and the breach of Kiri's Phoenix.
- **Nemesis cards, manual**:
  - The app counts the tokens a nemesis collects (generic ones, Fury, husks, rubble), but not those of Deathmind and The Terror in Brass, which have places of their own. Rageborne's strike deck is in the app, but not the other side decks yet. For the Aeon's End box, it lacks the husks with 2 life (Foul Multitudes) and Crooked Mask's corruption deck. The players use the physical ones.
  - Twice-Dead Prophet's prophecies, which take the bottom card of the nemesis deck, cannot be applied yet. The app or the players can do everything else that cards do to that deck and its discard pile.
  - The turn order cards that some nemeses add or replace (Assault, Maelstrom, Blitz, …) are not in the app yet; the Aeon's End box has none. The players can reorder the turn order deck, and discard or put back its cards.
- **Nemesis cards, automatic**: the app draws the cards and counts down power tokens, but the players apply the effects.
