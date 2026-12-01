/**
 * LinguaPath — Interactive HSK Lecture Audio Helper
 * Enhances <code>漢字</code> chips and <span class="hsk-py-tts" data-zh="..." data-py="..."> pills
 * inside HSK lecture blocks using window.HskTTS.
 */
(function (root) {
  "use strict";

  var SVG_SPEAKER =
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
    '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
    '</svg>';

  var activeEl = null;
  var playSeq = 0;

  function clearActive() {
    if (activeEl) {
      activeEl.classList.remove("hsk-audio-playing");
      activeEl = null;
    }
  }

  function stopPlayback() {
    playSeq++;
    clearActive();
    if (root.HskTTS && typeof root.HskTTS.stop === "function") {
      try { root.HskTTS.stop(); } catch (e) {}
    } else if ("speechSynthesis" in root) {
      try { root.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function extractZhAndPinyin(raw) {
    var text = String(raw || "").trim();
    if (!text) return { zh: "", py: "" };
    var py = "";
    var parenMatch = text.match(/[（(]([^()（）]+)[)）]/);
    if (parenMatch) {
      var inner = parenMatch[1].split(/[—\-–]/)[0].trim();
      if (/^[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s]+$/.test(inner)) {
        py = inner;
      }
    }
    var withoutParen = text.replace(/[（(][^()（）]*[A-Za-zÀ-ỹ][^()（）]*[)）]/g, " ");
    var zhParts = withoutParen.match(/[\u4e00-\u9fff，。！？、；：]+/g) || [];
    var zh = zhParts.join(" ").trim();
    return { zh: zh, py: py };
  }

  function speakEl(el, opts) {
    if (!el || el.closest("del")) return;
    if (activeEl === el && el.classList.contains("hsk-audio-playing")) {
      stopPlayback();
      return;
    }

    var dataZh = (el.getAttribute("data-zh") || "").trim();
    var dataPy = (el.getAttribute("data-py") || "").trim();
    var extracted = dataZh ? { zh: dataZh, py: dataPy } : extractZhAndPinyin(el.textContent || "");
    var zh = extracted.zh;
    var py = dataPy || extracted.py;
    if (!zh && !py) return;

    playSeq++;
    var mySeq = playSeq;
    clearActive();
    activeEl = el;
    el.classList.add("hsk-audio-playing");

    var rate = 0.96;
    if (opts && typeof opts.getRate === "function") {
      try { rate = Number(opts.getRate()) || 0.96; } catch (e) {}
    } else if (opts && opts.rate) {
      rate = Number(opts.rate) || 0.96;
    }

    var finish = function () {
      if (mySeq === playSeq && activeEl === el) {
        clearActive();
      }
    };

    var cjkCount = (zh.match(/[\u4e00-\u9fff]/g) || []).length;
    if (root.HskTTS && typeof root.HskTTS.speak === "function") {
      var speakOpts = { rate: rate };
      if (py && (cjkCount === 1 || el.classList.contains("hsk-py-tts"))) {
        speakOpts.pinyin = py;
      }
      try {
        var res = root.HskTTS.speak(zh || py, speakOpts);
        if (res && typeof res.then === "function") {
          res.then(finish, finish);
        } else {
          setTimeout(finish, 1800);
        }
      } catch (e) {
        finish();
      }
      return;
    }

    if ("speechSynthesis" in root && typeof root.SpeechSynthesisUtterance === "function" && zh) {
      try {
        root.speechSynthesis.cancel();
        var u = new root.SpeechSynthesisUtterance(zh);
        u.lang = "zh-CN";
        u.rate = rate;
        u.onend = finish;
        u.onerror = finish;
        root.speechSynthesis.speak(u);
      } catch (e) {
        finish();
      }
      return;
    }
    finish();
  }

  function isAbstractFormulaCode(txt) {
    var s = String(txt || "").trim();
    if (!s) return true;
    // Bỏ qua khung công thức trừu tượng chứa dấu +, …, /, hoặc biến giữ chỗ A/B/V/N/Adj/tiếng Việt
    if (/[+…]|\.\.\./.test(s)) return true;
    if (/(^|\s)(A|B|S|O|V\d?|N|Adj|Adv)(\s|$)/.test(s)) return true;
    return false;
  }

  function enhanceContainer(containerEl, opts) {
    if (!containerEl) return;
    containerEl._hskAudioOpts = opts || containerEl._hskAudioOpts || {};

    var codes = containerEl.querySelectorAll("code");
    for (var i = 0; i < codes.length; i++) {
      var cd = codes[i];
      if (cd.closest("del") || cd.closest(".no-tts")) continue;
      var txt = (cd.textContent || "").trim();
      if (!/[\u4e00-\u9fff]/.test(txt)) continue;
      if (isAbstractFormulaCode(txt)) {
        cd.classList.remove("zh-code-tts");
        cd.removeAttribute("role");
        cd.removeAttribute("tabindex");
        cd.removeAttribute("title");
        if (cd.hasAttribute("onclick")) cd.removeAttribute("onclick");
        if (cd.hasAttribute("onkeydown")) cd.removeAttribute("onkeydown");
        continue;
      }
      cd.classList.add("zh-code-tts");
      cd.setAttribute("role", "button");
      cd.setAttribute("tabindex", "0");
      if (!cd.getAttribute("title")) {
        cd.setAttribute("title", "Bấm để nghe phát âm tiếng Trung");
      }
      // Tránh kích hoạt kép với onclick inline cũ nếu có
      if (cd.hasAttribute("onclick")) cd.removeAttribute("onclick");
      if (cd.hasAttribute("onkeydown")) cd.removeAttribute("onkeydown");
    }

    var pyChips = containerEl.querySelectorAll(".hsk-py-tts");
    for (var j = 0; j < pyChips.length; j++) {
      var chip = pyChips[j];
      if (chip.closest("del")) continue;
      chip.setAttribute("role", "button");
      chip.setAttribute("tabindex", "0");
      if (!chip.getAttribute("title")) {
        chip.setAttribute("title", "Bấm để nghe mẫu phát âm & biến điệu");
      }
      if (!chip.querySelector(".hsk-py-ico")) {
        var ico = document.createElement("span");
        ico.className = "hsk-py-ico";
        ico.setAttribute("aria-hidden", "true");
        ico.innerHTML = SVG_SPEAKER;
        chip.appendChild(ico);
      }
    }

    if (containerEl.getAttribute("data-hsk-audio-bound") !== "1") {
      containerEl.setAttribute("data-hsk-audio-bound", "1");
      containerEl.addEventListener("click", function (ev) {
        var target = ev.target.closest("code.zh-code-tts, .hsk-py-tts");
        if (!target || !containerEl.contains(target) || target.closest("del")) return;
        ev.preventDefault();
        speakEl(target, containerEl._hskAudioOpts);
      });
      containerEl.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        var target = ev.target.closest("code.zh-code-tts, .hsk-py-tts");
        if (!target || !containerEl.contains(target) || target.closest("del")) return;
        ev.preventDefault();
        speakEl(target, containerEl._hskAudioOpts);
      });
    }
  }

  root.HskLectureAudio = {
    enhanceContainer: enhanceContainer,
    speakEl: speakEl,
    stop: stopPlayback,
    extractZhAndPinyin: extractZhAndPinyin
  };
})(window);
