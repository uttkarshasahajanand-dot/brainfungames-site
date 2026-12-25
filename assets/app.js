(function () {
  var C = window.BFG_CONFIG, D = window.BFG_DATA;
  var page = document.body.dataset.page;
  var main = document.querySelector("main");
  var params = new URLSearchParams(location.search);
  var DEMO = !C.adClient || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  // ---------- helpers ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    [].concat(kids == null ? [] : kids).forEach(function (c) {
      if (c != null && c !== false) n.append(c);
    });
    return n;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function question(r) {
    return { text: r[0], answer: r[1], options: shuffle(r.slice(1, 5)), fact: r[5] };
  }
  function article() { return shuffle(D.articles)[0]; }
  function go(url) { location.href = url; }

  function coinIcon(size) {
    return el("img", { class: "coin", src: "/assets/coin.svg", alt: "coins", width: size, height: size });
  }

  function svg(size, html, cls) {
    var t = el("template");
    t.innerHTML = '<svg class="' + (cls || "") + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">' + html + "</svg>";
    return t.content.firstChild;
  }
  function line(d, w) { return '<path d="' + d + '" stroke="currentColor" stroke-width="' + w + '"/>'; }
  function stack() {
    var n = svg(20, line("M5 6c0-4 14-4 14 0s-14 4-14 0v12c0 4 14 4 14 0V6M5 10c0 4 14 4 14 0M5 14c0 4 14 4 14 0", 1.6));
    n.classList.add("gold");
    return n;
  }
  function win() { return el("div", { class: "win" }, ["Play and Win ", stack(), " 2000"]); }

  // ---------- coins ----------
  var memory = null;
  function coins() {
    try {
      var v = parseInt(localStorage.getItem("bfgCoins"), 10);
      return isNaN(v) ? 100 : v;
    } catch (e) { return memory == null ? 100 : memory; }
  }
  function setCoins(v) {
    memory = v;
    try { localStorage.setItem("bfgCoins", v); } catch (e) {}
    var b = document.getElementById("coins");
    if (b) b.textContent = v;
  }

  // ---------- ads and analytics ----------
  function script(src, attrs) {
    var s = el("script", Object.assign({ src: src, async: "" }, attrs || {}));
    document.head.append(s);
  }
  window.adsbygoogle = window.adsbygoogle || [];
  window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
  window.addEventListener("load", function () {
    setTimeout(function () {
      window.dataLayer = window.dataLayer || [];
      if (C.gtmId) {
        window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        script("https://www.googletagmanager.com/gtm.js?id=" + C.gtmId);
      }
      if (C.gaId) {
        script("https://www.googletagmanager.com/gtag/js?id=" + C.gaId);
        var gtag = function () { window.dataLayer.push(arguments); };
        gtag("js", new Date());
        gtag("config", C.gaId);
      }
    }, 1500);
  });

  // Display ad unit. Loads when near the viewport unless eager.
  function ad(key, eager, extra) {
    var unit = C.units[key], cls = "ad-wrap " + (extra || "");
    if (DEMO) {
      return el("div", { class: cls },
        el("div", { class: "ad-demo" }, "Advertisement · " + unit.name + " · " + unit.slot));
    }
    var attrs = { class: "adsbygoogle", "data-ad-client": C.adClient, "data-ad-slot": unit.slot };
    if (unit.size) {
      cls += " fixed-size";
      attrs.style = "display:inline-block;width:" + unit.size[0] + "px;height:" + unit.size[1] + "px";
    } else {
      attrs.style = "display:block";
      attrs["data-ad-format"] = "auto";
      attrs["data-full-width-responsive"] = "true";
    }
    var ins = el("ins", attrs);
    var box = el("div", { class: cls }, ins);
    function push() { try { window.adsbygoogle.push({}); } catch (e) {} }
    if (eager || !window.IntersectionObserver) setTimeout(push, 0);
    else {
      var io = new IntersectionObserver(function (list) {
        if (list.some(function (x) { return x.isIntersecting; })) { io.disconnect(); push(); }
      }, { rootMargin: "600px 0px" });
      io.observe(box);
    }
    return box;
  }

  // Full-screen ad break. type "next"/"browse" = interstitial, "reward" = rewarded.
  function adBreak(type, name, done, onReward) {
    var finished = false, started = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (done) done();
    }
    if (DEMO) {
      if (type !== "reward") return done && done();
      return setTimeout(function () { if (onReward) onReward(); if (done) done(); }, 1200);
    }
    var timer = setTimeout(function () { if (!started) finish(); }, 3500);
    var o = { type: type, name: name, beforeAd: function () { started = true; }, adBreakDone: finish };
    if (type === "reward") {
      o.beforeReward = function (show) { started = true; show(); };
      o.adViewed = function () { if (onReward) onReward(); };
      o.adDismissed = function () {};
    }
    try { window.adBreak(o); } catch (e) { finish(); }
  }

  // ---------- shared layout ----------
  function topbar(title) {
    var plus = svg(24, '<circle cx="12" cy="12" r="10" stroke="#ffb540" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="#ffb540" stroke-width="2"/>', "plus");
    document.querySelector(".app").prepend(el("nav", { class: "top" }, [
      el("button", { "aria-label": "Back", onclick: function () { history.back(); } },
        svg(24, line("M9.57 5.93 3.5 12l6.07 6.07M20.5 12H3.67", 1.5), "back")),
      el("a", { class: "title", href: "/start/" }, title),
      el("div", { class: "wallet" }, [plus, el("div", { class: "amount" }, [coinIcon(17), el("span", { id: "coins" }, String(coins()))])])
    ]));
  }
  function footer() {
    document.querySelector(".app").append(el("footer", {}, [
      el("a", { href: "/affiliate/" }, "Affiliate Disclosure & Terms"),
      el("a", { href: "/terms-condition/" }, "Terms of use"),
      el("a", { href: "/privacy-policy/" }, "Privacy Policy")
    ]));
  }
  function promo() {
    return el("section", { class: "promo" }, [
      el("h2", {}, "Play Quiz and Win Coins!"),
      el("ul", {}, [
        el("li", {}, "Quizzes in " + Object.keys(D.categories).length + " categories, from money to music."),
        el("li", {}, "Three contest levels to choose from."),
        el("li", {}, "Win coins for correct answers."),
        el("li", {}, "Coins are for fun only and have no cash value.")
      ])
    ]);
  }
  function learn() {
    var a = article();
    return el("section", { class: "card" }, [
      el("h3", {}, "Learn Something New!"), el("h4", {}, a[0]), el("p", { class: "article muted" }, a[1])
    ]);
  }
  function options(q, onPick) {
    var picked = false;
    var grid = el("div", { class: "options" });
    q.options.forEach(function (o) {
      grid.append(el("button", { class: "opt", onclick: function (e) {
        if (picked) return;
        picked = true;
        [].forEach.call(grid.children, function (b) {
          b.disabled = true;
          if (b.textContent === q.answer) b.classList.add("right");
        });
        if (o !== q.answer) e.currentTarget.classList.add("wrong");
        onPick(o === q.answer);
      } }, o));
    });
    return grid;
  }
  function contest() {
    var cat = params.get("category"), lvl = params.get("level");
    if (!D.categories[cat] || D.levels.indexOf(lvl) < 0) { go("/start/"); return null; }
    return { cat: cat, lvl: lvl, data: D.categories[cat], query: location.search };
  }

  // ---------- pages ----------
  var pages = {
    // Landing: two warm-up questions
    home: function () {
      var all = [];
      Object.keys(D.categories).forEach(function (k) { all = all.concat(D.categories[k].q); });
      var qs = shuffle(all).slice(0, 2).map(question);
      var i = 0, score = 0;
      var box = el("section", { class: "card quiz" });
      var fact = el("section", { class: "card fact" });
      function draw() {
        var q = qs[i];
        box.replaceChildren(
          el("div", { class: "pill" }, el("span", {}, (i + 1) + "/2 Question")),
          el("h2", {}, q.text),
          options(q, function (ok) {
            if (ok) score += 100;
            setTimeout(function () {
              if (i === 0) adBreak("browse", "quiz-display-ad", function () { i = 1; draw(); });
              else { setCoins(coins() + score); go("/start/result/?score=" + score); }
            }, 700);
          })
        );
        fact.replaceChildren(el("h3", {}, "#Fact"), el("p", {}, q.fact));
      }
      draw();
      main.append(el("div", { class: "hero" }, [
        ad("top", true),
        el("h1", {}, "Quick Start!"),
        el("p", { class: "muted" }, "Answer 2 questions and win up to 200 coins."),
        box, fact, learn()
      ]), ad("content", false, "mid"), promo());
      footer();
    },

    // Reward offer, then winnings
    result: function () {
      var score = Math.min(200, Math.max(0, parseInt(params.get("score"), 10) || 0));
      function winnings() {
        main.replaceChildren(
          ad("result", true, "result-top"),
          el("div", { class: "won" }, [
            el("section", { class: "white" }, [
              el("img", { src: "/assets/trophy.svg", alt: "Winner", width: 150, height: 145 }),
              el("div", {}, ["You Have got ", el("span", { class: "yellow" }, String(score)), " Coins"]),
              el("button", { class: "again", onclick: function () {
                adBreak("browse", "quiz-display-ad", function () { go("/start/"); });
              } }, "Play Now")
            ]),
            learn()
          ]),
          ad("result", false, "mid"), promo()
        );
        footer();
      }
      var claim = el("button", { class: "claim", onclick: function () {
        claim.disabled = true;
        claim.textContent = "Loading ad...";
        adBreak("reward", "rewarded-ad", winnings, function () { setCoins(coins() + 100); });
      } }, "🎬 Claim");
      main.append(el("div", { class: "offer-wrap" }, el("section", { class: "offer" }, [
        el("button", { class: "close", "aria-label": "Close", onclick: winnings }, svg(25, line("M5 5l14 14M19 5 5 19", 2.5))),
        el("div", { class: "flip" }, coinIcon(48)),
        el("div", { class: "body" }, [
          el("h2", {}, "New Reward Available"),
          el("p", { class: "large" }, "Get Instant 100 Coins!"),
          el("p", { class: "small" }, "Watch a simple ad and get rewarded"),
          claim
        ])
      ])));
      footer();
    },

    // Contest list
    start: function () {
      topbar("BrainFunGames");
      var all = [];
      Object.keys(D.categories).forEach(function (c) {
        D.levels.forEach(function (l) { all.push({ c: c, l: l }); });
      });
      all = shuffle(all);

      var toast = el("div", { class: "toast", hidden: "" });
      function say(t) {
        toast.textContent = t;
        toast.hidden = false;
        setTimeout(function () { toast.hidden = true; }, 2500);
      }
      function reward() {
        var won = false;
        adBreak("reward", "rewarded-coin-ad", function () {
          say(won ? "+100 coins added!" : "Ad not ready, try again in a moment");
        }, function () { won = true; setCoins(coins() + 100); });
      }
      var modal = el("div", { class: "modal", hidden: "" }, el("div", {}, [
        el("h2", {}, "You don't have enough coins to play this contest."),
        el("p", {}, "You need at least 100 coins to play this quiz."),
        el("button", { class: "claim", onclick: function () { modal.hidden = true; reward(); } }, "🎬 Watch ad & get 100 coins"),
        el("button", { class: "link", onclick: function () { modal.hidden = true; } }, "Okay")
      ]));

      var list = el("div", { class: "list" }), tabs = el("div", { class: "tabs" });
      function draw(filter) {
        list.replaceChildren();
        all.filter(function (x) { return !filter || x.c === filter; }).forEach(function (x, i) {
          list.append(el("button", { class: "contest", onclick: function () {
            if (coins() < 100) { modal.hidden = false; return; }
            setCoins(coins() - 100);
            go("/start/contest/?category=" + encodeURIComponent(x.c) + "&level=" + x.l);
          } }, [
            el("span", { class: "icon" }, D.categories[x.c].icon),
            el("span", { class: "info" }, [
              el("small", {}, x.c + " | " + x.l),
              el("strong", {}, "Play And Win 2000"),
              el("small", { class: "fee" }, ["Entry Fee", coinIcon(13), "100"])
            ]),
            svg(50, '<circle cx="12" cy="12" r="10" fill="#6dcd01"/><path d="M9.5 7.5v9l7-4.5z" fill="#172031"/>', "play")
          ]));
          if (!filter && (i === 17 || i === 35)) list.append(ad("quizHome"));
        });
        [].forEach.call(tabs.children, function (b) {
          b.classList.toggle("on", b.dataset.cat === (filter || ""));
        });
      }
      [""].concat(Object.keys(D.categories)).forEach(function (c) {
        tabs.append(el("button", { "data-cat": c, onclick: function () { draw(c); } }, c || "All"));
      });
      draw("");
      function scroll(d) { return function () { tabs.scrollBy({ left: d, behavior: "smooth" }); }; }
      function arrow(d, label, by) {
        return el("button", { "aria-label": label, onclick: scroll(by) }, svg(30, line(d, 3)));
      }
      main.append(
        ad("quizHome", true, "top-ad"),
        el("div", { class: "listwrap" }, [
          el("div", { class: "tabrow" }, [arrow("m15 5-7 7 7 7", "Scroll left", -150), tabs, arrow("m9 5 7 7-7 7", "Scroll right", 150)]),
          list
        ]),
        el("button", { class: "fab", "aria-label": "Get free coins", onclick: reward },
          el("img", { src: "/assets/free-coins.svg", alt: "Get free coins", width: 85, height: 85 })),
        toast, modal, ad("quizHome", false, "top-ad")
      );
      footer();
    },

    // Contest intro and rules
    contest: function () {
      var x = contest();
      if (!x) return;
      topbar("Quiz");
      main.append(ad("quizStart", true, "mid"), el("section", { class: "intro" }, [
        el("div", { class: "row" }, [
          el("span", { class: "icon" }, x.data.icon),
          el("div", {}, [el("div", { class: "gold" }, (x.cat + " | " + x.lvl).toUpperCase()), win()])
        ]),
        el("button", { class: "playnow", onclick: function () { go("/playquiz/" + x.query); } }, "Play Now"),
        el("ul", { class: "rules" }, [
          el("li", {}, "You got 180 seconds to answer all questions"),
          el("li", {}, "Answer as many questions as you can"),
          el("li", {}, "For every correct answer you will get 200 points")
        ])
      ]));
      footer();
    },

    // Timed 10-question round
    play: function () {
      var x = contest();
      if (!x) return;
      topbar("Playquiz");
      var qs = shuffle(x.data.q).slice(0, 10).map(question);
      var i = 0, right = 0, wrong = 0, left = 180, over = false, tick;
      var time = el("span", {}, "03:00"), clock = el("div", { class: "clock" }, time);
      var box = el("div"), fact = el("section", { class: "card fact" }),
        total = el("p", { class: "score" });
      function pad(n) { return String(n).padStart(2, "0"); }
      function end() {
        if (over) return;
        over = true;
        clearInterval(tick);
        setCoins(coins() + 200 * right);
        location.replace("/scoreboard/?score=" + 200 * right);
      }
      function draw() {
        var q = qs[i];
        total.textContent = "Your Score Is " + 200 * right;
        fact.replaceChildren(el("h3", {}, "#Fun Fact"), el("p", {}, q.fact));
        box.replaceChildren(
          el("div", { class: "scores" }, [el("b", { class: "g" }, String(right)), el("b", { class: "r" }, String(wrong))]),
          el("div", { class: "counter" }, (i + 1) + "/" + qs.length + " Questions"),
          el("div", { class: "ask" }, [
            el("p", {}, q.text),
            options(q, function (ok) {
              if (ok) right++; else wrong++;
              total.textContent = "Your Score Is " + 200 * right;
              setTimeout(function () {
                if (++i < qs.length) draw(); else end();
              }, 700);
            })
          ])
        );
      }
      draw();
      tick = setInterval(function () {
        left = Math.max(left - 1, 0);
        time.textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60);
        if (!left) end();
      }, 1000);
      main.append(
        ad("top", true, "top-ad"),
        el("div", { class: "round" }, [
          el("h1", {}, x.cat + " | " + x.lvl), win(),
          el("section", { class: "card quiz" }, [clock, box]),
          fact, total
        ]),
        ad("content", false, "under")
      );
      footer();
    },

    scoreboard: function () {
      topbar("Quiz");
      var score = Math.min(2000, Math.max(0, parseInt(params.get("score"), 10) || 0));
      main.append(ad("result", true, "top-ad"), el("section", { class: "board" }, [
        el("img", { src: "/assets/trophy.svg", alt: "Trophy", width: 150, height: 145 }),
        el("div", { class: "label" }, ["Your Score ", el("span", { class: "yellow" }, String(score))]),
        el("a", { class: "home", href: "/start/" }, "Go To Home")
      ]), ad("result", false, "board-bottom"));
      footer();
    },

    legal: function () { if (location.pathname.indexOf("affiliate") >= 0) footer(); }
  };
  pages[page]();
})();
