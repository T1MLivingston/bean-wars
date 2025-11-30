# Bean Wars - Deployment Guide

This guide covers deploying Bean Wars to production and integrating it with myblackbirdcafe.com.

## Prerequisites

1. **Supabase Account** (for leaderboard functionality)
   - Sign up at https://supabase.com
   - Create a new project
   - Get your project URL and anon key

2. **Vercel Account** (for hosting)
   - Sign up at https://vercel.com
   - Link your GitHub account

## Step 1: Configure Supabase

### Create Leaderboard Table

Run this SQL in your Supabase SQL Editor:

```sql
CREATE TABLE leaderboard (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_name TEXT NOT NULL,
  player_email TEXT,
  character_id TEXT NOT NULL,
  character_name TEXT NOT NULL,
  side TEXT NOT NULL,
  score INTEGER NOT NULL,
  level_reached INTEGER NOT NULL,
  run_time INTEGER NOT NULL,
  specials_used INTEGER NOT NULL,
  hearts_remaining INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_leaderboard_score ON leaderboard(score DESC);
CREATE INDEX idx_leaderboard_side ON leaderboard(side);

-- Enable Row Level Security
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read leaderboard
CREATE POLICY "Leaderboard is publicly readable"
  ON leaderboard FOR SELECT
  USING (true);

-- Policy: Anyone can insert scores
CREATE POLICY "Anyone can insert scores"
  ON leaderboard FOR INSERT
  WITH CHECK (true);
```

### Get Your Credentials

1. Go to Project Settings → API
2. Copy your **Project URL**
3. Copy your **anon/public key**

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
vercel env add VITE_SUPABASE_URL
# Paste your Supabase URL

vercel env add VITE_SUPABASE_ANON_KEY
# Paste your Supabase anon key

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
     - `VITE_SUPABASE_URL` = your-project-url
     - `VITE_SUPABASE_ANON_KEY` = your-anon-key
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

## Monitoring & Analytics

### Vercel Analytics

Add Vercel Analytics to track usage:

```bash
npm install @vercel/analytics
```

In `src/main.js`:
```javascript
import { inject } from '@vercel/analytics';
inject();
```

### Supabase Monitoring

Check leaderboard usage in Supabase Dashboard → Database → leaderboard

## Troubleshooting

### Game won't load
- Check browser console for errors
- Verify all environment variables are set
- Check Vercel build logs

### Leaderboard not working
- Verify Supabase URL and key are correct
- Check RLS policies in Supabase
- Test API connection in browser console

### Performance issues
- Check Vercel function logs
- Verify CDN is serving static assets
- Test on different devices/browsers

## Cost Estimate

- **Vercel:** Free tier (plenty for this game)
- **Supabase:** Free tier (500MB database, 50k monthly active users)
- **Total:** $0/month for moderate traffic

Both platforms have generous free tiers that should cover initial usage.

## Support

For issues:
1. Check Vercel deployment logs
2. Check Supabase database logs
3. Test locally with `npm run dev`
4. Review browser console errors

---

**Ready to deploy?** Run `npm install && npm run build` to test the build locally first!
