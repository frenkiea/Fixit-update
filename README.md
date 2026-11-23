# FixIT Student (Hugo)

Website dịch vụ công nghệ cho sinh viên, viết bằng Hugo, toàn bộ nội dung tiếng Việt.
Sản phẩm học tập (Đồ án 1 – CSC00006): giỏ hàng, tài khoản và thanh toán QR chỉ là mô phỏng.

## Chạy thử

```bash
hugo server        # mở http://localhost:1313
hugo --minify      # dựng ra thư mục public/
```

Cần Hugo extended 0.147 trở lên (đã thử với 0.147.9 và 0.170.1). Không dùng theme ngoài, toàn bộ layout nằm trong `layouts/`.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `hugo.toml` | Cấu hình site, menu, khẩu hiệu, câu mô tả khi chia sẻ link, thông tin liên hệ |
| `content/_index.md` | Trang chủ |
| `content/services/*.md` | 8 dịch vụ: tên, tên ngắn (`short`), giá, thời gian, mô tả, danh sách bao gồm, lưu ý (`notes`), từ khóa trợ lý (`triggers`), từ khóa Ctrl + K (`search`) |
| `content/*/_index.md` | Chẩn đoán lỗi, Gói sinh viên, Giới thiệu, Liên hệ, Giỏ hàng, FAQ, Theo dõi đơn, Trang thành viên |
| `data/fix.yaml` | Cây câu hỏi của Chẩn đoán lỗi |
| `data/faq.yaml` | Câu hỏi thường gặp (trang FAQ, trang chủ và trợ lý) |
| `data/team.yaml` | Thành viên nhóm, tinh thần, câu chuyện |
| `layouts/index.html` | Trang chủ |
| `layouts/index.chatindex.json` | Sinh `chatbot-index.json` cho trợ lý từ nội dung site |
| `layouts/_default/baseof.html` | Khung chung: head, header, main, footer, script |
| `layouts/_default/*.html` | Layout từng trang (about, account, cart, contact, faq, fix, pack, track) |
| `layouts/services/` | Danh sách dịch vụ và trang chi tiết một dịch vụ |
| `layouts/partials/` | header, footer, promo, share, ui, chatbot, service-card, page-hero, hero-visual/... |
| `static/css/main.css` | Toàn bộ giao diện và hiệu ứng |
| `static/js/` | `main.js`, `chatbot.js`, `account.js`, `play.js`, `bg.js`, `fix.js`, `cart.js`, `track.js`, `qrcode.js` |
| `.github/workflows/hugo.yml` | Tự dựng và đăng lên GitHub Pages mỗi lần đẩy code lên nhánh `main` |

## Bản 2.0 có gì mới

| Phần | File |
|---|---|
| Toàn bộ chữ hiển thị bằng tiếng Việt (menu, tên dịch vụ, Gói sinh viên, Chẩn đoán lỗi) | `hugo.toml`, `content/`, `data/` |
| Dải thông báo Gói sinh viên trên cùng mọi trang (giá tự tính) | `partials/promo.html` |
| Thẻ xem trước khi gửi link qua Messenger, Zalo, Facebook | `partials/share.html`, `static/images/og.jpg` |
| Tài khoản thành viên mô phỏng (chỉ để đặt lịch, theo dõi đơn, xem đơn đã đặt) | `partials/account-chip.html`, `partials/ui.html`, `layouts/_default/account.html`, `static/js/account.js` |
| Bảng tìm nhanh Ctrl + K (danh sách dịch vụ tự lấy từ `content/services/`) | `partials/ui.html`, `static/js/play.js` |
| Nút Đặt lịch dẫn tới đúng bước (giỏ trống tới Dịch vụ, có món tới Giỏ hàng) | `partials/header.html`, `static/js/play.js` |
| Nền chấm và hạt sáng trôi chậm cho cả trang | `static/js/bg.js`, `static/css/main.css` |
| Hình "Một tối trước hạn nộp", "Một lần hẹn mẫu" ở trang chủ | `partials/hero-visual/pain.html`, `partials/hero-visual/why.html` |

## Việc thường làm

- **Sửa giá, mô tả, lưu ý của dịch vụ:** sửa front matter trong `content/services/<tên>.md`. Trang chủ, trang Dịch vụ, Gói sinh viên, dải thông báo, trợ lý và Ctrl + K tự cập nhật.
- **Sửa giá Gói sinh viên:** `price` trong `content/student-pack/_index.md`. Số tiền tiết kiệm tự tính lại.
- **Sửa câu hỏi chẩn đoán:** `data/fix.yaml` (`primary` và `also` là tên file dịch vụ).
- **Thêm câu hỏi thường gặp:** `data/faq.yaml`. Nhóm có `chatOnly: true` chỉ dành cho trợ lý.
- **Đổi đoạn mô tả khi chia sẻ link:** `shareDescription` trong `hugo.toml`, hoặc `description` trong front matter của từng trang.
- **Thêm hiệu ứng:** keyframes ở cuối `main.css`; thêm class `reveal` vào phần tử để nó hiện ra khi cuộn tới.

## Ảnh và video dịch vụ

Ảnh nằm ở `static/images/services/<tên-dịch-vụ>.jpg`, video ở `static/video/services/<tên-dịch-vụ>.mp4`
(tên file trùng tên file trong `content/services/`). Ngoài danh sách, thẻ dịch vụ hiện ảnh; trang chi tiết hiện video, ảnh làm ảnh bìa.
Nên nén video dưới 15MB (Cloudflare Pages giới hạn 25MB mỗi file):

```bash
ffmpeg -i video-goc.mp4 -vf scale=1280:-2 -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 96k -movflags +faststart ten-dich-vu.mp4
```

## Giới thiệu nhóm

Sửa `data/team.yaml`. Ảnh từng người đặt trong `static/images/team/`, tên file trùng với `id` trong `team.yaml`.
Ảnh chụp bằng điện thoại thường chứa vị trí GPS trong metadata, nên xóa metadata trước khi đưa lên web.

## Đưa website lên mạng

### GitHub Pages (tự dựng bằng GitHub Actions)

1. Đẩy cả thư mục này lên một repo GitHub, nhánh `main`.
2. Trong repo: **Settings → Pages → Build and deployment → Source** chọn **GitHub Actions**.
3. Mỗi lần đẩy code lên `main`, workflow `.github/workflows/hugo.yml` tự chạy Hugo và đăng web. Xem tiến trình ở tab **Actions**.

Workflow tự điền đúng địa chỉ web (kể cả khi web nằm trong thư mục con như `/Fixit-update/`), không cần sửa `baseURL`.

### Cloudflare Pages

Nối repo với Cloudflare Pages (Connect to Git):
- Build command: `hugo --minify`
- Build output directory: `public`
- Biến môi trường: `HUGO_VERSION` = `0.147.9`

Sửa `baseURL` trong `hugo.toml` cho đúng địa chỉ Cloudflare (hiện là `https://fixit-student-8s3.pages.dev/`).
Mỗi nhánh khác `main` được Cloudflare tạo một link xem thử riêng.

Lưu ý: repo công khai thì ai cũng xem được mã nguồn; kiểm tra không có thông tin riêng tư trước khi đẩy lên.

## Trợ lý (chatbot)

Trợ lý chạy hoàn toàn trên trình duyệt, không gọi API ngoài. Nó đọc `chatbot-index.json`
(tự sinh khi dựng web), nên **sửa giá, dịch vụ hoặc FAQ rồi dựng lại là trợ lý tự cập nhật**.

- Thêm từ khóa nhận diện dịch vụ: `triggers` (không dấu, chữ thường) trong `content/services/<tên>.md`.
- Thêm câu hỏi thường gặp: `data/faq.yaml` (`keywords` không dấu, chữ thường).
