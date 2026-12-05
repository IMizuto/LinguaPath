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

## 4. Firebase Console và Google Cloud Console

1. Trong **Firebase → Authentication → Sign-in method**, bật **Email/Password**. Tạo hoặc chọn tài khoản quản trị rồi sao chép UID ở **Users**.
2. Trong **Realtime Database → Data**, đặt `study4_admins/<UID_ADMIN>` bằng boolean `true`. Rules đặt cả `.read` và `.write` của nhánh này thành `false`. Quản lý bằng Firebase Console hoặc Admin SDK có quyền quản trị.
3. Trong **Google Cloud → APIs & Services → Credentials**, chọn Web API key dùng riêng cho Admin. Đặt **Application restrictions → Websites (HTTP referrers)** cho `https://imizuto.github.io` và `https://imizuto.github.io/*`, cùng `https://appassets.androidplatform.net` và `https://appassets.androidplatform.net/*` nếu quản trị qua Android. Tránh giới hạn tới một đường dẫn GitHub Pages vì trình duyệt có thể chỉ gửi origin. Dùng khóa dev riêng nếu cần localhost. Giới hạn **API restrictions** vào **Identity Toolkit API** (`identitytoolkit.googleapis.com`) và **Token Service API** (`securetoken.googleapis.com`), rồi xác minh cả đăng nhập lẫn làm mới ID token trên môi trường thử nghiệm. [Firebase API keys](https://firebase.google.com/docs/projects/api-keys) · [Giới hạn HTTP referrer](https://docs.cloud.google.com/api-keys/docs/add-restrictions-api-keys)

### Tám ca Rules Simulator

Dùng **Realtime Database → Rules → Rules Playground** trong dự án thử nghiệm. Nạp Rules đang sửa và dữ liệu mẫu trong bảng. `uid_admin_test` có boolean `true` trong `study4_admins`, `uid_other_test` chưa được cấp quyền. Với bài **write**, nhập JSON làm giá trị mới tại đúng đường dẫn. Simulator chỉ trả kết quả cho phép hoặc từ chối. Để đổi trạng thái dữ liệu trước một ca, cập nhật fixture trong dự án thử nghiệm. [Firebase Rules Playground](https://firebase.google.com/docs/rules/simulator)

| # | Thao tác và đường dẫn | Dữ liệu mẫu và kết quả |
| --- | --- | --- |
| 1 | Read `/study4_users` | `uid_admin_test` được phép. Khách và `uid_other_test` bị từ chối. |
| 2 | Read `/study4_auth/demo_student/check/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa` | Khách được phép nếu `study4_auth/demo_student/passwordHash` là chuỗi `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`. Phản hồi được phép ngay cả khi nút `check` trả về `null`. |
| 3 | Write `/study4_auth/demo_new` | Khi cả `study4_auth/demo_new` lẫn `study4_users/demo_new` chưa tồn tại, khách gửi `{"passwordHash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","readKey":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","updatedAt":1730000000000}` được phép. |
| 4 | Write `/study4_config` | Gửi `{"bankCode":"MB","bankAccount":"000000","bankOwner":"TAI KHOAN MAU","adminVerified":true,"updatedBy":"admin","updatedAt":"2026-12-05T00:00:00.000Z"}`. `uid_admin_test` được phép, `uid_other_test` bị từ chối. |
| 5 | Write `/study4_users/demo_student/status` | Hồ sơ mẫu đang `active`. Ghi `"blocked"` với `uid_admin_test` được phép, với khách bị từ chối. |
| 6 | Write `/study4_reset_requests/demo_student` | Khách gửi `{"username":"demo_student","claimedDisplayName":"Học viên mẫu","requestedAt":"2026-12-05T00:00:00.000Z"}`. Khi nút trống thì được phép. Khi nút đã có yêu cầu thì bị từ chối. |
| 7 | Read `/study4_progress_priv/demo_student/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb` | Khách được phép nếu `study4_auth/demo_student/readKey` đúng bằng chuỗi `bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb`. Nếu `readKey` trong dữ liệu mẫu đổi thì bị từ chối. |
| 8 | Write `/study4_write_proof/admin` | Ghi chuỗi `"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\|1730000000000_Lab1"` khi giá trị hiện tại khác chuỗi mẫu. `uid_admin_test` được phép, khách bị từ chối. |

Dùng Realtime Database Emulator cho thao tác PATCH đa đường dẫn của học viên. Kiểm tra ghi hồ sơ và tiến độ trong cùng lần cập nhật với `study4_write_proof/<username>`, cùng việc dọn `study4_progress/<username>` khi chuyển dữ liệu cũ. Trước khi bật App Check enforcement, kiểm tra số liệu và xác nhận tất cả client cần đồng bộ đã gửi token hợp lệ. Đợt 5B sẽ chuyển học viên sang Firebase Auth và chuyển mẫu prompt của proxy AI về máy chủ. [Realtime Database Emulator](https://firebase.google.com/docs/emulator-suite/connect_rtdb) · [App Check](https://firebase.google.com/docs/app-check)

## 5. Triển khai và hoàn tác

### Thứ tự bắt buộc

1. Chuẩn bị `auth.js` cùng `s4-whisper.js` và service worker `v170`. Lưu bản Rules, cấu hình zone và ID phiên bản Worker đang hoạt động. Đối chiếu hồ sơ cũ còn trường xác thực bằng quy trình di trú đã được cấp quyền trước khi cắt sang rules mới.
2. Đưa bản client lên GitHub Pages. Xác nhận Web đã nhận `auth.js` mới và Android tải đúng bản client của kênh phát hành. Dành khoảng bảo trì cho thao tác ghi quản trị giữa lúc client mới lên và lúc Rules mới có hiệu lực.
3. Xác minh UID tài khoản Firebase Admin có `study4_admins/<UID_ADMIN>: true` và mở được cả **Quản lý học viên** lẫn **Cài đặt & QR Donate**.
4. Sau khi ca kiểm tra Rules Playground và Emulator đạt, publish `firebase-database.rules.json`. Xác minh luồng đăng nhập, đồng bộ học viên và thao tác Admin theo checklist phát hành.
5. Người vận hành chạy `wrangler deploy` sau khi dry-run thành công. Theo dõi lỗi và `requestId` trong Workers Logs, đồng thời kiểm tra POST từ GitHub Pages, STT Android và kết nối lại WebSocket trong môi trường thử nghiệm.

### Hoàn tác

1. Khôi phục Worker version đã lưu trong **Workers & Pages → Deployments**. Nếu lỗi bắt đầu từ quy tắc zone mới, tắt rule vừa thêm và giữ đường dẫn phục vụ đang hoạt động.
2. Nếu cần lùi Rules, tạm dừng thao tác quản trị và khôi phục bản Rules đã lưu trong Firebase Console. Xác minh UID và dùng môi trường thử nghiệm để kiểm tra lại đăng nhập, đồng bộ. Ưu tiên bản sửa tiến giữ được kiểm soát UID nếu vấn đề có thể khắc phục trong Rules hiện tại.
3. Khôi phục bản client GitHub Pages và gói Android tương ứng nếu cần. Phát hành tên cache service worker mới cho bản hoàn tác, rồi xác minh Web và Android lấy được đúng bản.
