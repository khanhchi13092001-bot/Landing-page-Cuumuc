# Preconception Planner 2027

Ứng dụng chuẩn bị mang thai cho hai vợ chồng. Không có máy chủ: mọi dữ liệu nằm trong trình duyệt của người dùng.

## Khởi chạy

```bash
npm install
npm run dev              # mở http://localhost:3000/planner/
npm run build            # bản web: dist/index.html (landing) và dist/planner/index.html
npm run build:planner    # một tệp HTML duy nhất: dist-planner/planner/index.html, mở trực tiếp bằng trình duyệt
npm run lint && npm test
```

`npm run dev` và `npm run build` chạy bước chép ảnh `pain_point_*.png` có sẵn của landing page vào `public/`. Việc đó không liên quan đến planner.

Dữ liệu gắn với địa chỉ mở trang. Mở từ tệp, từ `localhost` và từ tên miền là ba kho dữ liệu riêng; dùng Xuất/Nhập JSON để chuyển.

## Sử dụng

- **Tổng quan**: số liệu tính từ checklist và lịch tiêm thật. Phần trăm không nói lên mức sẵn sàng mang thai.
- **Mindmap**: bấm node để xem chi tiết, bấm mũi tên để mở nhánh, đánh dấu ngay trên node có ô vuông. Mở một nhánh lớn sẽ gập nhánh lớn khác.
- **Kế hoạch 6 tháng**: sửa mục tiêu, tháng bắt đầu, mốc dự kiến; nút “Lùi kế hoạch” dời mọi việc chưa xong.
- **Tiêm chủng**: sửa ngày dự kiến và ngày tiêm thực tế. Ứng dụng kiểm tra khoảng cách tối thiểu, hai vaccine sống cách nhau 28 ngày và thời gian tránh thai.
- **Vi chất, Khám sức khỏe, Checklist, Dinh dưỡng, Lối sống, Chu kỳ**: ghi chép hằng ngày. Khi thử thai dương tính, bật chế độ đã có thai ở trang Chu kỳ.

## Sao lưu

Cài đặt & sao lưu → **Xuất JSON** mỗi tháng. Tệp gồm cả giấy tờ đính kèm và thông tin sức khỏe, không mã hóa; cất ở nơi riêng tư. **Nhập JSON** thay toàn bộ dữ liệu hiện tại. Xóa dữ liệu duyệt web sẽ xóa luôn dữ liệu ứng dụng.

## Cập nhật nội dung y khoa

Tất cả nằm trong `src/planner/content/`:

| Tệp | Nội dung |
|---|---|
| `sources.ts` | Nguồn, liên kết, ngày; `CHECKED` là ngày kiểm tra gần nhất |
| `vaccines.ts` | Lịch, khoảng tối thiểu, thời gian tránh thai (`LIVE_WAIT`) |
| `supplements.ts`, `labs.ts` | Vi chất, xét nghiệm |
| `branch-*.ts`, `more.ts` | Các nhánh mindmap |
| `articles.ts`, `timeline.ts`, `defaultTasks.ts`, `meals.ts` | Bài viết, lộ trình, checklist khởi tạo, món ăn |

Sửa bản ghi, đổi `CHECKED`, rồi chạy `npm test`: bộ kiểm thử xem lịch tiêm, nguồn và các ràng buộc an toàn. Chỉ thêm liên kết đã mở được. Checklist khởi tạo chỉ áp dụng cho người dùng mới hoặc sau khi xóa dữ liệu.

## Giới hạn

QĐ 1139 và QĐ 2818 của Bộ Y tế đã được đọc toàn văn. Các nguồn khác (CDC, NIH, ACOG, ASRM, NHS, WHO…) mới được đối chiếu qua trích đoạn từ công cụ tìm kiếm. Nội dung chưa được bác sĩ duyệt. Ứng dụng không chẩn đoán, kê đơn hay chỉ định.
