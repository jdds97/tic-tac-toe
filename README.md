# Tic-tac-toe

You play against the machine, and the games and the statistics are saved in MongoDB. Next.js and TypeScript. It was a technical challenge from May 2025, and I reorganised the code in July. The game is in Spanish.

## Can you beat it?

Yes, but only in 12 ways. The machine wins if it can, blocks you if you're about to win, and if not, it takes the centre, then a corner. It doesn't look further, so it doesn't see a double threat coming.

I know there are 12 because a test plays every possible game. One of them is top left, bottom right, bottom left, bottom middle.

## What I found when I came back

In July I moved the rules to `src/domain/rules/GameRules.ts`, but the tests kept checking the old copy, which the game didn't use any more. They were green and proved nothing. In December 2026 I deleted the copy and pointed the tests at the real rules.

## Where to look

| Folder | What it does |
| --- | --- |
| `src/domain` | The board and the rules, without Next.js or MongoDB |
| `src/application` | A turn: check whose move it is, play, save, count |
| `src/infrastructure` | MongoDB |
| `src/lib/actions.ts` | Server actions. They check everything the browser sends |

## Run it

You need Docker.

```bash
./start.sh
```

In another terminal:

```bash
docker compose exec -u node app npm run dev
```

Then open <http://localhost:3000>. On Windows, use `./start.ps1`.

Without Docker, you need MongoDB:

```bash
npm install
echo "MONGODB_URI=mongodb://localhost:27017/tic-tac-toe" > .env.local
npm run dev
```

## Tests

```bash
npm test
```
