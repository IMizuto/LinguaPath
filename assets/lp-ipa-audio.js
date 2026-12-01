/**
 * LinguaPath — Interactive IPA & English Example Pronunciation Helper
 * Combines bundled en-GB MP3 recordings for IPA sounds with S4UI.speakEnglish (en-GB / en-US) for words/phrases.
 */
(function (root) {
  "use strict";

  var BASE_IPA_URL = (function () {
    try {
      var cur = document.currentScript;
      if (cur && cur.src) {
        return new URL("audio/ipa/", cur.src).href;
      }
    } catch (e) {}
    return "../../assets/audio/ipa/";
  })();

  var SVG_SPEAKER =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
    '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
    '</svg>';

  var IPA_MAP = {
    "/ðə/": { file: "the_weak.mp3", fallback: "the book, the government" },
    "/ðiː/": { file: "the_strong.mp3", fallback: "the apple, the urban population" },
    "/ði/": { file: "the_strong.mp3", fallback: "the apple, the urban population" },
    "/j/": { file: "j_glide.mp3", fallback: "yes, a university, a useful insight" },
    "/juː/": { file: "j_glide.mp3", fallback: "yes, a university, a useful insight" },
    "/jʊə/": { file: "jua.mp3", fallback: "a European policy" },
    "/w/": { file: "w_one.mp3", fallback: "water, a one-way street" },
    "/wʌn/": { file: "w_one.mp3", fallback: "water, a one-way street" },
    "/ˈaʊə(r)/": { file: "hour.mp3", fallback: "an hour" },
    "/aʊə/": { file: "hour.mp3", fallback: "an hour" },
    "/ˈɒnɪst/": { file: "honest.mp3", fallback: "an honest assessment" },
    "/ɒ/": { file: "honest.mp3", fallback: "an honest assessment" },
    "/ˈɒnərəbl/": { file: "honourable.mp3", fallback: "an honourable decision" },
    "/eə(r)/": { file: "heir.mp3", fallback: "an heir" },
    "/em/": { file: "mba.mp3", fallback: "an M B A graduate" },
    "/en/": { file: "ngo.mp3", fallback: "an N G O worker" },
    "/eks/": { file: "xray.mp3", fallback: "an x-ray scan" },
    "/h/": { file: "h_sound.mp3", fallback: "a hospital, a historic treaty" },
    "/æ,e,ɪ,ɒ,ʌ,ə.../": { file: "vowels_sample.mp3", fallback: "apple, elephant, umbrella, urban" },
    "/ʌ/": { file: "uh_short.mp3", fallback: "cup, an umbrella, an urban center" },
    "/ɪd/": { file: "ed_id.mp3", fallback: "wanted, decided, needed" },
    "/t/": { file: "ed_t.mp3", fallback: "worked, watched, stopped" },
    "/d/": { file: "ed_d.mp3", fallback: "played, lived, improved" },
    "/ɪz/": { file: "s_iz.mp3", fallback: "watches, changes, prices" },
    "/s/": { file: "s_s.mp3", fallback: "books, stops, maps" },
    "/z/": { file: "s_z.mp3", fallback: "plays, cars, studies" },
    "/iː/": { file: "v_i_long.mp3", fallback: "sheep, green" },
    "/ɪ/": { file: "v_i_short.mp3", fallback: "ship, sit" },
    "/uː/": { file: "v_u_long.mp3", fallback: "food, school" },
    "/ʊ/": { file: "v_u_short.mp3", fallback: "book, good" },
    "/æ/": { file: "v_ae.mp3", fallback: "cat, map" },
    "/e/": { file: "v_e.mp3", fallback: "bed, pen" },
    "/ɑː/": { file: "v_a_long.mp3", fallback: "car, father" },
    "/ɔː/": { file: "v_o_long.mp3", fallback: "law, more" },
    "/ɜː/": { file: "v_er_long.mp3", fallback: "bird, work" },
    "/ə/": { file: "v_schwa.mp3", fallback: "about, teacher" },
    "/eɪ/": { file: "d_ei.mp3", fallback: "day, make" },
    "/aɪ/": { file: "d_ai.mp3", fallback: "time, high" },
    "/əʊ/": { file: "d_ou.mp3", fallback: "go, home" },
    "/aʊ/": { file: "d_au.mp3", fallback: "now, house" },
    "/ɔɪ/": { file: "d_oi.mp3", fallback: "boy, voice" },
    "/θ/": { file: "c_th_voiceless.mp3", fallback: "think, thank" },
    "/ð/": { file: "c_th_voiced.mp3", fallback: "this, that" },
    "/ʃ/": { file: "c_sh.mp3", fallback: "she, nation" },
    "/ʒ/": { file: "c_zh.mp3", fallback: "vision, measure" },
    "/tʃ/": { file: "c_ch.mp3", fallback: "check, teacher" },
    "/dʒ/": { file: "c_dg.mp3", fallback: "job, language" },
    "/ŋ/": { file: "c_ng.mp3", fallback: "sing, long" },
    "/p,t,k/": { file: "c_ptk.mp3", fallback: "pen, ten, key" },
    "/b,d,g/": { file: "c_bdg.mp3", fallback: "big, day, go" },
    "/st/": { file: "c_st.mp3", fallback: "fast, first" },
    "/kt/": { file: "c_kt.mp3", fallback: "fact, worked" }
  };

  // Phụ âm đơn lẻ (dùng cho bài Phát âm Speaking, thay cho bản đuôi -ed / -s của Grammar)
  var IPA_MAP_GENERIC = {
    "/p/": { file: "c_p.mp3", fallback: "pen, paper, stop" },
    "/k/": { file: "c_k.mp3", fallback: "key, cat, back" },
    "/b/": { file: "c_b.mp3", fallback: "big, baby, job" },
    "/g/": { file: "c_g.mp3", fallback: "go, game, bag" },
    "/t/": { file: "c_t.mp3", fallback: "ten, table, cat" },
    "/d/": { file: "c_d.mp3", fallback: "day, dog, bed" },
    "/s/": { file: "c_s.mp3", fallback: "sip, sea, bus" },
    "/z/": { file: "c_z.mp3", fallback: "zoo, zip, buzz" },
    "/oʊ/": { file: "d_ou.mp3", fallback: "go, home" }
  };
  var EXTRA_MAP = {
    "/p/": IPA_MAP_GENERIC["/p/"],
    "/k/": IPA_MAP_GENERIC["/k/"],
    "/b/": IPA_MAP_GENERIC["/b/"],
    "/g/": IPA_MAP_GENERIC["/g/"],
    "/oʊ/": IPA_MAP_GENERIC["/oʊ/"]
  };
  for (var ek in EXTRA_MAP) {
    if (Object.prototype.hasOwnProperty.call(EXTRA_MAP, ek) && !IPA_MAP[ek]) IPA_MAP[ek] = EXTRA_MAP[ek];
  }

  var activeBtn = null;
  var playSeq = 0;

  function lookupIpa(raw, generic) {
    var s = String(raw || "").replace(/\s+/g, "").trim();
    if (generic && IPA_MAP_GENERIC[s]) return IPA_MAP_GENERIC[s];
    if (IPA_MAP[s]) return IPA_MAP[s];
    var low = s.toLowerCase();
    for (var k in IPA_MAP) {
      if (Object.prototype.hasOwnProperty.call(IPA_MAP, k) && k.toLowerCase() === low) {
        return IPA_MAP[k];
      }
    }
    return null;
  }

  function cleanPhrase(raw) {
    return String(raw || "")
      .replace(/Ø/g, " ")
      .replace(/→|⇒|=>/g, " ")
      .replace(/\([^)]*\)/g, " ")
      .replace(/["“”«»]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function clearActive() {
    if (activeBtn) {
      activeBtn.classList.remove("lp-audio-playing");
      activeBtn = null;
    }
  }

  function stopPlayback() {
    playSeq++;
    clearActive();
    if (root.S4UI && typeof root.S4UI.stopEnglish === "function") {
      root.S4UI.stopEnglish();
    }
  }

  function toggleOrPlay(btnEl, playFn) {
    if (btnEl && activeBtn === btnEl && btnEl.classList.contains("lp-audio-playing")) {
      stopPlayback();
      return;
    }
    var mySeq = ++playSeq;
    clearActive();
    if (btnEl) {
      activeBtn = btnEl;
      btnEl.classList.add("lp-audio-playing");
    }
    var finish = function () {
      if (mySeq === playSeq && activeBtn === btnEl) clearActive();
    };
    try {
      var res = playFn(finish);
      if (res && typeof res.then === "function") {
        res.then(finish, finish);
      }
    } catch (e) {
      finish();
    }
  }

  function normalizeLang(lang) {
    var l = String(lang || "").trim();
    if (/^en[-_]us$/i.test(l)) return "en-US";
    if (/^en[-_]gb$/i.test(l)) return "en-GB";
    return "en-GB";
  }

  function langShortLabel(lang) {
    return normalizeLang(lang) === "en-US" ? "US" : "UK";
  }

  function playIpa(ipaText, btnEl, contextPhrase, generic, lang) {
    if (!root.S4UI || typeof root.S4UI.speakEnglish !== "function") return;
    var entry = lookupIpa(ipaText, generic);
    var ctx = cleanPhrase(contextPhrase || "");
    var targetLang = normalizeLang(lang);
    toggleOrPlay(btnEl, function (onEnd) {
      if (entry) {
        return root.S4UI.speakEnglish(entry.fallback, {
          audioUrl: BASE_IPA_URL + entry.file,
          lang: targetLang,
          rate: 0.98,
          onEnd: onEnd
        });
      }
      if (ctx) {
        return root.S4UI.speakEnglish(ctx, {
          lang: targetLang,
          rate: 0.94,
          onEnd: onEnd
        });
      }
      onEnd();
    });
  }

  function playPhrase(text, btnEl, lang) {
    if (!root.S4UI || typeof root.S4UI.speakEnglish !== "function") return;
    var clean = cleanPhrase(text);
    if (!clean) return;
    var targetLang = normalizeLang(lang);
    toggleOrPlay(btnEl, function (onEnd) {
      return root.S4UI.speakEnglish(clean, {
        lang: targetLang,
        rate: targetLang === "en-US" ? 0.95 : 0.94,
        onEnd: onEnd
      });
    });
  }

  // Bọc token IPA nằm trong văn bản thường (vd: "/iː/", "/θ/") thành <span class="lp-ipa">
  function wrapIpaTextNodes(containerEl, generic) {
    if (!containerEl || !document.createTreeWalker) return 0;
    var walker = document.createTreeWalker(containerEl, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || n.nodeValue.indexOf("/") === -1) continue;
      var p = n.parentNode;
      if (!p || (p.closest && p.closest("button, a, script, style, .lp-ipa, .lp-ex, code, del"))) continue;
      nodes.push(n);
    }
    var wrapped = 0;
    var re = /(^|[\s(\[–—-])(\/[^\s\/<>()]{1,12}\/)(?![A-Za-zÀ-ỹ])/g;
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var frag = document.createDocumentFragment();
      var last = 0;
      var m;
      var changed = false;
      re.lastIndex = 0;
      while ((m = re.exec(text))) {
        if (!lookupIpa(m[2], generic)) continue;
        var start = m.index + m[1].length;
        if (start > last) frag.appendChild(document.createTextNode(text.slice(last, start)));
        var sp = document.createElement("span");
        sp.className = "lp-ipa";
        sp.textContent = m[2];
        frag.appendChild(sp);
        last = start + m[2].length;
        changed = true;
        wrapped++;
      }
      if (!changed) return;
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
    return wrapped;
  }

  function enhanceContainer(containerEl, opts) {
    if (!containerEl) return;
    var generic = !!(opts && opts.generic);
    var lang = normalizeLang(opts && opts.lang);
    var shortLbl = langShortLabel(lang);
    containerEl.setAttribute("data-lp-generic", generic ? "1" : "0");
    containerEl.setAttribute("data-lp-lang", lang);

    var ipaEls = containerEl.querySelectorAll(".lp-ipa");
    for (var i = 0; i < ipaEls.length; i++) {
      var el = ipaEls[i];
      if (el.getAttribute("data-lp-audio-ready") === "1") continue;
      var rawIpa = el.textContent.trim();
      var entry = lookupIpa(rawIpa, generic);
      var prevEl = el.previousElementSibling;
      var ctxText = "";
      if (prevEl && prevEl.classList && prevEl.classList.contains("lp-ex")) {
        ctxText = cleanPhrase(prevEl.textContent);
      }
      if (!entry && !ctxText) continue;

      el.setAttribute("data-lp-audio-ready", "1");
      el.setAttribute("data-lp-ipa", rawIpa);
      if (ctxText) el.setAttribute("data-lp-context", ctxText);
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute(
        "title",
        entry ? "Nghe phát âm chuẩn Anh-Anh (" + entry.fallback + ")" : "Nghe phát âm: " + ctxText
      );
      el.classList.add("lp-audio-chip");
      var ic = document.createElement("span");
      ic.className = "lp-ipa-icon";
      ic.innerHTML = SVG_SPEAKER;
      el.appendChild(ic);
    }

    var exEls = containerEl.querySelectorAll(".lp-ex");
    for (var j = 0; j < exEls.length; j++) {
      var ex = exEls[j];
      if (ex.getAttribute("data-lp-ex-ready") === "1") continue;
      if (ex.closest("del")) continue;
      var phrase = cleanPhrase(ex.textContent);
      if (!phrase || !/[a-zA-Z]{2,}/.test(phrase)) continue;

      ex.setAttribute("data-lp-ex-ready", "1");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lp-ex-speak";
      btn.setAttribute("data-lp-phrase", phrase);
      btn.setAttribute("title", "Nghe đọc ví dụ tiếng Anh (" + shortLbl + ")");
      btn.setAttribute("aria-label", "Nghe phát âm: " + phrase);
      btn.innerHTML = SVG_SPEAKER;
      if (ex.nextSibling) {
        ex.parentNode.insertBefore(btn, ex.nextSibling);
      } else {
        ex.parentNode.appendChild(btn);
      }
    }

    if (containerEl.getAttribute("data-lp-audio-bound") !== "1") {
      containerEl.setAttribute("data-lp-audio-bound", "1");
      containerEl.addEventListener("click", function (ev) {
        var curLang = containerEl.getAttribute("data-lp-lang") || "en-GB";
        var chip = ev.target.closest(".lp-audio-chip");
        if (chip && containerEl.contains(chip)) {
          ev.preventDefault();
          playIpa(chip.getAttribute("data-lp-ipa"), chip, chip.getAttribute("data-lp-context"), containerEl.getAttribute("data-lp-generic") === "1", curLang);
          return;
        }
        var spBtn = ev.target.closest(".lp-ex-speak");
        if (spBtn && containerEl.contains(spBtn)) {
          ev.preventDefault();
          playPhrase(spBtn.getAttribute("data-lp-phrase"), spBtn, curLang);
        }
      });
      containerEl.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        var curLang = containerEl.getAttribute("data-lp-lang") || "en-GB";
        var chip = ev.target.closest(".lp-audio-chip");
        if (chip && containerEl.contains(chip)) {
          ev.preventDefault();
          playIpa(chip.getAttribute("data-lp-ipa"), chip, chip.getAttribute("data-lp-context"), containerEl.getAttribute("data-lp-generic") === "1", curLang);
        }
      });
    }
  }

  function setContainerLang(containerEl, lang) {
    if (!containerEl) return;
    var norm = normalizeLang(lang);
    var shortLbl = langShortLabel(norm);
    containerEl.setAttribute("data-lp-lang", norm);
    var btns = containerEl.querySelectorAll(".lp-ex-speak");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("title", "Nghe đọc ví dụ tiếng Anh (" + shortLbl + ")");
    }
  }

  root.LPIpaAudio = {
    BASE_IPA_URL: BASE_IPA_URL,
    IPA_MAP: IPA_MAP,
    lookupIpa: lookupIpa,
    playIpa: playIpa,
    playPhrase: playPhrase,
    stop: stopPlayback,
    wrapIpaTextNodes: wrapIpaTextNodes,
    enhanceContainer: enhanceContainer,
    setContainerLang: setContainerLang
  };
})(window);
