# Đợt 5 — Vận hành bảo mật LinguaPath

## 1. Biến, secret và binding

| Tên | Nơi cấu hình | Giá trị hoặc mục đích |
| --- | --- | --- |
| `REQUIRE_ORIGIN` | Wrangler `vars` | `"true"` ở production và dev. |
| `ALLOW_LOCAL_ORIGINS` | Wrangler `vars` | `"false"` ở production, `"true"` trong `env.dev`. |
| `AI` | Workers AI binding | Phục vụ STT và làm backend dự phòng cho LLM. |
| `GEMINI_API_KEY` | Worker Secret | `<GEMINI_API_KEY>`. Tùy chọn khi dùng Workers AI cho LLM. |
| `JUDGE_PASSKEY` | Worker Secret | `<JUDGE_PASSKEY>`. Dùng giá trị ngẫu nhiên đủ dài và chia sẻ riêng với giám khảo. |
| `WS_TICKET_SECRET` | Worker Secret | `<WS_TICKET_SECRET>`. Dùng giá trị ngẫu nhiên độc lập với passkey. Khi bỏ trống, Worker dùng khóa ký dẫn xuất riêng từ passkey. |
| `LP_TICKETS` | Workers KV binding tùy chọn | `<KV_NAMESPACE_ID>`. Dùng namespace riêng cho từng môi trường. |
| `RATE_LIMITER` | Workers Rate Limiting binding tùy chọn | `<RATE_LIMIT_NAMESPACE_ID>` là số nguyên dương dạng chuỗi, riêng cho từng môi trường. |
| `FB_WEB_API_KEY` | Google Cloud Credentials và ô Web API Key trong ứng dụng | `<FIREBASE_WEB_API_KEY>`. Giới hạn HTTP referrer và API như mục 4. |

## 2. Cloudflare Dashboard (Free)

**Custom WAF Rules và Rate Limiting Rules của zone chỉ áp dụng sau khi gắn Worker vào Custom Domain hoặc Route trong Cloudflare Zone. Địa chỉ mặc định `*.workers.dev` nằm ngoài phạm vi các rule này.** Giữ `workers_dev: true` đến khi client chuyển sang host mới, sau đó đặt `workers_dev: false`. Tắt preview URL nếu chỉ muốn nhận lưu lượng qua zone. [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [Custom WAF Rules](https://developers.cloudflare.com/waf/custom-rules/)

Tạo tối đa năm Custom Rules dưới **Security → Security rules** với hành động **Block**. Thay `ai.example.com` bằng host chuyên dụng của `linguapath-ai-proxy`. Dùng `/` cho healthcheck và cho phép đường dẫn riêng `/linguapath-ai-proxy` khi chuyển URL gọi AI. Với Route dùng chung hostname, giới hạn các rule theo đường dẫn Worker để tránh áp dụng cho ứng dụng khác.

**1. Chặn phương thức ngoài hợp đồng API**

```text
(http.host eq "ai.example.com" and not http.request.method in {"GET" "POST" "OPTIONS"})
```

**2. Chặn đường dẫn ngoài API trên host chuyên dụng**

```text
(http.host eq "ai.example.com" and not http.request.uri.path in {"/" "/linguapath-ai-proxy"})
```

**3. Yêu cầu Origin cho POST, preflight và WebSocket**

```text
(http.host eq "ai.example.com"
  and (http.request.method in {"POST" "OPTIONS"} or lower(http.request.headers["upgrade"][0]) eq "websocket")
  and not any(http.request.headers["origin"][*] ne ""))
```

**4. Chặn Origin ngoài allowlist production**

```text
(http.host eq "ai.example.com"
  and any(http.request.headers["origin"][*] ne "")
  and not any(http.request.headers["origin"][*] in {"https://imizuto.github.io" "https://appassets.androidplatform.net"}))
```

**5. Chặn POST thiếu Content-Type JSON**

```text
(http.host eq "ai.example.com" and http.request.method eq "POST"
  and not (lower(http.request.headers["content-type"][0]) eq "application/json"
    or starts_with(lower(http.request.headers["content-type"][0]), "application/json;")))
```

**Một Rate Limiting Rule Free.** Chuyển URL proxy của các client sang đường dẫn riêng trước khi bật rule. Gói Free cho dùng trường Path trong biểu thức, nên chọn đường dẫn chưa được ứng dụng khác trong zone sử dụng. Đặt đặc tính **IP**, ngưỡng **60 yêu cầu / 10 giây**, hành động **Block** trong **10 giây**. [Rate Limiting Rules](https://developers.cloudflare.com/waf/rate-limiting-rules/)

```text
(http.request.uri.path eq "/linguapath-ai-proxy")
```

- **Workers KV.** Tạo namespace trong **Storage & databases → KV** rồi thêm binding `LP_TICKETS` theo mẫu trong `wrangler.jsonc`. Worker đánh dấu vé đã dùng với `expirationTtl >= 60`. KV đồng bộ bất nhất tạm thời giữa các vị trí, vì vậy chỉ bổ sung khả năng phát hiện phát lại liên isolate. [Workers KV](https://developers.cloudflare.com/kv/concepts/how-kv-works/)
- **Turnstile tùy chọn.** Nếu cần bảo vệ thêm luồng công khai, triển khai widget trên client và xác minh token bằng Siteverify ở Worker. Giữ `<TURNSTILE_SECRET>` trong Worker Secrets. Bật sau khi client Web và Android đã hỗ trợ gửi token. [Xác minh Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

## 3. Wrangler và xoay secret

Các lệnh dưới đây dành cho người vận hành có quyền triển khai. Chạy từ `cloudflare-worker/` và nhập giá trị trong lời nhắc tương tác của Wrangler.

```sh
wrangler secret put GEMINI_API_KEY
wrangler secret put JUDGE_PASSKEY
wrangler secret put WS_TICKET_SECRET
wrangler deploy --dry-run
```

Mặc định dùng cấu hình production. Dùng `wrangler dev --env dev` cho cấu hình localhost, và thêm `--env dev` nếu cần đặt secret cho Worker dev đã tách riêng. Kiểm tra dự án và môi trường đích trước mỗi lần ghi. `wrangler secret put` tạo và triển khai version ngay. `wrangler deploy --dry-run` chỉ kiểm tra cấu hình và đóng gói. [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/) · [Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

Để xoay khóa Gemini mà vẫn phục vụ người dùng, tạo khóa mới trong khi khóa cũ còn hiệu lực. Dùng `wrangler versions secret put GEMINI_API_KEY`, đưa version mới vào `wrangler versions deploy` theo từng phần lưu lượng, rồi thu hồi khóa cũ sau khi version mới nhận toàn bộ lưu lượng và hoạt động ổn định. Với `JUDGE_PASSKEY` hoặc `WS_TICKET_SECRET`, phối hợp một lần chuyển cho toàn bộ Worker và cập nhật passkey phía giám khảo. Worker chỉ chấp nhận bộ khóa hiện tại, nên phiên kết nối mới cần xin vé mới sau khi chuyển. Có thể tạm dừng cấp vé cho giám khảo trong 60 giây trước khi xoay để vé cũ hết hạn, trong khi luồng công khai vẫn hoạt động. [Gradual deployments](https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/)

## 4. Chính sách Zero-PII & Khóa cứng Firebase cũ

Dự án vận hành theo kiến trúc **Zero-PII / Local-First** (tuân thủ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15):

- **Không sử dụng Firebase Auth / Realtime Database:** tệp `firebase-database.rules.json` luôn khóa cứng `".read": false, ".write": false`.
- **Kiểm tra tự động:** chạy `node tools/verify-firebase-rules.mjs` để xác nhận Rules luôn khóa `false/false` và `auth.js` không chứa URL RTDB hay stub đăng nhập/quản trị cũ.
- **Đồng bộ đám mây tùy chọn (E2EE):** tiến độ học lưu cục bộ trong `localStorage` / `IndexedDB` (hỗ trợ xuất/nhập JSON). Khi người dùng chủ động bật Đồng bộ Tự động, trình duyệt mã hóa đầu-cuối (`AES-256-GCM` + `HKDF-SHA-256` + gzip) trước khi gửi lên Worker `cloudflare-worker-sync` lưu trên Cloudflare D1 (`vaults`). Máy chủ không giữ khóa giải mã và không lưu IP thô.
- **Công cụ đã loại bỏ:** script dọn `passwordHash` cũ (`tools/cleanup-password-hash.js`) đã được xóa vì không còn RTDB tài khoản.

## 5. Triển khai và hoàn tác Cloudflare Workers

### Thứ tự triển khai

1. Kiểm tra trước khi phát hành: chạy bộ test (`node --test cloudflare-worker/ai-proxy-worker.test.mjs cloudflare-worker-sync/sync-worker.test.mjs`) và `wrangler deploy --dry-run` trong từng thư mục Worker.
2. **`linguapath-ai-proxy` (`cloudflare-worker/`):** cấu hình secret `GEMINI_API_KEY`, `JUDGE_PASSKEY` (và tùy chọn `WS_TICKET_SECRET`), giữ `REQUIRE_JUDGE_PASSKEY="true"`, `observability.enabled=false`, rồi chạy `wrangler deploy` khi có lệnh phát hành.
3. **`linguapath-sync` (`cloudflare-worker-sync/`):** đảm bảo bảng D1 theo `schema.sql` đã tồn tại, kiểm tra `RETENTION_DAYS` và cron dọn vault quá hạn (`0 3 * * *`), có thể bật thêm binding `RATE_LIMITER` trong `wrangler.jsonc` khi tải cộng đồng tăng.
4. Khi cập nhật mã frontend (`auth.js`, `assets/lp-sync.js`, `assets/lp-library-parsers.js`), nâng phiên bản `CACHE_NAME` trong `sw.js` và query `?v=` tương ứng để trình duyệt nhận bản mới sạch.

### Hoàn tác

1. Khôi phục phiên bản Worker trước đó trong **Workers & Pages → Deployments** (hoặc `wrangler rollback`). Nếu lỗi bắt đầu từ quy tắc zone mới, tắt rule vừa thêm và giữ tuyến phục vụ đang hoạt động.
2. Khôi phục bản client GitHub Pages / gói Android tương ứng và tăng `CACHE_NAME` của `sw.js` để client tự tải lại bản ổn định.
