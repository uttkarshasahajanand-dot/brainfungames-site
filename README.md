# brainfungames.com

A static quiz site. Upload this folder to the web root of the domain.

## Flow
`/` (2 warm-up questions, ad break between) -> `/start/result/` (rewarded ad offer, winnings)
-> `/start/` (contest list) -> `/start/contest/` (rules) -> `/playquiz/` (10 questions, 180 s)
-> `/scoreboard/` -> `/start/`

## Going live
1. AdSense units are set in `assets/config.js` and `ads.txt` is filled in. Add GTM and GA4 IDs
   there if you use them.
2. Check that `https://brainfungames.com/ads.txt` opens after upload. Turn on anchor and other
   automatic ads in your AdSense account.
3. Rewarded and interstitial breaks use Google's Ad Placement API (H5 games ads), which needs
   access on your AdSense account.
4. Make sure `contact@brainfungames.com` exists, and review the legal pages.
5. Visitors in the EEA, UK and Switzerland need a Google-certified consent banner.

## Editing
Questions are in `assets/data.js`. Page titles and legal text are in `build.py` (`python build.py`).

## Test locally
`python -m http.server 8137` then open http://localhost:8137
