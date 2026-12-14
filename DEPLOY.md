# Bean Wars: deploy guide

The game is a static Vite site built and published to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main`. Scores live in a Google
Sheet behind a Google Apps Script web app (`google-apps-script/Code.gs`).

## 1. Leaderboard backend (Google Apps Script)

1. Open the leaderboard Google Sheet and choose *Extensions > Apps Script*.
2. Replace `Code.gs` with `google-apps-script/Code.gs` from this repo and save.
3. Run `testSetup` once and approve the permissions prompt. It checks the sheet
   and adds a **Hidden** column used for moderation.
4. *Deploy > New deployment > Web app*, *Execute as: Me*, *Who has access:
   Anyone*. Copy the `/exec` URL.
   - For later code changes use *Deploy > Manage deployments > edit > New
     version* so the URL stays the same.

No script properties are required. Optional: `RECIPIENT_EMAILS` (comma
separated) for the weekly email, scheduled by running `createWeeklyEmailTrigger`
once.

## 2. GitHub settings

*Settings > Secrets and variables > Actions > Variables*:

| Variable | Value |
|---|---|
| `VITE_GOOGLE_SCRIPT_URL` | The `/exec` URL from step 1 |
| `VITE_BLACKBIRD_CAFE_URL` | Optional, Blackbird Cafe link |

The old `VITE_BEANWARS_API_KEY` secret is no longer used. It shipped inside the
public game code, so it never protected anything; run tickets replace it.

## 3. Ship

Push or merge to `main`. The *Deploy to GitHub Pages* action builds and
publishes. Rerun it from the *Actions* tab after changing a variable.

## 4. Test

- `<exec URL>?action=getScores&limit=5` in a browser returns
  `{"success":true,"scores":[...]}`.
- Play a round: a row appears in the sheet and the game-over screen says
  "Score recorded to leaderboard!".
- Failures show in *Executions* in the Apps Script sidebar.

## Anti-spam and moderation

- Each run gets a one-time ticket from the server when it starts; scores
  without a valid ticket are rejected.
- The server times the run itself and rejects scores above 450 points/sec
  (the best real runs are about 215), and records the server-measured run time.
- Site-wide and per-name rate limits; names are restricted to letters, numbers,
  spaces and `. _ -`, with offensive words blocked.
- To remove a score, type `x` in its **Hidden** column. It leaves the
  leaderboard and the weekly email within about 30 seconds.
- A determined cheater can still fake a believable score with a modified game,
  so verify top scores before paying prizes.

## Player data

Emails and wallets are stored only in the Google Sheet and are never returned
by the API. Never commit exports of the sheet to this repository: it is public.
