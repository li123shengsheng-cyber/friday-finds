# friday-finds

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/li123shengsheng-cyber/friday-finds/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/li123shengsheng-cyber/friday-finds/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayFinds is a Black Friday and Cyber Monday deal finder: real deals found and price-checked on the evening of 28 November 2026, each with its store, a link to the product at that store, the sale price, the usual price, the discount and the time its price was checked. Search and filter by category, store and discount; sort by biggest discount, lowest price or biggest saving; open any deal to see its check source and the same product at other stores. Every deal carries an honest verdict — deep cut, strong deal, solid deal or modest sale — computed from the discount alone, never an invented "all-time low".

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. The site is plain static files under `app/` with no build step and no network request at run time; the deals live in `app/deals.js`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=nct8f6hz&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
