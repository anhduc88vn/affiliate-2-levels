# Kế Hoạch Phát Triển: Hệ Thống Affiliate Tracking 2-Tier

## 1. Tổng Quan Dự Án

### Mô Tả
Hệ thống quản lý tiếp thị liên kết (affiliate marketing) hỗ trợ mô hình 2-tier, cho phép affiliate kiếm hoa hồng từ:
- **Tier 1**: Doanh số trực tiếp (20% commission)
- **Tier 2**: Doanh số từ sub-affiliate (5% commission)

### Đối Tượng Sử Dụng (Roles)

```
┌─────────────────────────────────────────────────────────────┐
│                    HỆ THỐNG AFFILIATE                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────┐     ┌──────────────┐     ┌──────────────┐     │
│  │  ADMIN  │────▶│  AFFILIATE   │◀────│  AFFILIATE   │     │
│  │ (1 role)│     │  TIER 1      │     │  TIER 2      │     │
│  └─────────┘     └──────────────┘     └──────────────┘     │
│        │                │                      ▲            │
│        │                │                      │            │
│        │                └──────────────────────┘            │
│        │                        (tuyển dụng)                │
│        │                                                     │
│        ▼                                                     │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              CUSTOMER (KHÁCH HÀNG)                  │    │
│  │         (Không phải user trong hệ thống)            │    │
│  │         - Ngườ mua qua link Tier 1                  │    │
│  │         - Ngườ mua qua link Tier 2                  │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### 1. ADMIN (Quản Trị Viên)
- Quản lý toàn bộ hệ thống
- Cấu hình commission, campaigns
- Duyệt affiliate, conversions, payouts
- Xem báo cáo toàn hệ thống

#### 2. AFFILIATE TIER 1 (Ngườ Giới Thiệu Cấp 1)
- Có referral link riêng để quảng bá sản phẩm
- Có thể **tuyển dụng sub-affiliate** (tạo ra Tier 2)
- Nhận commission:
  - **Tier 1**: 20% từ doanh số trực tiếp của mình
  - **Tier 2**: 5% từ doanh số của sub-affiliate
- Dashboard hiển thị:
  - Link referral cho khách hàng
  - Link referral để tuyển sub-affiliate
  - Danh sách sub-affiliate đã tuyển
  - Thu nhập từ cả 2 tier
  - Network tree visualization

#### 3. AFFILIATE TIER 2 (Ngườ Giới Thiệu Cấp 2)
- Là sub-affiliate được tuyển bởi Tier 1
- Chỉ có referral link để quảng bá sản phẩm
- **KHÔNG** thể tuyển thêm sub-affiliate (giới hạn 2 tier)
- Nhận commission:
  - **Tier 1**: 20% từ doanh số trực tiếp của mình
  - **KHÔNG** nhận commission từ tier dưới (vì đã là cấp 2)
- Dashboard hiển thị:
  - Link referral cho khách hàng
  - Thu nhập của riêng mình (chỉ Tier 1)
  - Thông tin ngườ giới thiệu mình (parent)

#### 4. CUSTOMER (Khách Hàng)
- **KHÔNG** phải user trong hệ thống
- Là ngườ click link affiliate và mua hàng
- Được track qua cookie, fingerprint
- Không cần đăng ký tài khoản

---

## 2. Yêu Cầu Chức Năng

### 2.1 Core Features - 2 Tier System
- [ ] Đăng ký affiliate với referral link (tự động gán parent-child)
- [ ] Tính toán commission Tier 1 (trực tiếp) và Tier 2 (từ sub-affiliate)
- [ ] Cấu hình tỷ lệ commission động (%, flat fee, theo sản phẩm)
- [ ] Cookie lifetime tracking (30-90 ngày)
- [ ] Bật/tắt 2-tier cho toàn bộ hoặc từng affiliate
- [ ] Affiliate tree visualization (cây mạng lưới)

### 2.2 Tracking & Attribution
- [ ] Tracking đa kênh: link, coupon code, pixel, postback, API
- [ ] Cookie tracking + browser fingerprinting
- [ ] First-click vs Last-click attribution
- [ ] Fraud detection (click ảo, self-referral)
- [ ] Sub-ID tracking parameter

### 2.3 Dashboard & Management
- [ ] Admin dashboard: quản lý affiliate, campaigns, payouts
- [ ] Affiliate dashboard: link referral, sub-affiliate list, earnings
- [ ] Real-time statistics
- [ ] Affiliate ranking/levels

### 2.4 Reporting & Analytics
- [ ] Báo cáo theo tier: clicks, leads, sales, revenue
- [ ] Network tree view
- [ ] Export CSV/Excel
- [ ] Charts và visualizations

### 2.5 Payment System (SePay.vn Integration)
- [ ] Tính toán commission tự động
- [ ] **QR Code Generation** - Tạo VietQR động qua SePay API
  - Endpoint: `https://qr.sepay.vn/img?acc={account}&bank={bank}&amount={amount}&des={description}`
  - Tự động điền số tiền và nội dung chuyển khoản
- [ ] **Webhook Integration** - Nhận thông báo giao dịch real-time
  - URL: `POST /api/webhooks/sepay`
  - Xử lý cả "tiền vào" (nhận từ users) và "tiền ra" (chi hoa hồng)
  - Nhận diện giao dịch qua `referenceCode`, `content`
- [ ] **Auto-match Payments** - Ghép giao dịch với orders/conversions
- [ ] **Commission Payout** - Tự động chuyển hoa hồng cho Tier 1 & Tier 2
- [ ] Manual payout với ngưỡng tối thiểu
- [ ] Lịch sử thanh toán chi tiết

### 2.6 Security & Customization
- [ ] Rule-based commission (theo sản phẩm, thờ gian, loại conversion)
- [ ] Self-referral prevention
- [ ] Anti-fraud mechanisms

---

## 3. Database Schema

### 3.1 Users & Authentication
```sql
-- Bảng ngườ dùng (3 roles: admin | affiliate_tier1 | affiliate_tier2)
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    -- 3 ROLES: 
    -- 'admin' = Quản trị viên
    -- 'affiliate' = Cả Tier 1 và Tier 2 (phân biệt qua bảng affiliate_profiles.tier_level)
    role ENUM('admin', 'affiliate') DEFAULT 'affiliate',
    status ENUM('active', 'inactive', 'pending', 'banned') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng affiliate profile (chi tiết role affiliate)
CREATE TABLE affiliate_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    
    -- ╔════════════════════════════════════════════════════════════╗
    -- ║              PHÂN BIỆT TIER 1 VÀ TIER 2                   ║
    -- ╠════════════════════════════════════════════════════════════╣
    -- ║ tier_level = 1 (TIER 1 - Manager):                        ║
    -- ║   - Có thể tuyển sub-affiliate                            ║
    -- ║   - Nhận commission từ cả Tier 1 (20%) và Tier 2 (5%)     ║
    -- ║   - Dashboard có network tree, sub-affiliate list         ║
    -- ║                                                            ║
    -- ║ tier_level = 2 (TIER 2 - User):                           ║
    -- ║   - KHÔNG thể tuyển thêm ngườ (giới hạn 2 tier)          ║
    -- ║   - Chỉ nhận commission Tier 1 (20%)                      ║
    -- ║   - Dashboard chỉ hiển thị earnings của mình              ║
    -- ╚════════════════════════════════════════════════════════════╝
    
    -- 2-tier relationship
    parent_id BIGINT UNSIGNED NULL, -- affiliate cha (cấp 1) - NULL nếu là Tier 1
    tier_level TINYINT DEFAULT 1 CHECK (tier_level IN (1, 2)), -- 1 = Tier 1, 2 = Tier 2
    
    -- Commission config (có thể override global)
    tier1_commission_rate DECIMAL(5,2) DEFAULT 20.00, -- %
    tier2_commission_rate DECIMAL(5,2) DEFAULT 5.00,  -- %
    
    -- Settings
    cookie_duration_days INT DEFAULT 30,
    two_tier_enabled BOOLEAN DEFAULT TRUE,
    
    -- Payout info
    payout_method ENUM('sepay', 'bank_transfer') DEFAULT 'sepay',
    payout_info JSON, -- số tài khoản, ngân hàng, v.v.
    minimum_payout DECIMAL(10,2) DEFAULT 100000.00, -- VND
    
    -- Stats (denormalized để query nhanh)
    total_clicks BIGINT DEFAULT 0,
    total_conversions BIGINT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0,
    total_commission_tier1 DECIMAL(15,2) DEFAULT 0,
    total_commission_tier2 DECIMAL(15,2) DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES affiliate_profiles(id) ON DELETE SET NULL,
    INDEX idx_referral_code (referral_code),
    INDEX idx_parent_id (parent_id)
);
```

### 3.2 Campaigns & Products
```sql
-- Chiến dịch affiliate
CREATE TABLE campaigns (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('active', 'paused', 'ended') DEFAULT 'active',
    
    -- Commission mặc định
    commission_type ENUM('percentage', 'flat') DEFAULT 'percentage',
    commission_value DECIMAL(10,2) DEFAULT 20.00,
    tier2_commission_enabled BOOLEAN DEFAULT TRUE,
    tier2_commission_rate DECIMAL(5,2) DEFAULT 5.00,
    
    -- Cookie
    cookie_duration_days INT DEFAULT 30,
    
    -- Attribution model
    attribution_model ENUM('first_click', 'last_click') DEFAULT 'last_click',
    
    start_date DATE,
    end_date DATE,
    created_by BIGINT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Sản phẩm/dịch vụ trong chiến dịch
CREATE TABLE campaign_products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    campaign_id BIGINT UNSIGNED NOT NULL,
    product_id VARCHAR(100) NOT NULL,
    product_name VARCHAR(255),
    product_price DECIMAL(12,2),
    
    -- Commission riêng cho sản phẩm (override campaign)
    commission_type ENUM('percentage', 'flat') DEFAULT NULL,
    commission_value DECIMAL(10,2) DEFAULT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
    UNIQUE KEY unique_campaign_product (campaign_id, product_id)
);

-- Coupon codes
CREATE TABLE coupons (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    campaign_id BIGINT UNSIGNED,
    affiliate_id BIGINT UNSIGNED,
    discount_type ENUM('percentage', 'fixed') DEFAULT 'percentage',
    discount_value DECIMAL(10,2) DEFAULT 0,
    usage_limit INT DEFAULT NULL,
    usage_count INT DEFAULT 0,
    valid_from DATE,
    valid_until DATE,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id)
);
```

### 3.3 Tracking & Conversions
```sql
-- Click tracking
CREATE TABLE clicks (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    click_id VARCHAR(64) UNIQUE NOT NULL, -- UUID
    
    -- Referral info
    affiliate_id BIGINT UNSIGNED NOT NULL,
    campaign_id BIGINT UNSIGNED,
    product_id VARCHAR(100),
    
    -- 2-tier info
    parent_affiliate_id BIGINT UNSIGNED, -- affiliate cha (nếu có)
    tier_level TINYINT DEFAULT 1, -- tier của ngườ gây ra click
    
    -- Tracking source
    source_type ENUM('link', 'coupon', 'api', 'postback') DEFAULT 'link',
    referral_code VARCHAR(50),
    coupon_code VARCHAR(50),
    sub_id VARCHAR(255), -- tracking parameter
    landing_page VARCHAR(500),
    
    -- User agent info
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_type ENUM('desktop', 'mobile', 'tablet'),
    browser VARCHAR(100),
    os VARCHAR(100),
    country VARCHAR(2),
    
    -- Fingerprint
    fingerprint_hash VARCHAR(64), -- để chống fraud
    
    -- Cookie
    cookie_id VARCHAR(64),
    cookie_expires_at TIMESTAMP,
    
    -- Attribution
    is_first_click BOOLEAN DEFAULT FALSE,
    is_last_click BOOLEAN DEFAULT FALSE,
    
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id),
    FOREIGN KEY (parent_affiliate_id) REFERENCES affiliate_profiles(id),
    INDEX idx_affiliate_clicked (affiliate_id, clicked_at),
    INDEX idx_click_id (click_id),
    INDEX idx_fingerprint (fingerprint_hash),
    INDEX idx_cookie (cookie_id)
);

-- Conversions (sales, leads)
CREATE TABLE conversions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    conversion_id VARCHAR(64) UNIQUE NOT NULL,
    
    -- Link to click
    click_id VARCHAR(64) NOT NULL,
    affiliate_id BIGINT UNSIGNED NOT NULL,
    parent_affiliate_id BIGINT UNSIGNED, -- cho tier 2
    
    -- Campaign & Product
    campaign_id BIGINT UNSIGNED,
    product_id VARCHAR(100),
    product_name VARCHAR(255),
    
    -- Conversion details
    conversion_type ENUM('sale', 'lead', 'install', 'signup') DEFAULT 'sale',
    order_id VARCHAR(100),
    order_value DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'VND',
    
    -- Customer info
    customer_email VARCHAR(255),
    customer_id VARCHAR(100),
    
    -- Commission calculation
    tier1_commission DECIMAL(12,2) DEFAULT 0, -- cho affiliate trực tiếp
    tier2_commission DECIMAL(12,2) DEFAULT 0, -- cho affiliate cha
    total_commission DECIMAL(12,2) GENERATED ALWAYS AS (tier1_commission + tier2_commission) STORED,
    
    -- Status
    status ENUM('pending', 'approved', 'rejected', 'paid') DEFAULT 'pending',
    
    -- Timestamps
    converted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    paid_at TIMESTAMP NULL,
    
    metadata JSON, -- extra data
    
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id),
    FOREIGN KEY (parent_affiliate_id) REFERENCES affiliate_profiles(id),
    FOREIGN KEY (click_id) REFERENCES clicks(click_id),
    INDEX idx_affiliate_status (affiliate_id, status),
    INDEX idx_converted_at (converted_at)
);

-- Fraud detection log
CREATE TABLE fraud_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    click_id VARCHAR(64),
    affiliate_id BIGINT UNSIGNED,
    reason VARCHAR(255),
    details JSON,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id)
);
```

### 3.4 Payments
```sql
-- Payout requests
CREATE TABLE payouts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    payout_id VARCHAR(64) UNIQUE NOT NULL,
    affiliate_id BIGINT UNSIGNED NOT NULL,
    
    -- Amount
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'VND',
    fee DECIMAL(12,2) DEFAULT 0,
    net_amount DECIMAL(12,2) GENERATED ALWAYS AS (amount - fee) STORED,
    
    -- Method
    method ENUM('sepay', 'bank_transfer') DEFAULT 'sepay',
    payment_info JSON, -- QR code data, transaction details
    
    -- Status
    status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    
    -- References
    reference_id VARCHAR(255), -- transaction ID từ SePay
    notes TEXT,
    
    -- Timestamps
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    
    processed_by BIGINT UNSIGNED,
    
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id),
    FOREIGN KEY (processed_by) REFERENCES users(id),
    INDEX idx_affiliate_status (affiliate_id, status)
);

-- Link conversions to payouts
CREATE TABLE payout_conversions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    payout_id BIGINT UNSIGNED NOT NULL,
    conversion_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    
    FOREIGN KEY (payout_id) REFERENCES payouts(id) ON DELETE CASCADE,
    FOREIGN KEY (conversion_id) REFERENCES conversions(id)
);

-- Commission balance (real-time)
CREATE TABLE commission_balances (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    affiliate_id BIGINT UNSIGNED UNIQUE NOT NULL,
    
    -- Balances
    pending_amount DECIMAL(12,2) DEFAULT 0,
    approved_amount DECIMAL(12,2) DEFAULT 0,
    paid_amount DECIMAL(12,2) DEFAULT 0,
    
    -- Breakdown
    tier1_pending DECIMAL(12,2) DEFAULT 0,
    tier1_approved DECIMAL(12,2) DEFAULT 0,
    tier2_pending DECIMAL(12,2) DEFAULT 0,
    tier2_approved DECIMAL(12,2) DEFAULT 0,
    
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id)
);
```

### 3.5 Settings & Audit
```sql
-- System settings
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    key_name VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Audit logs
CREATE TABLE audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(100),
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_created_at (created_at)
);

-- ╔═══════════════════════════════════════════════════════════════╗
-- ║          SEPAY.VN INTEGRATION TABLES                          ║
-- ╚═══════════════════════════════════════════════════════════════╝

-- SePay Webhook Transactions (Tiền vào từ khách hàng)
CREATE TABLE sepay_transactions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sepay_id BIGINT UNSIGNED UNIQUE NOT NULL,           -- ID giao dịch từ SePay
    gateway VARCHAR(50) NOT NULL,                       -- Vietcombank, Techcombank, v.v.
    transaction_date DATETIME NOT NULL,                 -- Thờ gian giao dịch
    account_number VARCHAR(50) NOT NULL,                -- Số tài khoản nhận
    
    -- Transaction details
    transfer_type ENUM('in', 'out') NOT NULL,           -- in = tiền vào, out = tiền ra
    transfer_amount DECIMAL(12,2) NOT NULL,             -- Số tiền
    accumulated DECIMAL(15,2),                          -- Số dư lũy kế (nếu có)
    
    -- Identification
    code VARCHAR(50),                                   -- Mã thanh toán tự nhận diện
    content TEXT,                                       -- Nội dung chuyển khoản
    reference_code VARCHAR(100),                        -- Mã tham chiếu ngân hàng
    description TEXT,                                   -- Toàn bộ nội dung SMS (nếu có)
    
    -- Matching
    matched_order_id VARCHAR(100),                      -- Ghép với order nào
    matched_type ENUM('order', 'deposit', 'payout', 'commission') DEFAULT NULL,
    matched_at DATETIME,                                -- Thờ gian ghép
    
    -- Status
    status ENUM('pending', 'matched', 'processed', 'failed') DEFAULT 'pending',
    
    -- Webhook tracking
    webhook_received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME,
    retry_count INT DEFAULT 0,
    
    raw_data JSON,                                      -- Dữ liệu gốc từ webhook
    
    INDEX idx_sepay_id (sepay_id),
    INDEX idx_reference_code (reference_code),
    INDEX idx_code (code),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_status (status),
    INDEX idx_transfer_type (transfer_type)
);

-- Commission Payout Transactions (Tiền ra cho affiliate)
CREATE TABLE commission_payouts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    payout_code VARCHAR(50) UNIQUE NOT NULL,            -- SEPAY-PAYOUT-XXXXXX
    
    -- Affiliate info
    affiliate_id BIGINT UNSIGNED NOT NULL,
    tier_level TINYINT NOT NULL,                        -- 1 hoặc 2
    
    -- Payout details
    amount DECIMAL(12,2) NOT NULL,                      -- Số tiền chi
    fee DECIMAL(12,2) DEFAULT 0,                        -- Phí chuyển khoản
    net_amount DECIMAL(12,2) GENERATED ALWAYS AS (amount - fee) STORED,
    
    -- SePay info
    sepay_transaction_id BIGINT UNSIGNED,               -- ID giao dịch SePay (tiền ra)
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    account_holder VARCHAR(255),
    
    -- Status
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    
    -- Related conversions
    conversion_ids JSON,                                -- List conversion IDs được thanh toán
    
    -- QR Code for payout (nếu dùng QR)
    qr_code_url TEXT,                                   -- URL ảnh QR SePay
    qr_expires_at DATETIME,                             -- QR hết hạn
    
    -- Timestamps
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME,
    completed_at DATETIME,
    
    -- Admin
    processed_by BIGINT UNSIGNED,
    notes TEXT,
    
    FOREIGN KEY (affiliate_id) REFERENCES affiliate_profiles(id),
    FOREIGN KEY (processed_by) REFERENCES users(id),
    INDEX idx_affiliate_status (affiliate_id, status),
    INDEX idx_status (status),
    INDEX idx_requested_at (requested_at)
);
```

---

## 4. API Specification

### 4.1 Authentication
```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout
POST   /api/auth/refresh
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
```

### 4.2 Admin APIs
```
-- Dashboard
GET    /api/admin/dashboard/stats
GET    /api/admin/dashboard/charts

-- Affiliates
GET    /api/admin/affiliates
GET    /api/admin/affiliates/:id
PUT    /api/admin/affiliates/:id/status
GET    /api/admin/affiliates/:id/tree
GET    /api/admin/affiliates/:id/sub-affiliates

-- Campaigns
GET    /api/admin/campaigns
POST   /api/admin/campaigns
GET    /api/admin/campaigns/:id
PUT    /api/admin/campaigns/:id
DELETE /api/admin/campaigns/:id

-- Conversions
GET    /api/admin/conversions
PUT    /api/admin/conversions/:id/approve
PUT    /api/admin/conversions/:id/reject

-- Payouts
GET    /api/admin/payouts
POST   /api/admin/payouts/:id/process
POST   /api/admin/payouts/:id/complete

-- Reports
GET    /api/admin/reports/overview
GET    /api/admin/reports/affiliates
GET    /api/admin/reports/conversions
GET    /api/admin/reports/export

-- Settings
GET    /api/admin/settings
PUT    /api/admin/settings
```

### 4.3 Affiliate APIs
```
-- Dashboard
GET    /api/affiliate/dashboard/stats
GET    /api/affiliate/dashboard/charts
GET    /api/affiliate/dashboard/recent-conversions

-- Profile
GET    /api/affiliate/profile
PUT    /api/affiliate/profile
PUT    /api/affiliate/payout-settings

-- Referrals
GET    /api/affiliate/referral-links
POST   /api/affiliate/referral-links
GET    /api/affiliate/sub-affiliates
GET    /api/affiliate/network-tree

-- Conversions & Earnings
GET    /api/affiliate/conversions
GET    /api/affiliate/earnings
GET    /api/affiliate/earnings/breakdown

-- Payouts
GET    /api/affiliate/payouts
POST   /api/affiliate/payouts/request
GET    /api/affiliate/payouts/:id

-- Reports
GET    /api/affiliate/reports/clicks
GET    /api/affiliate/reports/conversions
GET    /api/affiliate/reports/export
```

### 4.4 Tracking APIs (Public)
```
-- Click tracking
GET    /t/:referral_code              -- Redirect tracking
GET    /api/track/click               -- Record click (JS pixel)
POST   /api/track/conversion          -- Record conversion (server-to-server)
POST   /api/track/postback            -- Postback URL

-- Validation
GET    /api/track/validate-coupon/:code
```

---

## 5. Frontend Pages

### 5.1 Public Pages
```
/                         - Landing page
/login                    - Login
/register                 - Register affiliate
/register?ref=CODE        - Register with referral
/t/:code                 - Tracking redirect
```

### 5.2 Admin Portal
```
/admin/dashboard          - Admin dashboard
/admin/affiliates         - Quản lý affiliates
/admin/affiliates/:id     - Chi tiết affiliate + network tree
/admin/campaigns          - Quản lý campaigns
/admin/campaigns/:id      - Chi tiết campaign
/admin/conversions        - Danh sách conversions
/admin/payouts            - Quản lý payouts
/admin/reports            - Báo cáo & Analytics
/admin/settings           - Cấu hình hệ thống
```

### 5.3 Affiliate Portal
```
/dashboard                - Affiliate dashboard
/links                    - Quản lý referral links
/sub-affiliates           - Danh sách sub-affiliates
/network                  - Network tree visualization
/conversions              - Lịch sử conversions
/earnings                 - Thu nhập chi tiết
/payouts                  - Yêu cầu thanh toán
/payouts/history          - Lịch sử thanh toán
/profile                  - Thông tin cá nhân
/settings                 - Cài đặt
```

---

## 6. Task Breakdown

### Phase 1: Foundation (Backend)
- [ ] Setup Go project structure
- [ ] Database migrations
- [ ] Config management (env vars)
- [ ] JWT authentication middleware
- [ ] Logging & error handling
- [ ] API response standardization

### Phase 2: Core Backend
- [ ] User registration/login APIs
- [ ] Affiliate profile APIs
- [ ] Campaign management APIs
- [ ] Click tracking system
- [ ] Cookie & fingerprint handling
- [ ] Conversion tracking APIs
- [ ] Commission calculation engine

### Phase 3: 2-Tier Features (Backend)
- [ ] Parent-child relationship logic
- [ ] Tier 2 commission calculation
- [ ] Network tree queries
- [ ] Fraud detection rules
- [ ] Attribution model implementation

### Phase 4: Frontend - Auth & Admin
- [ ] Setup React + Vite project
- [ ] Auth pages (login, register)
- [ ] Admin dashboard layout
- [ ] Admin affiliate management
- [ ] Admin campaign management
- [ ] Admin conversion/payout management

### Phase 5: Frontend - Affiliate Portal
- [ ] Affiliate dashboard
- [ ] Referral links management
- [ ] Sub-affiliate network tree
- [ ] Earnings & conversions view
- [ ] Payout request flow

### Phase 6: Integration & DevOps
- [ ] SePay integration (QR payments)
- [ ] Email notifications
- [ ] Dockerfile cho backend
- [ ] Dockerfile cho frontend
- [ ] Docker Compose setup
- [ ] Production deployment

---

## 7. Technical Decisions

### Backend
- **Framework**: Gin (lightweight, fast)
- **ORM**: GORM (mature, feature-rich)
- **Cache**: Redis (sessions, real-time stats)
- **Local Cache**: go-cache (hot data)
- **Fingerprinting**: FingerprintJS server-side hoặc custom

### Frontend
- **Framework**: React 18
- **Build**: Vite 5
- **Styling**: Tailwind CSS + Headless UI
- **State**: Zustand (auth) + React Query (server state)
- **Charts**: Recharts hoặc Chart.js
- **Tables**: TanStack Table

### DevOps
- **Container**: Docker + Docker Compose
- **Web Server**: Nginx (reverse proxy, static files)
- **Database**: MySQL 8.0
- **Cache**: Redis 7

### External Services
- **Payment**: SePay.vn API (QR code)
- **Email**: SendGrid hoặc AWS SES
- **Fraud**: Custom rules + device fingerprinting

---

## 8. Security Considerations

1. **Click Fraud Detection**:
   - IP rate limiting
   - Fingerprint matching
   - User-agent analysis
   - Click timestamp patterns

2. **Self-Referral Prevention**:
   - Cookie validation
   - Email domain matching
   - Device fingerprint blacklist

3. **Data Protection**:
   - Password hashing (bcrypt)
   - JWT token rotation
   - HTTPS only
   - SQL injection prevention (parameterized queries)

4. **Access Control**:
   - Role-based permissions
   - API rate limiting
   - Audit logging

---

## 9. Success Metrics

- Click tracking accuracy: > 99%
- Conversion attribution: Correct 100%
- Commission calculation: 0 errors
- System uptime: > 99.9%
- Page load time: < 2s
- API response time: < 200ms (p95)

---

**Plan Version**: 1.0
**Created**: 2026-02-12
**Status**: ✅ REVIEWED & APPROVED by @reviewer

## Review History

| Date | Reviewer | Result | Notes |
|------|----------|--------|-------|
| 2026-02-12 | @reviewer | ✅ PASS | Schema complete, requirements clear |

**APPROVED FOR IMPLEMENTATION** 🚀
