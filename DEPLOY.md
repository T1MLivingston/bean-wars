# Bean Wars - Deployment Guide

This guide covers deploying Bean Wars to production with **secure email collection**.

## Security Overview

This setup protects user emails with multiple layers:

1. **Emails are SHA-256 hashed** before storage (can't be reversed)
2. **Emails are NEVER returned** in API responses
3. **Secret API key** required for score submissions (stored server-side only)
4. **Rate limiting** prevents spam (10 requests/minute per IP)
5. **Input validation** blocks malicious data

## Prerequisites

1. **Google Account** (for Google Sheets + Apps Script)
2. **Vercel Account** (for hosting + serverless API)
   - Sign up at https://vercel.com
   - Link your GitHub account

---

## Step 1: Set Up Google Apps Script

### Create the Google Sheet

1. Go to https://sheets.google.com
2. Create a new spreadsheet
3. Name it "Bean Wars Leaderboard"

### Add the Apps Script Code

1. Go to **Extensions > Apps Script**
2. Delete any existing code
3. Copy/paste the code from `google-apps-script/Code.gs`
4. Click **Save**

### Configure the Secret Key

**This is critical for security!**

1. In Apps Script, click the **gear icon** (Project Settings)
2. Scroll down to **Script Properties**
3. Click **Add script property**
4. Set:
   - **Property:** `API_SECRET_KEY`
   - **Value:** Generate a random string (use https://randomkeygen.com/ - pick a 256-bit key)
5. Click **Save**

**Save this key somewhere safe - you'll need it for Vercel!**

### Deploy as Web App

1. Click **Deploy > New deployment**
2. Click the gear icon, select **Web app**
3. Configure:
   - **Description:** Bean Wars Leaderboard API
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**
5. Authorize when prompted
6. **Copy the Web app URL** (you'll need this for Vercel)

The URL looks like: `https://script.google.com/macros/s/AKfyc.../exec`

### Verify Setup

1. In Apps Script, click **Run > testSetup**
2. Check the Execution log - it should say:
   - "Sheet created/found: Leaderboard"
   - "Secret key configured: YES"

---

## Step 2: Deploy to Vercel

### Option A: Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables (SERVER-SIDE - these are secret!)
vercel env add GOOGLE_SCRIPT_URL production
# Paste your Google Apps Script URL

vercel env add API_SECRET_KEY production
# Paste the SAME secret key you added to Apps Script

# Add client-side variable (optional)
vercel env add VITE_BLACKBIRD_CAFE_URL production
# Paste your cafe URL

# Deploy to production
vercel --prod
```

### Option B: Using Vercel Dashboard

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variables**:

   | Name | Value | Note |
   |------|-------|------|
   | `GOOGLE_SCRIPT_URL` | `https://script.google.com/...` | Your Apps Script URL |
   | `API_SECRET_KEY` | `your-secret-key` | **Same key as in Apps Script!** |
   | `VITE_BLACKBIRD_CAFE_URL` | `https://myblackbirdcafe.com/` | Optional |

5. Click **Deploy**

---

## Step 3: Custom Domain Setup (Optional)

Set up `game.myblackbirdcafe.com`:

1. In Vercel: Project Settings > Domains
2. Add: `game.myblackbirdcafe.com`
3. In your DNS provider, add CNAME: `game` → `cname.vercel-dns.com`

---

## Step 4: Test the Leaderboard

1. Open your deployed game
2. Play and submit a score with an email
3. Check your Google Sheet:
   - You should see a new row
   - The `EmailHash` column should contain a 64-character hex string (NOT the actual email)
4. Try fetching the leaderboard API directly:
   ```
   https://your-app.vercel.app/api/leaderboard
   ```
   - You should see scores but NO email data

---

## Security Checklist

Before going live, verify:

- [ ] Apps Script has `API_SECRET_KEY` in Script Properties
- [ ] Vercel has `API_SECRET_KEY` environment variable (matches Apps Script)
- [ ] Vercel has `GOOGLE_SCRIPT_URL` environment variable
- [ ] GET `/api/leaderboard` returns scores WITHOUT any email data
- [ ] Google Sheet shows `EmailHash` column (not plain emails)
- [ ] Rate limiting works (try submitting 11+ scores quickly - should get "Too many requests")

---

## How Email Security Works

### What gets stored in Google Sheets:
```
EmailHash: 5d41402abc4b2a76b9719d911017c592...  (SHA-256 hash)
```

### What NEVER gets stored or returned:
```
Email: user@example.com  (never stored in plain text, never returned in API)
```

### Why this is safe:
- SHA-256 hashes are one-way (can't be reversed to get the email)
- Even if someone accesses your sheet, they only see hashes
- You can still verify if an email was used (hash it and compare)
- The API never exposes email data in any response

---

## Managing the Leaderboard

### View Scores
Open your Google Sheet to see all entries with hashed emails.

### Verify an Email
To check if a specific email submitted a score:
1. Go to https://emn178.github.io/online-tools/sha256.html
2. Enter the email (lowercase, trimmed): `user@example.com`
3. Compare the hash with your EmailHash column

### Delete Spam
Simply delete rows in the Google Sheet.

### Export for Prizes
If running a prize drawing, you'll need to contact winners through the game or create a separate form for winner verification.

---

## Troubleshooting

### "Unauthorized" error on score submit
- Verify `API_SECRET_KEY` matches in both Apps Script AND Vercel
- Redeploy Vercel after adding env vars

### Leaderboard empty
- Check Apps Script deployment is active
- Verify `GOOGLE_SCRIPT_URL` is correct in Vercel

### "Too many requests" error
- Rate limit is 10 submissions/minute per IP
- This is intentional to prevent spam

### Scores not appearing
- Check Google Sheet for the new row
- Look at Apps Script execution logs (View > Executions)

---

## Cost

- **Vercel:** Free tier
- **Google Sheets:** Free
- **Total:** $0/month

---

**Your users' emails are now protected!**
