"""Writes the HTML pages. Run again after editing this file: python build.py"""
from pathlib import Path

ROOT = Path(__file__).parent
DOMAIN = "brainfungames.com"
EMAIL = "contact@" + DOMAIN
PUBLISHER = "ca-pub-3425709319024255"


def page(path, kind, title, body=""):
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#172031">
<title>{title}</title>
<link rel="canonical" href="https://{DOMAIN}/{path}">
<link rel="icon" href="/assets/favicon.svg">
<link rel="stylesheet" href="/assets/style.css">
<script>window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=function(o){{window.adsbygoogle.push(o)}};adConfig({{preloadAdBreaks:"on",sound:"on"}});</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={PUBLISHER}" crossorigin="anonymous" data-ad-frequency-hint="30s"></script>
</head>
<body data-page="{kind}">
<div class="app">
<main>{body}</main>
</div>
<script src="/assets/config.js"></script>
<script src="/assets/data.js"></script>
<script src="/assets/app.js"></script>
</body>
</html>
"""
    target = ROOT / path / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")


def doc(title, sections):
    out = f'<article class="doc"><h1>{title}</h1>'
    for heading, text in sections:
        out += f"<h2>{heading}</h2><p>{text}</p>"
    return out + "</article>"


page("", "home", "BrainFunGames: Play Quizzes and Win Coins")
page("start/", "start", "Contests | BrainFunGames")
page("start/contest/", "contest", "Quiz | BrainFunGames")
page("start/result/", "result", "Your Reward | BrainFunGames")
page("playquiz/", "play", "Play Quiz | BrainFunGames")
page("scoreboard/", "scoreboard", "Scoreboard | BrainFunGames")

page("affiliate/", "legal", "Affiliate Disclosure & Terms | BrainFunGames", doc("Affiliate Disclosure &amp; Terms", [
    ("Affiliate links and advertising", "BrainFunGames may show advertisements and affiliate links. We may earn a commission or ad revenue when you view or use them, at no extra cost to you."),
    ("Third parties", "We do not control third-party websites or services and are not responsible for their content or practices."),
    ("Fair use", "Fraud, spam and artificial clicks or views are not allowed. We may block access for misuse."),
    ("Contact", f"Email us at {EMAIL}."),
]))

page("terms-condition/", "legal", "Terms of Use | BrainFunGames", doc("Terms of Use", [
    ("Using the site", f"By using {DOMAIN} you agree to these terms. If you do not agree, please do not use the site."),
    ("Virtual coins", "Coins are a game score only. They have no monetary value and cannot be bought, sold, transferred or exchanged for money or prizes. We may change or reset them."),
    ("Acceptable use", "Do not cheat, automate play, interfere with the site or generate artificial ad activity."),
    ("Content", "Quiz content is for entertainment and may contain mistakes. It is not financial, medical or legal advice."),
    ("Liability", "The site is provided as is, without warranties, to the extent the law allows."),
    ("Changes and contact", f"We may update these terms. Questions: {EMAIL}."),
]))

page("privacy-policy/", "legal", "Privacy Policy | BrainFunGames", doc("Privacy Policy", [
    ("What we store", "Your coin balance is saved in your browser's local storage. There are no accounts and we do not ask for your name or payment details."),
    ("Advertising", "Third-party vendors, including Google, use cookies to serve ads based on your visits to this and other websites. You can turn off personalised advertising in Google's Ads Settings (adssettings.google.com)."),
    ("Analytics", "We may use analytics tools that collect information such as pages viewed, device type and approximate location."),
    ("Your choices", "You can clear cookies and local storage in your browser settings at any time."),
    ("Children", "The site is not directed at children under 13."),
    ("Contact", f"Privacy questions: {EMAIL}."),
]))
