(function () {
  "use strict";

  const INACTIVITY_TIMEOUT_MS = 45000;
  const MANIFEST_URL = (function () {
    try {
      const cur = document.currentScript;
      if (cur && cur.src) {
        return new URL("packs/vocab-audio-manifest.json", cur.src).href;
      }
    } catch (e) {}
    return "./assets/packs/vocab-audio-manifest.json";
  })();

  let manifestPromise = null;
  let jobSeq = 0;
  const activeJobs = new Map();
  const jobListeners = new Map();
  const uiPrefsByCourse = {
    ielts: { accent: "us", tierId: "vt1" },
    toeic: { accent: "us" },
    hsk: {}
  };

  function nextJobId() {
    return "job_" + Date.now() + "_" + (++jobSeq);
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function notifyJob(key) {
    const state = activeJobs.get(key) || null;
    const set = jobListeners.get(key);
    if (!set || !set.size) return;
    set.forEach((fn) => {
      try { fn(state); } catch (e) {}
    });
  }

  function subscribeJob(key, fn) {
    if (!key || typeof fn !== "function") return function () {};
    let set = jobListeners.get(key);
    if (!set) {
      set = new Set();
      jobListeners.set(key, set);
    }
    set.add(fn);
    return function unsubscribe() {
      const cur = jobListeners.get(key);
      if (cur) {
        cur.delete(fn);
        if (!cur.size) jobListeners.delete(key);
      }
    };
  }

  async function getActiveWorker() {
    if (!navigator.serviceWorker) throw new Error("Trình duyệt chưa hỗ trợ lưu gói offline.");
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration || !registration.active) {
      throw new Error("Gói offline sẽ dùng được sau khi tải lại trang.");
    }
    return registration.active;
  }

  async function sendWorkerMessage(payload, progress) {
    const worker = await getActiveWorker();
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      let settled = false;
      let timer = null;

      function finish(result) {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        try { channel.port1.close(); } catch (e) {}
        if (result && result.error) reject(new Error(result.error));
        else resolve(result || {});
      }

      function armTimer() {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          finish({ error: "Quá thời gian chờ phản hồi khi tải gói offline. Hãy thử lại." });
        }, INACTIVITY_TIMEOUT_MS);
      }

      armTimer();
      channel.port1.onmessage = ({ data }) => {
        if (settled) return;
        armTimer();
        if (data && "done" in data && !("ready" in data) && !data.error) {
          if (typeof progress === "function") {
            try { progress(data); } catch (e) {}
          }
        } else {
          finish(data);
        }
      };

      worker.postMessage(payload, [channel.port2]);
    });
  }

  async function askWorker(pack, download, progress) {
    const res = await sendWorkerMessage({
      type: download ? "lp-download-offline" : "lp-status-offline",
      pack
    }, progress);
    return Boolean(res && res.ready);
  }

  function getPackStatus(pack) {
    return sendWorkerMessage({ type: "lp-status-offline", pack });
  }

  function downloadPack(pack, opts) {
    const o = opts || {};
    const payload = {
      type: "lp-download-offline",
      pack,
      concurrency: o.concurrency || 6,
      jobId: o.jobId || ""
    };
    if (typeof o.skipCached === "boolean") payload.skipCached = o.skipCached;
    if (typeof o.allowPartialFailures === "boolean") payload.allowPartialFailures = o.allowPartialFailures;
    return sendWorkerMessage(payload, o.onProgress);
  }

  function deletePack(pack) {
    return sendWorkerMessage({ type: "lp-delete-offline", pack });
  }

  function getUrlsStatus(urls) {
    return sendWorkerMessage({ type: "lp-status-urls", urls });
  }

  function downloadUrls(urls, opts) {
    const o = opts || {};
    return sendWorkerMessage({
      type: "lp-download-urls",
      urls,
      skipCached: o.skipCached !== false,
      concurrency: o.concurrency || 6,
      jobId: o.jobId || "",
      allowPartialFailures: Boolean(o.allowPartialFailures)
    }, o.onProgress);
  }

  function deleteUrls(urls) {
    return sendWorkerMessage({ type: "lp-delete-urls", urls });
  }

  async function cancelJob(jobId) {
    const id = String(jobId || "").trim();
    if (!id) return { ok: false };
    return sendWorkerMessage({ type: "lp-cancel-offline", jobId: id });
  }

  function loadAudioManifest(forceFresh) {
    if (!forceFresh && manifestPromise) return manifestPromise;
    const req = fetch(MANIFEST_URL, forceFresh ? { cache: "no-cache" } : undefined)
      .then((resp) => {
        if (!resp || !resp.ok) throw new Error("Không tải được danh mục âm thanh offline.");
        return resp.json();
      });
    manifestPromise = req.catch((err) => {
      if (manifestPromise === req) manifestPromise = null;
      throw err;
    });
    return manifestPromise;
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return "0 B";
    if (n < 1024) return Math.round(n) + " B";
    if (n < 1024 * 1024) return Math.round(n / 1024) + " KB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function runManagedJob(jobKey, runner, initialText) {
    const existing = activeJobs.get(jobKey);
    if (existing && existing.running) return existing.promise;

    const jobId = nextJobId();
    const state = {
      jobKey,
      jobId,
      running: true,
      cancelling: false,
      done: 0,
      total: 0,
      downloaded: 0,
      skipped: 0,
      failed: 0,
      pct: 0,
      text: initialText || "Đang chuẩn bị tải…",
      error: ""
    };
    activeJobs.set(jobKey, state);
    notifyJob(jobKey);

    const onProgress = (prog) => {
      const done = Number(prog && prog.done) || 0;
      const total = Number(prog && prog.total) || 0;
      const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
      state.done = done;
      state.total = total;
      state.downloaded = Number(prog && prog.downloaded) || 0;
      state.skipped = Number(prog && prog.skipped) || 0;
      state.failed = Number(prog && prog.failed) || 0;
      state.pct = pct;
      state.text = total >= 20
        ? ("Đã tải " + done + "/" + total + " tệp (" + pct + "%).")
        : ("Đã tải " + done + "/" + total + " tệp.");
      notifyJob(jobKey);
    };

    const promise = Promise.resolve()
      .then(() => runner(jobId, onProgress))
      .then((res) => {
        state.running = false;
        state.cancelling = false;
        state.pct = 100;
        if (res && typeof res.total === "number") {
          state.total = res.total;
          state.done = res.done || res.total;
        }
        state.result = res;
        notifyJob(jobKey);
        activeJobs.delete(jobKey);
        return res;
      })
      .catch((err) => {
        state.running = false;
        state.cancelling = false;
        state.error = (err && err.message) || "Không thể tải gói ngoại tuyến.";
        state.text = state.error;
        notifyJob(jobKey);
        activeJobs.delete(jobKey);
        throw err;
      });

    state.promise = promise;
    return promise;
  }

  function injectAudioUiStyles() {
    if (typeof document === "undefined" || document.getElementById("lpOfflineAudioUiCss")) return;
    const st = document.createElement("style");
    st.id = "lpOfflineAudioUiCss";
    st.textContent = `
      .lp-offline-actions { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }
      .lp-offline-subbtn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 32px; padding: 0 10px; border-radius: 999px; border: 1px solid var(--lg-hairline, var(--border)); background: var(--lg-wash, rgba(148,163,184,0.12)); color: var(--lg-ink, var(--text)); font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: background 0.15s ease, border-color 0.15s ease; }
      .lp-offline-subbtn:hover:not(:disabled) { border-color: var(--primary); }
      .lp-offline-subbtn.is-danger { color: #dc2626; border-color: rgba(220,38,38,0.32); background: rgba(220,38,38,0.08); }
      .lp-offline-subbtn.is-danger:hover:not(:disabled) { background: rgba(220,38,38,0.16); border-color: rgba(220,38,38,0.55); }
      html.dark .lp-offline-subbtn.is-danger { color: #fca5a5; border-color: rgba(248,113,113,0.38); background: rgba(239,68,68,0.14); }
      .lp-offline-subbtn:disabled { opacity: 0.55; cursor: wait; }

      .lp-oa-wrap { width: 100%; display: flex; flex-direction: column; gap: 10px; }
      .lp-oa-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .lp-oa-title { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 800; color: var(--lg-ink, var(--text)); }
      .lp-oa-accents { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .lp-oa-pill { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 32px; padding: 4px 11px; border-radius: 999px; border: 1px solid var(--lg-hairline, var(--border)); background: var(--lg-wash, var(--bg, transparent)); color: var(--lg-ink, var(--text)); font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s ease; }
      .lp-oa-pill:hover { border-color: var(--primary); }
      .lp-oa-pill.active { background: var(--primary); border-color: var(--primary); color: #fff; }
      .lp-oa-list { display: flex; flex-direction: column; gap: 8px; }
      .lp-oa-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--lg-hairline, var(--border)); background: var(--lg-wash, var(--bg, rgba(148,163,184,0.08))); flex-wrap: wrap; }
      .lp-oa-info { flex: 1 1 210px; min-width: 0; }
      .lp-oa-name { font-size: 13px; font-weight: 800; color: var(--lg-ink, var(--text)); line-height: 1.35; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .lp-oa-badge { font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: rgba(37,99,235,0.12); color: var(--primary); }
      .lp-oa-badge.is-ready { background: rgba(16,185,129,0.16); color: #059669; }
      html.dark .lp-oa-badge.is-ready { color: #34d399; }
      .lp-oa-status { font-size: 12px; color: var(--muted, var(--lg-ink-sub)); margin-top: 3px; line-height: 1.35; }
      .lp-oa-bar { width: 100%; height: 5px; border-radius: 999px; background: var(--lg-hairline, var(--border)); overflow: hidden; margin-top: 6px; display: none; }
      .lp-oa-bar.is-show { display: block; }
      .lp-oa-bar > i { display: block; height: 100%; width: 0%; background: var(--primary); transition: width 0.18s ease; }
      .lp-oa-ctrls { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }
      .lp-oa-select { min-height: 36px; padding: 4px 8px; border-radius: 10px; border: 1px solid var(--lg-hairline, var(--border)); background: var(--lg-surface, var(--card, var(--panel))); color: var(--lg-ink, var(--text)); font-family: inherit; font-size: 12px; font-weight: 700; max-width: 100%; }
      .lp-oa-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 36px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--lg-hairline, var(--border)); background: var(--lg-surface, var(--card, var(--panel))); color: var(--lg-ink, var(--text)); font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: all 0.15s ease; }
      .lp-oa-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
      .lp-oa-btn.is-primary { background: var(--primary); border-color: var(--primary); color: #fff; }
      .lp-oa-btn.is-primary:hover:not(:disabled) { filter: brightness(1.06); color: #fff; }
      .lp-oa-btn.is-ready { border-color: rgba(16,185,129,0.42); color: #059669; background: rgba(16,185,129,0.1); }
      html.dark .lp-oa-btn.is-ready { color: #34d399; }
      .lp-oa-btn.is-danger { border-color: rgba(220,38,38,0.35); color: #dc2626; background: rgba(220,38,38,0.08); }
      html.dark .lp-oa-btn.is-danger { color: #fca5a5; border-color: rgba(248,113,113,0.4); background: rgba(239,68,68,0.14); }
      .lp-oa-btn:disabled { opacity: 0.6; cursor: wait; }
      .lp-oa-note { font-size: 11.5px; color: var(--muted, var(--lg-ink-sub)); line-height: 1.45; }
      @media (max-width: 600px) {
        .lp-oa-row { flex-direction: column; align-items: stretch; gap: 8px; padding: 9px 10px; }
        .lp-oa-ctrls { width: 100%; justify-content: flex-start; }
        .lp-oa-btn, .lp-oa-select { min-height: 38px; }
      }
    `;
    document.head.appendChild(st);
  }

  function setupButton(button) {
    const pack = button.dataset.offlinePack;
    if (!pack || button.dataset.offlineBound) return;
    button.dataset.offlineBound = "1";
    injectAudioUiStyles();

    const labelEl = button.querySelector("[data-offline-label]") || button;
    const original = labelEl.textContent.trim();
    const compact = button.hasAttribute("data-offline-compact");
    const skipCachedAttr = button.getAttribute("data-offline-skip-cached");
    const cancellable = button.getAttribute("data-offline-cancellable") === "1";
    const deletable = button.getAttribute("data-offline-deletable") === "1";
    const host = button.closest("[data-offline-item]") || button.parentElement;
    const status = host ? host.querySelector("[data-offline-status]") : null;
    const defaultStatus = status ? status.textContent.trim() : "";

    let actionWrap = button.parentElement && button.parentElement.classList.contains("lp-offline-actions")
      ? button.parentElement
      : null;
    if ((cancellable || deletable) && !actionWrap && button.parentNode) {
      actionWrap = document.createElement("div");
      actionWrap.className = "lp-offline-actions";
      button.parentNode.insertBefore(actionWrap, button);
      actionWrap.appendChild(button);
    }

    let cancelBtn = null;
    let deleteBtn = null;
    let lastReadyInfo = null;

    if (cancellable && actionWrap) {
      cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "lp-offline-subbtn is-danger";
      cancelBtn.textContent = "Hủy";
      cancelBtn.style.display = "none";
      actionWrap.appendChild(cancelBtn);
      cancelBtn.addEventListener("click", () => {
        const cur = activeJobs.get(pack);
        if (!cur || !cur.running) return;
        cur.cancelling = true;
        cancelBtn.disabled = true;
        cancelBtn.textContent = "Đang hủy…";
        cancelJob(cur.jobId).catch(() => {});
      });
    }

    if (deletable && actionWrap) {
      deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "lp-offline-subbtn is-danger";
      deleteBtn.textContent = "Xóa";
      deleteBtn.style.display = "none";
      actionWrap.appendChild(deleteBtn);
      deleteBtn.addEventListener("click", async () => {
        if (!window.confirm("Xóa dữ liệu offline của gói này khỏi thiết bị?")) return;
        deleteBtn.disabled = true;
        button.disabled = true;
        try {
          await deletePack(pack);
          lastReadyInfo = { ready: false, cached: 0, total: 0, bytes: 0 };
          applyIdleState(lastReadyInfo);
          display(defaultStatus || "Đã xóa gói offline.");
        } catch (err) {
          display((err && err.message) || "Không thể xóa gói.");
        } finally {
          deleteBtn.disabled = false;
          button.disabled = false;
        }
      });
    }

    function display(text) {
      if (status) status.textContent = text;
      else if (window.S4UI) window.S4UI.toast("info", text);
    }

    function applyIdleState(res) {
      const ready = Boolean(res && res.ready);
      const cached = Number(res && res.cached) || 0;
      const total = Number(res && res.total) || 0;
      const bytes = Number(res && res.bytes) || 0;

      button.disabled = false;
      if (cancelBtn) {
        cancelBtn.style.display = "none";
        cancelBtn.disabled = false;
        cancelBtn.textContent = "Hủy";
      }
      if (deleteBtn) {
        deleteBtn.style.display = (ready || cached > 0) ? "inline-flex" : "none";
      }

      if (ready) {
        labelEl.textContent = compact ? "Cập nhật" : "Cập nhật gói đã lưu";
        button.classList.add("is-ready");
        if (bytes > 0) {
          display("Đã lưu sẵn offline (" + formatBytes(bytes) + ").");
        } else if (compact) {
          display("Đã lưu sẵn để mở offline.");
        }
      } else if (cached > 0 && total > 0) {
        labelEl.textContent = "Tải tiếp";
        button.classList.remove("is-ready");
        display("Đã lưu dở " + cached + "/" + total + " tệp — bấm để tải tiếp.");
      } else {
        labelEl.textContent = original;
        button.classList.remove("is-ready");
      }
    }

    function applyRunningState(jobState) {
      button.disabled = true;
      labelEl.textContent = jobState.total > 0 ? ("Đang tải " + jobState.pct + "%") : "Đang tải…";
      display(jobState.text || "Đang tải dữ liệu…");
      if (cancelBtn) {
        cancelBtn.style.display = "inline-flex";
        cancelBtn.disabled = Boolean(jobState.cancelling);
        cancelBtn.textContent = jobState.cancelling ? "Đang hủy…" : "Hủy";
      }
      if (deleteBtn) deleteBtn.style.display = "none";
    }

    subscribeJob(pack, (jobState) => {
      if (jobState && jobState.running) applyRunningState(jobState);
    });

    const curJob = activeJobs.get(pack);
    if (curJob && curJob.running) {
      applyRunningState(curJob);
    } else {
      getPackStatus(pack).then((res) => {
        lastReadyInfo = res;
        if (!activeJobs.get(pack)) applyIdleState(res);
      }).catch(() => {});
    }

    button.addEventListener("click", async () => {
      try {
        const res = await runManagedJob(pack, (jobId, onProgress) => {
          const dlOpts = { jobId, onProgress };
          if (skipCachedAttr === "1") dlOpts.skipCached = true;
          else if (skipCachedAttr === "0") dlOpts.skipCached = false;
          return downloadPack(pack, dlOpts);
        }, "Đang tải dữ liệu…");

        const fresh = await getPackStatus(pack).catch(() => res);
        lastReadyInfo = fresh;
        applyIdleState(fresh);
        if (!fresh || !fresh.bytes) {
          display(compact ? "Đã lưu sẵn để mở offline." : "Đã lưu nội dung để mở khi offline.");
        }
      } catch (error) {
        const fresh = await getPackStatus(pack).catch(() => lastReadyInfo);
        applyIdleState(fresh || {});
        display((error && error.message) || "Không thể tải gói ngoại tuyến.");
      }
    });
  }

  function svgDownloadIcon() {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  }

  function buildTopicUrlsByAccent(topicInfo, accent) {
    if (!topicInfo) return [];
    const set = new Set();
    const addArr = (arr) => {
      if (!Array.isArray(arr)) return;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i]) set.add(arr[i]);
      }
    };
    if (accent === "uk" || accent === "all") addArr(topicInfo.ukUrls);
    if (accent === "us" || accent === "all") addArr(topicInfo.usUrls);
    return Array.from(set);
  }

  function mountAudioManager(hostEl, config) {
    if (!hostEl || typeof document === "undefined") return;
    injectAudioUiStyles();

    if (typeof hostEl._lpAudioUnmount === "function") {
      try { hostEl._lpAudioUnmount(); } catch (e) {}
    }

    const cfg = config || {};
    const course = ["ielts", "toeic", "hsk"].includes(cfg.course) ? cfg.course : "ielts";
    const prefs = uiPrefsByCourse[course] || (uiPrefsByCourse[course] = { accent: "us" });
    if (course !== "hsk" && !["us", "uk", "all"].includes(prefs.accent)) prefs.accent = "us";
    if (course === "ielts" && !["vt1", "vt2", "vt3", "vt4"].includes(prefs.tierId)) prefs.tierId = "vt1";

    let unmounted = false;
    const unsubs = [];
    hostEl._lpAudioUnmount = function () {
      unmounted = true;
      while (unsubs.length) {
        const fn = unsubs.pop();
        try { fn(); } catch (e) {}
      }
    };

    function clearUnsubs() {
      while (unsubs.length) {
        const fn = unsubs.pop();
        try { fn(); } catch (e) {}
      }
    }

    hostEl.innerHTML = '<div class="lp-oa-wrap"><div class="lp-oa-status">Đang kiểm tra gói âm thanh offline…</div></div>';

    loadAudioManifest(false).then((manifest) => {
      if (unmounted) return;
      renderManager(manifest);
    }).catch(() => {
      if (unmounted) return;
      renderManager(null);
    });

    function renderManager(manifest) {
      if (unmounted) return;
      clearUnsubs();

      const accent = prefs.accent || "us";
      const wrap = document.createElement("div");
      wrap.className = "lp-oa-wrap";

      // Header + Accent Picker (IELTS & TOEIC)
      const head = document.createElement("div");
      head.className = "lp-oa-head";
      const titleText = course === "hsk" ? "Gói âm thanh HSK Offline" : "Tải âm thanh từ vựng Offline";
      head.innerHTML = '<div class="lp-oa-title">' + svgDownloadIcon() + "<span>" + escHtml(titleText) + "</span></div>";

      if (course === "ielts" || course === "toeic") {
        const srcSection = course === "ielts" ? (manifest && manifest.ielts) : (manifest && manifest.toeic);
        const usBytes = srcSection ? srcSection.usBytes : (course === "ielts" ? 46210744 : 9867264);
        const ukBytes = srcSection ? srcSection.ukBytes : (course === "ielts" ? 47930409 : 10465280);
        const allBytes = usBytes + ukBytes;
        const accBox = document.createElement("div");
        accBox.className = "lp-oa-accents";
        const accentOpts = [
          { id: "us", label: "Chỉ US (~" + formatBytes(usBytes) + ")" },
          { id: "uk", label: "Chỉ UK (~" + formatBytes(ukBytes) + ")" },
          { id: "all", label: "UK + US (~" + formatBytes(allBytes) + ")" }
        ];
        accentOpts.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "lp-oa-pill" + (accent === opt.id ? " active" : "");
          btn.textContent = opt.label;
          btn.addEventListener("click", () => {
            if (prefs.accent === opt.id) return;
            prefs.accent = opt.id;
            renderManager(manifest);
          });
          accBox.appendChild(btn);
        });
        head.appendChild(accBox);
      }
      wrap.appendChild(head);

      const listEl = document.createElement("div");
      listEl.className = "lp-oa-list";
      wrap.appendChild(listEl);

      function addRow(rowSpec) {
        const row = document.createElement("div");
        row.className = "lp-oa-row";
        const info = document.createElement("div");
        info.className = "lp-oa-info";

        const nameEl = document.createElement("div");
        nameEl.className = "lp-oa-name";
        const titleSpan = document.createElement("span");
        titleSpan.textContent = rowSpec.title;
        nameEl.appendChild(titleSpan);
        const badgeEl = document.createElement("span");
        badgeEl.className = "lp-oa-badge";
        badgeEl.textContent = rowSpec.sizeHint || "Đang kiểm tra…";
        nameEl.appendChild(badgeEl);
        info.appendChild(nameEl);

        const statusEl = document.createElement("div");
        statusEl.className = "lp-oa-status";
        statusEl.textContent = rowSpec.subtitle || "Đang kiểm tra bộ nhớ đệm…";
        info.appendChild(statusEl);

        const barEl = document.createElement("div");
        barEl.className = "lp-oa-bar";
        const fillEl = document.createElement("i");
        barEl.appendChild(fillEl);
        info.appendChild(barEl);

        row.appendChild(info);

        const ctrls = document.createElement("div");
        ctrls.className = "lp-oa-ctrls";
        if (rowSpec.selectEl) {
          ctrls.appendChild(rowSpec.selectEl);
        }

        const primaryBtn = document.createElement("button");
        primaryBtn.type = "button";
        primaryBtn.className = "lp-oa-btn is-primary";
        primaryBtn.textContent = rowSpec.downloadLabel || "Tải gói";
        ctrls.appendChild(primaryBtn);

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "lp-oa-btn is-danger";
        cancelBtn.textContent = "Hủy";
        cancelBtn.style.display = "none";
        ctrls.appendChild(cancelBtn);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "lp-oa-btn is-danger";
        deleteBtn.textContent = "Xóa";
        deleteBtn.style.display = "none";
        ctrls.appendChild(deleteBtn);

        row.appendChild(ctrls);
        listEl.appendChild(row);

        let lastStatus = null;

        function paintIdle(st) {
          if (unmounted) return;
          lastStatus = st || null;
          const ready = Boolean(st && st.ready);
          const cached = Number(st && st.cached) || 0;
          const total = Number(st && st.total) || 0;
          const bytes = Number(st && st.bytes) || 0;

          primaryBtn.disabled = false;
          cancelBtn.style.display = "none";
          cancelBtn.disabled = false;
          cancelBtn.textContent = "Hủy";
          barEl.classList.remove("is-show");
          fillEl.style.width = "0%";

          if (ready) {
            primaryBtn.className = "lp-oa-btn is-ready";
            primaryBtn.textContent = "Đã lưu";
            badgeEl.className = "lp-oa-badge is-ready";
            badgeEl.textContent = bytes > 0 ? formatBytes(bytes) : (total + " tệp");
            statusEl.textContent = "Đã lưu " + cached + "/" + total + " tệp" + (bytes > 0 ? " (" + formatBytes(bytes) + ")" : "") + " — sẵn sàng offline.";
            deleteBtn.style.display = "inline-flex";
            deleteBtn.disabled = false;
          } else if (cached > 0 && total > 0) {
            primaryBtn.className = "lp-oa-btn is-primary";
            primaryBtn.textContent = "Tải tiếp";
            badgeEl.className = "lp-oa-badge";
            badgeEl.textContent = cached + "/" + total;
            statusEl.textContent = "Đã lưu " + cached + "/" + total + " tệp" + (bytes > 0 ? " (" + formatBytes(bytes) + ")" : "") + " — bấm Tải tiếp để hoàn tất.";
            deleteBtn.style.display = "inline-flex";
            deleteBtn.disabled = false;
          } else {
            primaryBtn.className = "lp-oa-btn is-primary";
            primaryBtn.textContent = rowSpec.downloadLabel || "Tải gói";
            badgeEl.className = "lp-oa-badge";
            badgeEl.textContent = rowSpec.sizeHint || (total ? (total + " tệp") : "");
            statusEl.textContent = rowSpec.subtitle || "Chưa tải trên thiết bị này.";
            deleteBtn.style.display = "none";
          }
        }

        function paintRunning(jobState) {
          if (unmounted) return;
          primaryBtn.disabled = true;
          primaryBtn.className = "lp-oa-btn";
          primaryBtn.textContent = jobState.total > 0 ? ("Đang tải " + jobState.pct + "%") : "Đang tải…";
          cancelBtn.style.display = "inline-flex";
          cancelBtn.disabled = Boolean(jobState.cancelling);
          cancelBtn.textContent = jobState.cancelling ? "Đang hủy…" : "Hủy";
          deleteBtn.style.display = "none";
          barEl.classList.add("is-show");
          fillEl.style.width = (jobState.pct || 0) + "%";
          statusEl.textContent = jobState.text || "Đang tải dữ liệu…";
        }

        unsubs.push(subscribeJob(rowSpec.jobKey, (jobState) => {
          if (jobState && jobState.running) paintRunning(jobState);
        }));

        const curJob = activeJobs.get(rowSpec.jobKey);
        if (curJob && curJob.running) {
          paintRunning(curJob);
        } else {
          rowSpec.getStatus().then((st) => {
            if (!activeJobs.get(rowSpec.jobKey)) paintIdle(st);
          }).catch((err) => {
            if (!unmounted) {
              statusEl.textContent = (err && err.message) || rowSpec.subtitle || "Không kiểm tra được bộ nhớ đệm.";
            }
          });
        }

        primaryBtn.addEventListener("click", async () => {
          try {
            const res = await runManagedJob(rowSpec.jobKey, rowSpec.startDownload, "Đang tải dữ liệu…");
            const st = await rowSpec.getStatus().catch(() => res);
            paintIdle(st);
          } catch (err) {
            const st = await rowSpec.getStatus().catch(() => lastStatus);
            paintIdle(st);
            if (!unmounted && err && err.message) {
              statusEl.textContent = err.message;
            }
          }
        });

        cancelBtn.addEventListener("click", () => {
          const cur = activeJobs.get(rowSpec.jobKey);
          if (!cur || !cur.running) return;
          cur.cancelling = true;
          cancelBtn.disabled = true;
          cancelBtn.textContent = "Đang hủy…";
          cancelJob(cur.jobId).catch(() => {});
        });

        deleteBtn.addEventListener("click", async () => {
          if (!window.confirm("Xóa gói âm thanh/dữ liệu này khỏi bộ nhớ offline?")) return;
          deleteBtn.disabled = true;
          primaryBtn.disabled = true;
          try {
            await rowSpec.deleteItems();
            const st = await rowSpec.getStatus().catch(() => ({ ready: false, cached: 0, total: 0, bytes: 0 }));
            paintIdle(st);
          } catch (err) {
            if (!unmounted) statusEl.textContent = (err && err.message) || "Không thể xóa dữ liệu.";
            deleteBtn.disabled = false;
            primaryBtn.disabled = false;
          }
        });
      }

      if (course === "ielts") {
        const topicInfo = typeof cfg.getTopicInfo === "function" ? cfg.getTopicInfo() : null;
        const topicUrls = buildTopicUrlsByAccent(topicInfo, accent);
        if (topicInfo && topicUrls.length) {
          const topicJobKey = "urls:ielts_topic:" + (topicInfo.key || "cur") + ":" + accent;
          addRow({
            jobKey: topicJobKey,
            title: "Chủ đề đang học: " + topicInfo.label,
            sizeHint: topicUrls.length + " tệp (~1–4 MB)",
            subtitle: "Chỉ tải âm thanh của chủ đề hiện tại (" + accent.toUpperCase() + ")",
            downloadLabel: "Tải chủ đề",
            getStatus: () => getUrlsStatus(topicUrls),
            startDownload: (jobId, onProgress) => downloadUrls(topicUrls, { jobId, skipCached: true, concurrency: 6, onProgress }),
            deleteItems: () => deleteUrls(topicUrls)
          });
        }

        addRow({
          jobKey: "ielts_vocab",
          title: "Trang & Dữ liệu IELTS + 55 âm IPA",
          sizeHint: "~3.0 MB",
          subtitle: "Mở trang học từ vựng IELTS & bảng IPA khi không có mạng",
          downloadLabel: "Tải dữ liệu",
          getStatus: () => getPackStatus("ielts_vocab"),
          startDownload: (jobId, onProgress) => downloadPack("ielts_vocab", { jobId, skipCached: true, onProgress }),
          deleteItems: () => deletePack("ielts_vocab")
        });

        const tiersObj = (manifest && manifest.ielts && manifest.ielts.tiers) || {};
        const tierOrder = ["vt1", "vt2", "vt3", "vt4"];
        const selectEl = document.createElement("select");
        selectEl.className = "lp-oa-select";
        selectEl.setAttribute("aria-label", "Chọn tầng từ vựng IELTS");
        tierOrder.forEach((tid) => {
          const t = tiersObj[tid];
          const bytes = t
            ? (accent === "uk" ? t.ukBytes : accent === "us" ? t.usBytes : (t.ukBytes + t.usBytes))
            : 0;
          const op = document.createElement("option");
          op.value = tid;
          op.textContent = (t ? t.short : tid.toUpperCase()) + (bytes ? (" • " + formatBytes(bytes)) : "");
          if (tid === prefs.tierId) op.selected = true;
          selectEl.appendChild(op);
        });
        selectEl.addEventListener("change", () => {
          prefs.tierId = selectEl.value;
          renderManager(manifest);
        });

        const selTier = tiersObj[prefs.tierId];
        const tierBytes = selTier
          ? (accent === "uk" ? selTier.ukBytes : accent === "us" ? selTier.usBytes : (selTier.ukBytes + selTier.usBytes))
          : 0;
        const tierPack = "ielts_audio_tier:" + prefs.tierId + ":" + accent;
        addRow({
          jobKey: tierPack,
          title: "Tải theo Tầng IELTS",
          sizeHint: tierBytes ? formatBytes(tierBytes) : "Theo tầng",
          subtitle: selTier ? selTier.title : "Chọn tầng band điểm muốn tải trước",
          selectEl,
          downloadLabel: "Tải tầng",
          getStatus: () => getPackStatus(tierPack),
          startDownload: (jobId, onProgress) => downloadPack(tierPack, { jobId, skipCached: true, onProgress }),
          deleteItems: () => deletePack(tierPack)
        });

        const ieltsSec = manifest && manifest.ielts;
        const fullBytes = ieltsSec
          ? (accent === "uk" ? ieltsSec.ukBytes : accent === "us" ? ieltsSec.usBytes : (ieltsSec.ukBytes + ieltsSec.usBytes))
          : 0;
        const fullCount = ieltsSec
          ? (accent === "uk" ? ieltsSec.ukCount : accent === "us" ? ieltsSec.usCount : (ieltsSec.ukCount + ieltsSec.usCount))
          : (accent === "all" ? 4169 : 2084);
        const fullPack = "ielts_audio_" + accent;
        addRow({
          jobKey: fullPack,
          title: "Toàn bộ âm thanh IELTS (" + (accent === "all" ? "UK + US" : accent.toUpperCase()) + ")",
          sizeHint: fullBytes ? formatBytes(fullBytes) : (fullCount + " tệp"),
          subtitle: fullCount + " tệp MP3 phát âm chuẩn (đủ 2.206 từ IELTS)",
          downloadLabel: "Tải toàn bộ",
          getStatus: () => getPackStatus(fullPack),
          startDownload: (jobId, onProgress) => downloadPack(fullPack, { jobId, skipCached: true, onProgress }),
          deleteItems: () => deletePack(fullPack)
        });

        const note = document.createElement("div");
        note.className = "lp-oa-note";
        note.textContent = "Mẹo tiết kiệm dung lượng: Nên tải riêng giọng US (~44.1 MB) hoặc từng chủ đề đang học; nếu thiếu 1 giọng lúc tắt mạng, máy sẽ tự dùng giọng đã lưu hoặc TTS thiết bị.";
        wrap.appendChild(note);
      } else if (course === "toeic") {
        addRow({
          jobKey: "toeic",
          title: "Gói dữ liệu TOEIC 0–990",
          sizeHint: "Văn bản & bài tập",
          subtitle: "Lưu 3.470 từ vựng SRS, 56 chuyên đề ngữ pháp & danh mục ETS",
          downloadLabel: "Tải dữ liệu",
          getStatus: () => getPackStatus("toeic"),
          startDownload: (jobId, onProgress) => downloadPack("toeic", { jobId, skipCached: true, onProgress }),
          deleteItems: () => deletePack("toeic")
        });

        const toeicSec = manifest && manifest.toeic;
        const tBytes = toeicSec
          ? (accent === "uk" ? toeicSec.ukBytes : accent === "us" ? toeicSec.usBytes : (toeicSec.ukBytes + toeicSec.usBytes))
          : 0;
        const tCount = toeicSec
          ? (accent === "uk" ? toeicSec.ukCount : accent === "us" ? toeicSec.usCount : (toeicSec.ukCount + toeicSec.usCount))
          : (accent === "all" ? 794 : 397);
        const toeicAudioPack = "toeic_audio_" + accent;
        addRow({
          jobKey: toeicAudioPack,
          title: "Âm thanh MP3 TOEIC có sẵn (397 từ chuẩn)",
          sizeHint: tBytes ? formatBytes(tBytes) : (tCount + " tệp"),
          subtitle: tCount + " tệp MP3 cục bộ chia sẻ từ kho IELTS",
          downloadLabel: "Tải âm thanh",
          getStatus: () => getPackStatus(toeicAudioPack),
          startDownload: (jobId, onProgress) => downloadPack(toeicAudioPack, { jobId, skipCached: true, onProgress }),
          deleteItems: () => deletePack(toeicAudioPack)
        });

        const note = document.createElement("div");
        note.className = "lp-oa-note";
        note.textContent = "Gói MP3 hiện phủ 397 từ TOEIC có thu âm cục bộ. Các từ còn lại sẽ phát bằng giọng đọc (TTS) có sẵn trên thiết bị khi mất mạng.";
        wrap.appendChild(note);
      } else {
        addRow({
          jobKey: "hsk",
          title: "Gói dữ liệu HSK & Pinyin cốt lõi",
          sizeHint: "Văn bản & SRS",
          subtitle: "Lưu 5.211+ từ HSK 1–6 & 3.0, bài giảng thanh điệu & đề thi thử",
          downloadLabel: "Tải dữ liệu",
          getStatus: () => getPackStatus("hsk"),
          startDownload: (jobId, onProgress) => downloadPack("hsk", { jobId, skipCached: true, onProgress }),
          deleteItems: () => deletePack("hsk")
        });

        const hskSec = manifest && manifest.hsk;
        const hCount = hskSec ? hskSec.count : 1036;
        const hBytes = hskSec ? hskSec.estimatedBytes : 1036 * 12 * 1024;
        addRow({
          jobKey: "hsk_audio_pinyin",
          title: "Âm thanh Pinyin Bắc Kinh chuẩn (" + hCount + " âm tiết)",
          sizeHint: "~" + formatBytes(hBytes),
          subtitle: "Tải trọn bộ MP3 âm tiết Pinyin chuẩn để nghe không cần mạng",
          downloadLabel: "Tải Pinyin MP3",
          getStatus: () => getPackStatus("hsk_audio_pinyin"),
          startDownload: (jobId, onProgress) => downloadPack("hsk_audio_pinyin", { jobId, skipCached: true, allowPartialFailures: true, onProgress }),
          deleteItems: () => deletePack("hsk_audio_pinyin")
        });

        const note = document.createElement("div");
        note.className = "lp-oa-note";
        note.textContent = "Sau khi tải gói Pinyin MP3, mọi âm tiết thanh điệu & từ đơn HSK đều phát âm chuẩn Bắc Kinh ngay cả khi tắt mạng.";
        wrap.appendChild(note);
      }

      hostEl.innerHTML = "";
      hostEl.appendChild(wrap);
    }
  }

  window.LinguaPathOffline = {
    setupButton,
    askWorker,
    getPackStatus,
    downloadPack,
    deletePack,
    getUrlsStatus,
    downloadUrls,
    deleteUrls,
    cancelJob,
    loadAudioManifest,
    formatBytes,
    mountAudioManager
  };
  document.querySelectorAll("[data-offline-pack]").forEach(setupButton);
})();
