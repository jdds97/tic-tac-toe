# Tic-tac-toe

You play against the machine, and the games and the ranking are saved in MongoDB. Next.js and TypeScript. The game is in Spanish.

![The board after a win, next to the ranking](docs/game.webp)

## Can you beat it?

Yes, but only in 12 ways. The machine wins if it can, blocks you if you're about to win, and if not, it takes the centre, then a corner. It doesn't look further, so it doesn't see a double threat coming.

I know there are 12 because a test plays every possible game. One of them is top left, bottom right, bottom left, bottom middle.

## Run it

You need Docker.

```bash
docker compose up --build
```

Then open <http://localhost:3000>.

To work on the code, start only the database and run the web on your machine:

```bash
docker compose up -d mongodb
npm install
echo "MONGODB_URI=mongodb://localhost:27017/tic-tac-toe" > .env.local
npm run dev
```

## How it's built

The rules don't know that Next.js or MongoDB exist. Every arrow points to the domain.

```mermaid
flowchart LR
  page["Page and useGame hook"] --> actions["Server actions"]
  actions --> service["GameService"]
  service --> domain["GameEntity and GameRules"]
  service --> ports["Ports"]
  mongo["MongoDB repositories"] -. implement .-> ports
```

| Folder | What it does |
| --- | --- |
| `src/domain` | The game and its rules. `GameEntity.play()` checks the turn and the cell, and decides who won |
| `src/application` | A turn: find the game, play, save, count. It asks for what it needs in `ports.ts` |
| `src/infrastructure/mongo` | The repositories. The ranking adds up inside the database, so two games that end together both count |
| `src/lib/actions.ts` | What the browser can call. It checks everything that comes in |

## Mistakes I fixed later

- **Tests that proved nothing.** I moved the rules to the domain, but the tests kept checking an old copy that the game didn't use. They were green all the time. Now there is only one copy.
- **One failed connection broke the server.** The code kept the failed connection and used it for ever. Now the next call tries again.
- **A domain that depended on MongoDB.** The rules took their types from a file that imported Mongoose. Now they have their own.

## Tests

```bash
npm test
npm run lint
```

They play complete games through `GameService` with the data in memory. There are no automatic tests with a real MongoDB or in the browser.
