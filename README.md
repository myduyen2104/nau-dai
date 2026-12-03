# Nấu Đại Đi

**Nấu Đại Đi là trợ lý bếp ưu tiên điện thoại**, giúp bạn chọn món từ nguyên liệu đang có, xem công thức và nấu theo từng bước. Ứng dụng dùng tiếng Việt, có giao diện web và có thể cài như PWA trên trình duyệt hỗ trợ.

**Mở ứng dụng:** [naudaidi.vercel.app](https://naudaidi.vercel.app/)

![Giao diện Nấu Đại Đi trên điện thoại](docs/screenshots/home-mobile.png)

*Giao diện điện thoại, ảnh chụp ngày 23-11-2026.*

## Ứng dụng có gì?

- **Hôm nay:** xem gợi ý món trong ngày, món có thể nấu từ tủ lạnh và nguyên liệu nên dùng sớm.
- **Tủ lạnh:** thêm, sửa và theo dõi nguyên liệu, số lượng, tình trạng, hạn dùng và vị trí bảo quản. App dùng các thông tin này để tìm món phù hợp, nêu rõ nguyên liệu còn thiếu và gợi ý thay thế khi có dữ liệu phù hợp.
- **Khám phá:** tìm món theo tên hoặc nguyên liệu, lọc theo nhóm món và xem chi tiết công thức. Tùy nguồn, dữ liệu có thể gồm định lượng, khẩu phần, thời gian, hướng dẫn từng bước và ảnh. App giữ đường dẫn nguồn và trạng thái kiểm tra; dữ liệu thiếu không được tự suy ra là đã xác minh.
- **Lịch âm dương:** xem ngày dương và ngày âm Việt Nam, nhận biết mùng 1 và ngày rằm, đánh dấu ngày ăn chay và xem nhắc trước một ngày.
- **Nấu theo bước:** mở hướng dẫn từng bước, theo dõi tiến độ và dùng hẹn giờ khi cần. Thời gian chỉ được điền khi nguồn có cung cấp.
- **Sổ đi chợ và Đã lưu:** gom nguyên liệu còn thiếu, đánh dấu đã mua, lưu món yêu thích, xem món đã nấu và lịch sử xem gần đây.
- **Video:** xem video nấu ăn trong luồng dọc, lưu video và mở nguồn YouTube.
- **Sở thích nấu:** đặt lựa chọn về món chay, thịt, hải sản, cách chế biến và các điều kiện nấu để điều chỉnh gợi ý.

## Dữ liệu cá nhân

Không cần tạo tài khoản. Tủ lạnh, món yêu thích, món đã nấu, sổ đi chợ và lịch sử xem được lưu trên trình duyệt của thiết bị hiện tại; chúng không tự đồng bộ sang thiết bị khác. Có thể xuất và nhập bản sao lưu JSON trong **Sở thích → Sao lưu dữ liệu trên thiết bị**. Xóa dữ liệu trình duyệt có thể làm mất dữ liệu chưa sao lưu.

## Nguồn công thức và nội dung

Ứng dụng tổng hợp các catalog công thức và video có nguồn, bên cạnh công thức nội bộ. Mức độ đầy đủ khác nhau theo từng món: có món thiếu định lượng, khẩu phần, thời gian, ảnh hoặc hướng dẫn. Hãy xem nhãn trạng thái và mở liên kết nguồn khi cần kiểm tra chi tiết. Danh sách nguồn, ghi nhận quyền sử dụng và quyết định tích hợp được theo dõi trong [`source-audit.json`](source-audit.json).

## Cập nhật dữ liệu

GitHub Actions có hai lịch cập nhật dữ liệu:

- Catalog **YouTube** chạy hằng ngày lúc **09:00 giờ Việt Nam (UTC+7)**.
- Catalog **Món Ngon Mỗi Ngày** chạy Chủ nhật lúc **15:00 giờ Việt Nam (UTC+7)**.

Khi dữ liệu thay đổi, workflow commit lên GitHub. Nếu Vercel được kết nối với repository và nhánh production, commit trên `main` sẽ kích hoạt deployment. Có thể chạy thủ công tại **GitHub → Actions**. Workflow YouTube cần repository secret `YOUTUBE_API_KEY`; không đặt API key trong frontend hoặc biến `VITE_*`.

## Chạy trên máy

Yêu cầu Node.js 22.6 trở lên.

```bash
git clone https://github.com/myduyen2104/nau-dai.git
cd nau-dai
npm ci
npm run dev
```

Kiểm tra và build:

```bash
npm test
npm run validate:recipes
npm run validate:substitutions
npm run build
```

Production dùng Vercel với lệnh `npm run build`, thư mục output `dist` và cấu hình trong [`vercel.json`](vercel.json). Build tạo các catalog cần thiết trước khi đóng gói giao diện.

Quy tắc thêm nguyên liệu thay thế nằm trong [`docs/ingredient-substitutions.md`](docs/ingredient-substitutions.md); chỉ các quy tắc đã có nguồn xác minh mới được dùng để gợi ý.

## Góp ý và giấy phép

Repository chưa có một giấy phép mã nguồn áp dụng chung. Quyền sử dụng dữ liệu công thức, hình ảnh và nội dung bên thứ ba phụ thuộc vào từng nguồn và phạm vi cho phép tương ứng; xem [`source-audit.json`](source-audit.json) trước khi tái sử dụng.
