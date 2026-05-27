# Mobile App - React Native với Expo

Ứng dụng mobile tìm kiếm việc làm được xây dựng với React Native và Expo + backend NestJS.

## Công nghệ sử dụng

### Backend
- **NestJS** - Framework Node.js
- **MongoDB** - Database với Mongoose ODM
- **Redis** - Caching + background job
- **JWT** - Authentication
- **Socket.IO** - Realtime notifications
- **Nodemailer** - Email service (hỗ trợ template Handlebars)
- **Cron Jobs** - Gửi email tự động cho subscribers

### Mobile
- **React Native** với **Expo**
- **Redux Toolkit** - State management
- **React Navigation** - Navigation
- **Expo Image Picker** - Upload ảnh

## Tính năng theo vai trò

### Chức năng chung
- Đăng nhập / Đăng ký / Quên mật khẩu / Đổi mật khẩu
- Quản lý tài khoản cá nhân (cập nhật thông tin, upload ảnh đại diện)
- Hệ thống thông báo realtime

### 1. Ứng viên (Người tìm việc)
- **Tìm việc làm:**
  - Tìm kiếm, xem chi tiet với bộ lọc (địa điểm, cấp bậc, kỹ năng, mức lương,...)
  
- **Công ty:**
  - Tìm kiếm và xem chi tiết công ty
  - Theo dõi/bỏ theo dõi công ty yêu thích
  - Đánh giá, bình luận công ty (hỗ trợ bình luận lồng nhau)

- **CV & Ứng tuyển:**
  - Upload, quản lý CV (chọn CV chính, xóa CV)
  - Ứng tuyển việc làm (chọn CV khi ứng tuyển)
  - Theo dõi trạng thái hồ sơ ứng tuyển (PENDING, REVIEWING, APPROVED, REJECTED)
  - Xem lịch sử thay đổi trạng thái hồ sơ

- **Đăng ký nhận thông báo việc làm:**
  - Chọn kỹ năng quan tâm
  - Nhận email tự động khi có việc làm mới phù hợp theo kỹ năng đăng ký (Cron job chạy định kỳ)

- **Thông báo:**
  - Khi hồ sơ ứng tuyển được cập nhật trạng thái
  - Khi công ty đang theo dõi đăng tuyển việc mới
  - Khi được mời phỏng vấn

### 2. Nhà tuyển dụng (HR)
- **Quản lý công ty:**
  - Tạo và chỉnh sửa thông tin công ty
  - Một công ty có thể có nhiều HR
  - Xem danh sách HR trong công ty, thêm hoặc xóa HR trong công ty

- **Quản lý tin tuyển dụng:**
  - Tạo, chỉnh sửa, xóa tin tuyển dụng
  - Quản lý số lượng, mức lương, kỹ năng yêu cầu

- **Quản lý ứng viên:**
  - Xem danh sách ứng viên ứng tuyển vào từng job
  - Lọc ứng viên theo trạng thái hồ sơ
  - Xem chi tiết hồ sơ ứng viên, CV, lịch sử trạng thái
  - Đổi trạng thái hồ sơ (PENDING → REVIEWING → APPROVED/REJECTED)
  - Gửi thư mời phỏng vấn (soạn nội dung, gửi mail trực tiếp từ app)

- **Thông báo:**
  - Khi có ứng viên mới ứng tuyển
  - Khi có người dùng theo dõi công ty
  - Khi công ty được duyệt/bị khóa bởi Admin

### 3. Quản trị viên (Admin)
- **Quản lý người dùng:**
  - Xem danh sách, tìm kiếm người dùng
  - Tạo mới / chỉnh sửa người dùng
  - Khi tạo user với role HR, bắt buộc phải chọn công ty
  - Xóa người dùng

- **Quản lý công ty:**
  - Xem danh sách công ty
  - Xem chi tiết công ty (bao gồm danh sách HR)
  - Duyệt/kích hoạt hoặc hủy kích hoạt công ty
  - Khi hủy kích hoạt công ty, tất cả việc làm của công ty đó sẽ không hiển thị

- **Cron Job:**
  - Tự động gửi email thông báo việc làm mới cho subscribers hàng ngày

### 4. Chức năng AI Matching (Xếp hạng ứng viên thông minh)

**Mục đích:**
- Tự động phân tích và chấm điểm độ phù hợp giữa CV ứng viên và Job Description (JD)
- Giúp HR xếp hạng ứng viên một cách khách quan dựa trên AI
- Tiết kiệm thời gian sàng lọc hồ sơ thủ công

**Công nghệ sử dụng:**
- **Tesseract OCR:** Trích xuất văn bản từ ảnh CV (hỗ trợ tiếng Việt + tiếng Anh)
- **Xenova/transformers:** AI Embedding model (all-MiniLM-L6-v2)
- **Bull Queue:** Xử lý CV bất đồng bộ, tránh blocking
- **Cosine Similarity:** Tính độ tương đồng ngữ nghĩa

**Quy trình xử lý:**

1. **Khi ứng viên ứng tuyển:**
   - Hệ thống tự động đưa CV vào hàng đợi (Queue) để xử lý
   - Trạng thái: PENDING → PROCESSING → COMPLETED/FAILED

2. **Xử lý CV (Background Processing):**
   - **Bước 1 - OCR:** Trích xuất toàn bộ văn bản từ ảnh CV
   - **Bước 2 - Embedding:** Chuyển CV text thành vector số học (384 chiều)
   - **Bước 3 - Tạo JD Embedding:** Chuyển Job Description + Skills thành vector
   - **Bước 4 - Tính điểm:** Kết hợp Semantic Similarity + Skill Matching

3. **Lưu kết quả vào Database:**
   - Điểm khớp (Match Score: 0-100%)
   - Kỹ năng trùng khớp (Matched Skills)
   - Kỹ năng còn thiếu (Missing Skills)
   - Giải thích ngắn gọn

**Thuật toán tính điểm (Match Score):**

```
Điểm cuối cùng = (Semantic Score × 40%) + (Skill Match Ratio × 60%) + Bonus
```

- **Semantic Score:** Độ tương đồng ngữ nghĩa giữa CV và JD (Cosine Similarity)
- **Skill Match Ratio:** Tỷ lệ kỹ năng khớp (Matched Skills / Total Job Skills)
- **Bonus:**
  - +20% nếu khớp ≥80% skills
  - +15% nếu khớp ≥60% skills
  - +10% nếu khớp ≥40% skills
  - +5% nếu semantic score > 0.5

**Phân loại độ phù hợp:**
- **80-100%:** "Ứng viên rất phù hợp" - Khớp hầu hết yêu cầu
- **60-79%:** "Ứng viên phù hợp khá tốt" - Đáp ứng được phần lớn yêu cầu
- **40-59%:** "Ứng viên phù hợp một phần" - Thiếu một số kỹ năng quan trọng
- **0-39%:** "Mức độ phù hợp thấp" - Hồ sơ không khớp với yêu cầu

**Tính năng cho HR:**
- Xem danh sách ứng viên được xếp hạng theo Match Score (cao → thấp)
- Lọc top N ứng viên phù hợp nhất (VD: Top 10)
- Xem chi tiết: kỹ năng nào khớp, kỹ năng nào thiếu

**Ưu điểm:**
- ✅ Tự động hóa, không cần chấm điểm thủ công
- ✅ Khách quan, dựa trên dữ liệu thực tế từ CV
- ✅ Nhanh chóng (chỉ vài giây/CV)
- ✅ Xử lý bất đồng bộ, không ảnh hưởng UX
- ✅ Hỗ trợ tiếng Việt lẫn tiếng Anh

### 5. Thông báo (Notification)
- Tất cả người dùng đều có màn hình thông báo riêng
- Nhận thông báo realtime qua Socket.IO
- Đánh dấu đã đọc, đánh dấu tất cả đã đọc
- Badge hiển thị số thông báo chưa đọc

## Cài đặt

### Backend

1. **Cài đặt dependencies:**
```bash
cd backend
npm install
```

2. **Cấu hình môi trường:**
Tạo file `.env` theo cấu trúc `.env.example`:
```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/job-app
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRES_IN=7d
REDIS_HOST=localhost
REDIS_PORT=6379
EMAIL_HOST=smtp.gmail.com
EMAIL_AUTH_USER=your-email@gmail.com
EMAIL_AUTH_PASSWORD=your-app-password
```

3. **Khởi chạy:**
```bash
npm run start:dev
```

### Mobile

1. **Cài đặt dependencies:**
```bash
cd mobile
npm install
```

2. **Cấu hình API URL:**
Tạo file `.env` theo cấu trúc `.env.example`.

- **Android Studio Emulator:**
```env
API_URL=http://10.0.2.2:8000
```

- **Điện thoại thật cùng mạng LAN:**
```env
API_URL=http://<IP_MAY_TINH>:8000
```

Lưu ý: app sẽ tự thêm `/api/v1` trong code, nên **không** thêm `/api/v1` vào `API_URL`.

3. **Chạy ứng dụng:**
```bash
# Chạy chuẩn cho Android Studio Emulator
npx expo start --localhost -c

# Mở app trên emulator Android
# (bấm phím a trong terminal Expo)
sequenceDiagram
    actor UV as Ung vien
    participant UI as CompaniesScreen.tsx / CompanyDetailScreen.tsx
    participant SL as companySlice.ts
    participant SV as companyService.ts
    participant CT as companies.controller.ts
    participant BS as companies.service.ts
    participant C as Company

    UV->>UI: 1: Bam Theo doi / Bo theo doi
    UI->>UI: 2: handleFollow()

    alt Theo doi (isFollowed = false)
        UI->>SL: 3: dispatch(followCompany(companyId))
        SL->>SV: 4: followCompany(companyId)
        SV->>CT: 5: followCompany(body, user)
        CT->>BS: 6: followCompany(body, user)
        BS->>C: 7: findOne({_id: companyId})
        C-->>BS: 8: Tra ve
        BS->>BS: 9: usersFollow.some(...)
        BS->>C: 10: findByIdAndUpdate($addToSet usersFollow).exec()
        C-->>BS: 11: Tra ve
        BS-->>CT: 12: return user._id
        CT-->>SV: 13: Tra ve
        SV-->>SL: 14: Tra ve
        SL->>SL: 15: addCase(followCompany.fulfilled)
        SL-->>UI: 16: state isFollowed = true
        UI-->>UV: 17: Hien thi Dang theo doi
    else Bo theo doi (isFollowed = true)
        UI->>SL: 18: dispatch(unfollowCompany(companyId))
        SL->>SV: 19: unfollowCompany(companyId)
        SV->>CT: 20: unfollowCompany(body, user)
        CT->>BS: 21: unfollowCompany(body, user)
        BS->>C: 22: findOne({_id: companyId})
        C-->>BS: 23: Tra ve
        BS->>BS: 24: usersFollow.some(...)
        BS->>C: 25: findByIdAndUpdate($pull usersFollow).exec()
        C-->>BS: 26: Tra ve
        BS-->>CT: 27: return user._id
        CT-->>SV: 28: Tra ve
        SV-->>SL: 29: Tra ve
        SL->>SL: 30: addCase(unfollowCompany.fulfilled)
        SL-->>UI: 31: state isFollowed = false
        UI-->>UV: 32: Hien thi Theo doi
    end
# Hoặc chạy trên Android
npm run android

# Hoặc chạy trên iOS
npm run ios
```

Nếu emulator vẫn đứng ở màn `Loading from ...:8081`, chạy thêm:

```bash
adb reverse tcp:8081 tcp:8081
adb reverse tcp:19000 tcp:19000
adb reverse tcp:19001 tcp:19001
```

### Database
- Khởi tạo dữ liệu mẫu: `/backend/environment/mongodb/nestjs-backend`

## Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | admin@gmail.com | 123456 |
| HR | hr1@gmail.com | 123456 |
| User | test@gmail.com | 123456 |

## API Documentation

API docs có sẵn tại: `http://localhost:8000/api-docs` (Swagger UI)

## Báo cáo

### 1. Phần tài liệu kỹ thuật mô tả chức năng

#### 1.1 Danh sách chức năng được phân công
- Ứng viên tìm kiếm và xem thông tin chi tiết công ty.
- Ứng viên theo dõi / bỏ theo dõi công ty.
- Người dùng quản lý thông báo (xem danh sách, đánh dấu đã đọc, đánh dấu tất cả đã đọc).
- Admin quản lý người dùng (xem thông tin, khóa, mở khóa).
- Admin duyệt công ty (kích hoạt / khóa).
- Admin duyệt thông tin đăng ký của HR.

#### 1.2 Kiến trúc chi tiết hệ thống
- Mobile (React Native + Redux Toolkit) gọi API qua lớp service, nhận dữ liệu và cập nhật state UI.
- Backend (NestJS) phân tách Controller -> Service -> MongoDB (Mongoose schemas).
- Realtime notification: Backend phát sự kiện qua Socket.IO -> Mobile lắng nghe và cập nhật giao diện.
- Redis dùng cache cho danh sách công ty và hỗ trợ các tác vụ nền khác.

```mermaid
flowchart LR
  M[Mobile App] -->|REST API| C[NestJS Controllers]
  C --> S[NestJS Services]
  S --> DB[(MongoDB)]
  S --> R[(Redis Cache)]
  S --> WS[Socket.IO Gateway]
  WS --> M
```

#### 1.3 Code đáp ứng chức năng (lớp, hàm, bảng CSDL, API gọi ngoài)

##### 1.3.1 Ứng viên tìm kiếm và xem chi tiết công ty
- Mobile UI: [mobile/src/screens/main/CompaniesScreen.tsx](mobile/src/screens/main/CompaniesScreen.tsx), [mobile/src/screens/detail/CompanyDetailScreen.tsx](mobile/src/screens/detail/CompanyDetailScreen.tsx), [mobile/src/components/company/CompanyCard.tsx](mobile/src/components/company/CompanyCard.tsx)
- Mobile state/service: [mobile/src/store/slices/companySlice.ts](mobile/src/store/slices/companySlice.ts), [mobile/src/services/companyService.ts](mobile/src/services/companyService.ts)
- Backend API: `GET /companies`, `GET /companies/:id` trong [backend/src/companies/companies.controller.ts](backend/src/companies/companies.controller.ts)
- Backend service: tìm kiếm + trả chi tiết, đếm job trong [backend/src/companies/companies.service.ts](backend/src/companies/companies.service.ts)
- CSDL (MongoDB): Company schema trong [backend/src/companies/schemas/company.schema.ts](backend/src/companies/schemas/company.schema.ts)

##### 1.3.2 Ứng viên theo dõi / bỏ theo dõi công ty
- Mobile UI: nút Theo dõi ở [mobile/src/screens/detail/CompanyDetailScreen.tsx](mobile/src/screens/detail/CompanyDetailScreen.tsx) và danh sách công ty [mobile/src/screens/main/CompaniesScreen.tsx](mobile/src/screens/main/CompaniesScreen.tsx)
- Mobile service: `followCompany`, `unfollowCompany` trong [mobile/src/services/companyService.ts](mobile/src/services/companyService.ts)
- Backend API: `POST /companies/follow`, `POST /companies/unfollow` trong [backend/src/companies/companies.controller.ts](backend/src/companies/companies.controller.ts)
- Backend service: cập nhật `usersFollow` và thông báo HR trong [backend/src/companies/companies.service.ts](backend/src/companies/companies.service.ts)
- CSDL: trường `usersFollow` trong [backend/src/companies/schemas/company.schema.ts](backend/src/companies/schemas/company.schema.ts)

##### 1.3.3 Người dùng quản lý thông báo
- Mobile UI: [mobile/src/screens/main/NotificationsScreen.tsx](mobile/src/screens/main/NotificationsScreen.tsx)
- Mobile service/socket: [mobile/src/services/notificationService.ts](mobile/src/services/notificationService.ts), [mobile/src/services/notificationSocket.ts](mobile/src/services/notificationSocket.ts)
- Backend API: `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/mark-all-read` trong [backend/src/notifications/notifications.controller.ts](backend/src/notifications/notifications.controller.ts)
- Backend service: đọc/đánh dấu đọc trong [backend/src/notifications/notifications.service.ts](backend/src/notifications/notifications.service.ts)
- Realtime: Socket.IO gateway trong [backend/src/notifications/notifications.gateway.ts](backend/src/notifications/notifications.gateway.ts)
- CSDL: Notification schema trong [backend/src/notifications/schemas/notification.schema.ts](backend/src/notifications/schemas/notification.schema.ts)

##### 1.3.4 Admin quản lý người dùng (xem thông tin, khóa/mở khóa)
- Mobile UI: danh sách/chi tiết người dùng ở [mobile/src/screens/admin/user/UsersListScreen.tsx](mobile/src/screens/admin/user/UsersListScreen.tsx), [mobile/src/screens/admin/user/UserDetailScreen.tsx](mobile/src/screens/admin/user/UserDetailScreen.tsx)
- Mobile service: `lockUser`, `unlockUser` trong [mobile/src/services/usersService.ts](mobile/src/services/usersService.ts)
- Backend API: `POST /users/:id/lock`, `POST /users/:id/unlock` trong [backend/src/users/users.controller.ts](backend/src/users/users.controller.ts)
- Backend service: `lockUser`, `unlockUser` trong [backend/src/users/users.service.ts](backend/src/users/users.service.ts)
- CSDL: các trường `isLocked`, `lockedAt`, `lockedReason` trong [backend/src/users/schemas/user.schema.ts](backend/src/users/schemas/user.schema.ts)

##### 1.3.5 Admin duyệt công ty (kích hoạt/khóa)
- Mobile UI: [mobile/src/screens/admin/company/AdminCompaniesListScreen.tsx](mobile/src/screens/admin/company/AdminCompaniesListScreen.tsx), [mobile/src/screens/admin/company/AdminCompanyDetailScreen.tsx](mobile/src/screens/admin/company/AdminCompanyDetailScreen.tsx)
- Mobile service: `verifyCompany` trong [mobile/src/services/companyService.ts](mobile/src/services/companyService.ts)
- Backend API: `POST /companies/verify/:companyId` trong [backend/src/companies/companies.controller.ts](backend/src/companies/companies.controller.ts)
- Backend service: toggle `isActive` và đồng bộ job trong [backend/src/companies/companies.service.ts](backend/src/companies/companies.service.ts)
- CSDL: trường `isActive` trong [backend/src/companies/schemas/company.schema.ts](backend/src/companies/schemas/company.schema.ts)

##### 1.3.6 Admin duyệt thông tin đăng ký của HR
- Mobile UI: [mobile/src/screens/admin/hr/AdminPendingHrsScreen.tsx](mobile/src/screens/admin/hr/AdminPendingHrsScreen.tsx)
- Mobile service: `getPendingHrs`, `approveHr` trong [mobile/src/services/usersService.ts](mobile/src/services/usersService.ts)
- Backend API: `GET /users/admin/pending-hrs`, `POST /users/:id/approve-hr` trong [backend/src/users/users.controller.ts](backend/src/users/users.controller.ts)
- Backend service: `findPendingHrs`, `approveHr` trong [backend/src/users/users.service.ts](backend/src/users/users.service.ts)
- CSDL: trường `isApproved` trong [backend/src/users/schemas/user.schema.ts](backend/src/users/schemas/user.schema.ts)

#### 1.4 Hướng dẫn và lưu ý khi cài đặt, triển khai
- Backend: vào thư mục backend, chạy `npm install`, tạo file .env theo .env.example, sau đó `npm run start:dev`.
- Mobile: vào thư mục mobile, chạy `npm install`, tạo file .env theo .env.example, thiết lập API_URL (không thêm /api/v1), sau đó `npx expo start --localhost -c`.
- Nếu chạy trên Android emulator bị kẹt ở Loading từ 8081, dùng `adb reverse` theo hướng dẫn ở phần cài đặt.
- Dữ liệu mẫu: /backend/environment/mongodb/nestjs-backend.

### 2. Phần code

#### 2.1 Tối ưu và upload
- Đã bổ sung comment mô tả chức năng ở các API/service/screen liên quan.
- Vui lòng đẩy code lên GitHub và cập nhật link tại đây: (bổ sung link).

#### 2.2 Mô tả file liên quan đến nội dung cá nhân thực hiện
- Backend Companies: [backend/src/companies/companies.controller.ts](backend/src/companies/companies.controller.ts), [backend/src/companies/companies.service.ts](backend/src/companies/companies.service.ts), [backend/src/companies/schemas/company.schema.ts](backend/src/companies/schemas/company.schema.ts)
- Backend Notifications: [backend/src/notifications/notifications.controller.ts](backend/src/notifications/notifications.controller.ts), [backend/src/notifications/notifications.service.ts](backend/src/notifications/notifications.service.ts), [backend/src/notifications/schemas/notification.schema.ts](backend/src/notifications/schemas/notification.schema.ts)
- Backend Users (admin lock/approve HR): [backend/src/users/users.controller.ts](backend/src/users/users.controller.ts), [backend/src/users/users.service.ts](backend/src/users/users.service.ts), [backend/src/users/schemas/user.schema.ts](backend/src/users/schemas/user.schema.ts)
- Mobile Company: [mobile/src/screens/main/CompaniesScreen.tsx](mobile/src/screens/main/CompaniesScreen.tsx), [mobile/src/screens/detail/CompanyDetailScreen.tsx](mobile/src/screens/detail/CompanyDetailScreen.tsx), [mobile/src/store/slices/companySlice.ts](mobile/src/store/slices/companySlice.ts), [mobile/src/services/companyService.ts](mobile/src/services/companyService.ts)
- Mobile Notifications: [mobile/src/screens/main/NotificationsScreen.tsx](mobile/src/screens/main/NotificationsScreen.tsx), [mobile/src/services/notificationService.ts](mobile/src/services/notificationService.ts), [mobile/src/services/notificationSocket.ts](mobile/src/services/notificationSocket.ts)
- Mobile Admin: [mobile/src/screens/admin/company/AdminCompaniesListScreen.tsx](mobile/src/screens/admin/company/AdminCompaniesListScreen.tsx), [mobile/src/screens/admin/company/AdminCompanyDetailScreen.tsx](mobile/src/screens/admin/company/AdminCompanyDetailScreen.tsx), [mobile/src/screens/admin/hr/AdminPendingHrsScreen.tsx](mobile/src/screens/admin/hr/AdminPendingHrsScreen.tsx), [mobile/src/screens/admin/user/UsersListScreen.tsx](mobile/src/screens/admin/user/UsersListScreen.tsx), [mobile/src/screens/admin/user/UserDetailScreen.tsx](mobile/src/screens/admin/user/UserDetailScreen.tsx), [mobile/src/services/usersService.ts](mobile/src/services/usersService.ts)
