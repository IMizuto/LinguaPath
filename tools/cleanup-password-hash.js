#!/usr/bin/env node
/**
 * LinguaPath - Công cụ dọn sạch passwordHash / authProof tồn đọng (legacy) trên Firebase RTDB.
 *
 * Đặc điểm an toàn (thuần Node.js chuẩn, KHÔNG cần cài firebase-admin / node_modules):
 *   1. Mặc định chạy chế độ DRY-RUN (chỉ kiểm tra và báo cáo, KHÔNG ghi/xóa).
 *   2. Khi có cờ --apply: TỰ ĐỘNG SAO LƯU toàn bộ study4_users + study4_auth ra file
 *      backup-YYYY-MM-DDTHH-MM-SS.json TRƯỚC KHI thực hiện bất kỳ thao tác ghi/xóa nào.
 *   3. Với mỗi bản ghi study4_users/<u> còn passwordHash hoặc authProof:
 *        - study4_auth/<u> chưa có passwordHash  -> di trú sang study4_auth/<u> (kèm readKey) rồi mới xóa ở study4_users/<u>
 *        - study4_auth/<u> đã có hash trùng khớp -> chỉ xóa ở study4_users/<u>
 *        - study4_auth/<u> có hash KHÁC (CONFLICT) -> GIỮ NGUYÊN để Admin xử lý thủ công, không khóa nhầm tài khoản
 *   4. Chỉ quét xóa đúng 2 trường ['passwordHash', 'authProof'] ở các nhánh cấu hình/tiến độ/yêu cầu
 *      (KHÔNG xóa các khóa thông thường như 'check' hay 'readKey' để bảo toàn 100% dữ liệu học).
 *
 * Cách dùng:
 *   node tools/cleanup-password-hash.js --key <serviceAccount.json>
 *   node tools/cleanup-password-hash.js --key <serviceAccount.json> --apply
 *   node tools/cleanup-password-hash.js --key <serviceAccount.json> --db https://study4-app-default-rtdb.firebaseio.com --apply --verbose
 */

"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DEFAULT_DB_URL = "https://study4-app-default-rtdb.firebaseio.com";
const SCRUB_FIELDS = ["passwordHash", "authProof"];
const SCAN_OTHER_ROOTS = ["study4_config", "study4_progress", "study4_reset_requests"];

function parseArgs(argv) {
  const out = {
    apply: false,
    key: "",
    db: DEFAULT_DB_URL,
    verbose: false,
    help: false,
    backupDir: process.cwd(),
    tokenUrl: ""
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--apply") out.apply = true;
    else if (a === "--verbose") out.verbose = true;
    else if (a === "--help" || a === "-h") out.help = true;
    else if (a === "--key") out.key = argv[++i] || "";
    else if (a === "--db") out.db = (argv[++i] || "").replace(/\/+$/, "");
    else if (a === "--backup-dir") out.backupDir = argv[++i] || process.cwd();
    else if (a === "--token-url") out.tokenUrl = argv[++i] || "";
    else {
      console.error(`Tham số không hợp lệ: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

function help() {
  console.log(`
LinguaPath — Dọn passwordHash / authProof legacy (0 thư viện ngoài)

  node tools/cleanup-password-hash.js --key <serviceAccount.json> [--db <url>] [--apply] [--verbose]

  --key         Đường dẫn file Service Account JSON (Firebase Console > Project settings > Service accounts)
  --db          URL Realtime Database (mặc định: ${DEFAULT_DB_URL})
  --apply       Thực sự ghi/xóa (tự tạo file backup-*.json TRƯỚC khi ghi). Bỏ qua = DRY-RUN.
  --backup-dir  Thư mục lưu file backup-*.json (mặc định: thư mục hiện tại)
  --verbose     In chi tiết từng tài khoản xử lý

Lưu ý bảo mật:
  - Giữ bí mật file serviceAccount.json và backup-*.json, KHÔNG đẩy lên GitHub.
  - Chỉ dán firebase-database.rules.json mới lên Firebase Console sau khi dòng "Còn sót passwordHash" = 0.
`);
}

function sha256Hex(str) {
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
}

function deriveReadKey(username, ph) {
  return sha256Hex(`lp-read|${username}|${ph}`);
}

function b64url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), "utf8");
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function getAccessToken(sa, tokenUrlOverride) {
  const tokenUri = tokenUrlOverride || sa.token_uri || "https://oauth2.googleapis.com/token";
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
    aud: tokenUri,
    iat: now,
    exp: now + 3600
  }));
  const signingInput = `${header}.${claimSet}`;
  const signature = crypto.createSign("RSA-SHA256").update(signingInput).sign(sa.private_key);
  const assertion = `${signingInput}.${b64url(signature)}`;

  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion
  }).toString();

  const res = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(`Không lấy được OAuth2 access_token (HTTP ${res.status}): ${JSON.stringify(data)}`);
  }
  return data.access_token;
}

function createRtdbClient(dbUrl, accessToken) {
  const base = dbUrl.replace(/\/+$/, "");
  async function req(nodePath, method, payload) {
    const cleanPath = String(nodePath || "").replace(/^\/+/, "");
    const url = `${base}/${cleanPath}.json?access_token=${encodeURIComponent(accessToken)}`;
    const init = { method: method || "GET" };
    if (payload !== undefined) {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(payload);
    }
    const res = await fetch(url, init);
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`RTDB ${method || "GET"} /${cleanPath} lỗi HTTP ${res.status}: ${text.slice(0, 200)}`);
    }
    return await res.json();
  }
  return {
    get: (p) => req(p, "GET"),
    patch: (p, obj) => req(p, "PATCH", obj),
    del: (p) => req(p, "DELETE")
  };
}

function findScrubPaths(node, prefix, out) {
  if (!node || typeof node !== "object" || Array.isArray(node)) return;
  for (const k of Object.keys(node)) {
    const child = node[k];
    const nextPath = prefix ? `${prefix}/${k}` : k;
    if (SCRUB_FIELDS.includes(k) && typeof child === "string") {
      out.push(nextPath);
    } else if (child && typeof child === "object") {
      findScrubPaths(child, nextPath, out);
    }
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help) { help(); process.exit(0); }
  if (!args.key) { help(); process.exit(2); }

  const sa = JSON.parse(fs.readFileSync(args.key, "utf8"));
  if (!sa.client_email || !sa.private_key) {
    throw new Error("File Service Account JSON thiếu client_email hoặc private_key.");
  }

  console.log(`\n=== LinguaPath Security Cleanup ${args.apply ? "[APPLY]" : "[DRY-RUN]"} ===`);
  console.log(`DB     : ${args.db}`);
  console.log(`Project: ${sa.project_id || "(unknown)"}\n`);

  const accessToken = await getAccessToken(sa, args.tokenUrl);
  const rtdb = createRtdbClient(args.db, accessToken);

  // Đọc nguyên trạng cả study4_users và study4_auth trước khi thực hiện bất kỳ thay đổi nào
  const [usersRaw, authRaw] = await Promise.all([
    rtdb.get("study4_users"),
    rtdb.get("study4_auth")
  ]);
  const users = (usersRaw && typeof usersRaw === "object") ? usersRaw : {};
  const authMap = (authRaw && typeof authRaw === "object") ? authRaw : {};
  const names = Object.keys(users);
  console.log(`study4_users: ${names.length} bản ghi | study4_auth: ${Object.keys(authMap).length} bản ghi\n`);

  // SAO LƯU TRƯỚC KHI APPLY
  if (args.apply) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    fs.mkdirSync(args.backupDir, { recursive: true });
    const backupPath = path.join(args.backupDir, `backup-rtdb-${stamp}.json`);
    fs.writeFileSync(backupPath, JSON.stringify({
      backedUpAt: new Date().toISOString(),
      databaseURL: args.db,
      study4_users: users,
      study4_auth: authMap
    }, null, 2), "utf8");
    console.log(`[BACKUP] Đã lưu bản sao lưu TRƯỚC KHI sửa tại: ${backupPath}\n`);
  }

  const report = { clean: [], migrated: [], alreadySecure: [], conflict: [], scrubbed: [], errors: [] };

  for (const u of names) {
    const rec = users[u];
    if (!rec || typeof rec !== "object") continue;
    const legacyPh = typeof rec.passwordHash === "string" ? rec.passwordHash : "";
    const hasAuthProof = Object.prototype.hasOwnProperty.call(rec, "authProof");

    if (!legacyPh && !hasAuthProof) {
      report.clean.push(u);
      continue;
    }

    try {
      const auth = (authMap[u] && typeof authMap[u] === "object") ? authMap[u] : {};
      const securePh = typeof auth.passwordHash === "string" ? auth.passwordHash : "";

      if (legacyPh && !securePh) {
        const readKey = auth.readKey || deriveReadKey(u, legacyPh);
        if (args.apply) {
          await rtdb.patch(`study4_auth/${u}`, {
            passwordHash: legacyPh,
            readKey,
            prevPh: legacyPh,
            updatedAt: Date.now()
          });
          await rtdb.patch(`study4_users/${u}`, { passwordHash: null, authProof: null });
        }
        report.migrated.push(u);
        if (args.verbose) console.log(`  [migrated] ${u}`);
      } else if (legacyPh && securePh && securePh === legacyPh) {
        if (args.apply) {
          await rtdb.patch(`study4_users/${u}`, { passwordHash: null, authProof: null });
        }
        report.alreadySecure.push(u);
        if (args.verbose) console.log(`  [clean-secure] ${u}`);
      } else if (legacyPh && securePh && securePh !== legacyPh) {
        report.conflict.push(u);
        console.log(`  [CONFLICT] ${u}: passwordHash công khai KHÁC study4_auth. Giữ nguyên để Admin reset thủ công.`);
      } else if (!legacyPh && hasAuthProof) {
        if (args.apply) {
          await rtdb.patch(`study4_users/${u}`, { authProof: null });
        }
        report.alreadySecure.push(u);
        if (args.verbose) console.log(`  [clean-authProof] ${u}`);
      }
    } catch (e) {
      report.errors.push(`${u}: ${e.message}`);
      console.error(`  [ERROR] ${u}: ${e.message}`);
    }
  }

  // Quét các nhánh khác chỉ cho đúng 2 trường passwordHash / authProof (tuyệt đối không đụng 'check' hay 'readKey')
  for (const root of SCAN_OTHER_ROOTS) {
    const val = await rtdb.get(root);
    if (!val || typeof val !== "object") continue;
    const hits = [];
    findScrubPaths(val, root, hits);
    if (hits.length) {
      console.log(`  [${root}] phát hiện ${hits.length} trường nhạy cảm (${SCRUB_FIELDS.join("/")})`);
      if (args.verbose) hits.forEach((h) => console.log(`      ${h}`));
      report.scrubbed.push(...hits);
      if (args.apply) {
        for (const h of hits) {
          await rtdb.del(h);
        }
      }
    }
  }

  // Đọc lại để xác minh
  const afterRaw = await rtdb.get("study4_users");
  const after = (afterRaw && typeof afterRaw === "object") ? afterRaw : {};
  const leftover = Object.keys(after).filter((u) => {
    const r = after[u];
    return r && typeof r === "object" && (
      typeof r.passwordHash === "string" || Object.prototype.hasOwnProperty.call(r, "authProof")
    );
  });

  console.log("\n=== KẾT QUẢ ===");
  console.log(`Sạch từ đầu                     : ${report.clean.length}`);
  console.log(`Đã di trú sang study4_auth      : ${report.migrated.length}`);
  console.log(`Đã có hash khớp / dọn authProof : ${report.alreadySecure.length}`);
  console.log(`CONFLICT (cần Admin reset tay)  : ${report.conflict.length}`);
  console.log(`Trường nhạy cảm ở nhánh khác    : ${report.scrubbed.length}`);
  console.log(`Lỗi                             : ${report.errors.length}`);
  console.log(`Còn sót trên study4_users       : ${leftover.length}${leftover.length ? " -> " + leftover.join(", ") : ""}`);

  if (!args.apply) {
    console.log("\n(DRY-RUN: chưa ghi/xóa gì. Chạy lại kèm --apply để thực thi và tự tạo backup.)");
  }
  process.exit((args.apply && leftover.length) || report.errors.length ? 1 : 0);
}

main().catch((e) => {
  console.error("Lỗi thực thi:", e && e.message ? e.message : e);
  process.exit(1);
});
