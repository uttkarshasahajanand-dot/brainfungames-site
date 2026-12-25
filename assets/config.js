// Ad units and tracking IDs. On localhost, or if adClient is empty, the site shows
// labelled placeholders and simulates rewarded ads, so testing makes no ad requests.
// The publisher ID is also set in build.py (PUBLISHER) for the <head> script.
window.BFG_CONFIG = {
  adClient: "ca-pub-3425709319024255",
  units: {
    quizHome:  { name: "bfg_quiz_home",  slot: "8260382248" },                    // contest list, 3 positions
    quizStart: { name: "bfg_quiz_start", slot: "3023533286", size: [300, 250] },  // contest intro
    top:       { name: "bfg_top",        slot: "6947300571" },                    // top of home and question page
    result:    { name: "bfg_result",     slot: "3008055566", size: [300, 250] },  // reward winnings and scoreboard
    content:   { name: "bfg_content",    slot: "4017371550" }                     // bottom of home and question page
  },
  gtmId: "",               // e.g. "GTM-XXXXXXX"
  gaId: ""                 // e.g. "G-XXXXXXXXXX"
};
