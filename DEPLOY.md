# Bean Wars - Deployment Guide

This guide covers deploying Bean Wars to production and integrating it with myblackbirdcafe.com.

## Prerequisites

1. **Google Account** (for leaderboard functionality via Google Sheets)

2. **Vercel Account** (for hosting)
   - Sign up at https://vercel.com
   - Link your GitHub account

## Step 1: Configure Google Sheets Leaderboard

### Create Google Sheet & Apps Script

1. Go to https://sheets.google.com and create a new spreadsheet
2. Name it "Bean Wars Leaderboard" (or any name you prefer)
3. Go to **Extensions** > **Apps Script**
4. Delete any existing code in the editor
5. Copy the entire contents of `google-apps-script/Code.gs` from this repo
6. Paste it into the Apps Script editor
7. Click the **Save** icon (or Ctrl+S)
8. Click **Run** > **testSetup** to verify it works (authorize when prompted)

### Deploy as Web App

1. In Apps Script, click **Deploy** > **New deployment**
2. Click the gear icon next to "Select type" and choose **Web app**
3. Configure:
   - **Description:** Bean Wars Leaderboard API
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**
5. **Authorize** the app when prompted (click through the "unsafe" warning - it's your own script)
6. **Copy the Web app URL** - you'll need this for your `.env` file

The URL will look like: `https://script.google.com/macros/s/AKfyc.../exec`

## Step 2: Deploy to Vercel

### Option A: Using Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (from project root)
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name: bean-wars
# - Directory: ./
# - Override settings? No

# Add environment variables
vercel env add VITE_GOOGLE_SCRIPT_URL
# Paste your Google Apps Script Web app URL

vercel env add VITE_BLACKBIRD_CAFE_URL
# Paste your cafe website URL (optional)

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
   - **Environment Variables:**
     - `VITE_GOOGLE_SCRIPT_URL` = your-apps-script-url
     - `VITE_BLACKBIRD_CAFE_URL` = your-cafe-url (optional)
4. Click **Deploy**

## Step 3: Custom Domain Setup

### Option A: Subdomain (Recommended)

Set up `game.myblackbirdcafe.com`:

1. In Vercel project settings → Domains
2. Add domain: `game.myblackbirdcafe.com`
3. Vercel will provide DNS records
4. In your DNS provider (where myblackbirdcafe.com is hosted):
   - Add CNAME record: `game` → `cname.vercel-dns.com`
5. Wait for DNS propagation (5-30 minutes)

### Option B: Path-based (myblackbirdcafe.com/game)

This requires configuration on your main site:

**If using Nginx:**
```nginx
location /game {
    proxy_pass https://your-vercel-url.vercel.app;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

**If using Apache:**
```apache
<Location /game>
    ProxyPass https://your-vercel-url.vercel.app
    ProxyPassReverse https://your-vercel-url.vercel.app
</Location>
```

## Step 4: Integration with myblackbirdcafe.com

### Option 1: Direct Link (Simplest)

Add a button/link on your main site:

```html
<a href="https://game.myblackbirdcafe.com"
   class="play-button">
  Play Bean Wars
</a>
```

### Option 2: Iframe Embed

Embed the game directly on a page:

```html
<div class="game-container">
  <iframe
    src="https://game.myblackbirdcafe.com"
    width="100%"
    height="900px"
    frameborder="0"
    allow="autoplay"
    style="max-width: 400px; margin: 0 auto; display: block;">
  </iframe>
</div>
```

### Option 3: Full Page Redirect

Create a page at myblackbirdcafe.com/play-bean-wars that redirects:

```html
<!DOCTYPE html>
<html>
<head>
  <meta http-equiv="refresh" content="0;url=https://game.myblackbirdcafe.com">
  <title>Bean Wars</title>
</head>
<body>
  <p>Loading Bean Wars...</p>
</body>
</html>
```

## Step 5: Test Everything

1. ✅ Game loads and renders correctly
2. ✅ Character selection works
3. ✅ Gameplay is smooth (60 FPS)
4. ✅ Leaderboard saves and loads scores
5. ✅ Audio works
6. ✅ Mobile/touch controls work
7. ✅ Custom domain resolves correctly

## Managing the Leaderboard

### Viewing Scores

Open your Google Sheet to see all submitted scores in real-time.

### Editing/Deleting Scores

You can edit or delete rows directly in the Google Sheet. Changes are immediate.

### Exporting Data

Use Google Sheets export features (File > Download) to get CSV, Excel, or PDF exports.

## Troubleshooting

### Game won't load
- Check browser console for errors
- Verify environment variables are set in Vercel
- Check Vercel build logs

### Leaderboard not saving scores
- Verify your Apps Script is deployed as a web app
- Check that "Who has access" is set to "Anyone"
- Test the URL directly in browser (should return JSON)
- Check Apps Script execution logs (View > Executions in Apps Script)

### Leaderboard not loading scores
- Verify the VITE_GOOGLE_SCRIPT_URL is correct
- Check browser console for CORS errors
- Ensure the Apps Script deployment is active

### Performance issues
- Check Vercel function logs
- Verify CDN is serving static assets
- Test on different devices/browsers

## Updating the Apps Script

If you need to update the leaderboard code:

1. Edit the code in Apps Script
2. Click **Deploy** > **Manage deployments**
3. Click the pencil icon next to your deployment
4. Change **Version** to "New version"
5. Click **Deploy**

Your URL stays the same, but it now runs the updated code.

## Cost Estimate

- **Vercel:** Free tier (plenty for this game)
- **Google Sheets:** Free (part of Google account)
- **Total:** $0/month

## Support

For issues:
1. Check Vercel deployment logs
2. Check Apps Script execution logs
3. Test locally with `npm run dev`
4. Review browser console errors

---

**Ready to deploy?** Run `npm install && npm run build` to test the build locally first!
