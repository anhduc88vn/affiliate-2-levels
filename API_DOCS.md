# Affiliate 2-Tier System - API Documentation

**Version**: 1.0  
**Date**: 2026-02-12  
**Status**: APPROVED - Ready for implementation

---

## Base URL

```
Development: http://localhost:8080/api
Production: https://api.yourdomain.com/api
```

## System Roles

Hệ thống có **3 role chính** + 1 đối tượng ngoài hệ thống:

```
┌─────────────────────────────────────────────────────────────┐
│                      ROLES                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. ADMIN (admin)                                           │
│     └── Quản trị toàn bộ hệ thống                           │
│     └── Quản lý users, campaigns, payouts                   │
│                                                             │
│  2. AFFILIATE TIER 1 (affiliate + tier_level=1)            │
│     └── Có thể tuyển sub-affiliate (tạo Tier 2)            │
│     └── Nhận commission: 20% (Tier 1) + 5% (Tier 2)        │
│     └── Dashboard: Network tree, sub-affiliate list        │
│                                                             │
│  3. AFFILIATE TIER 2 (affiliate + tier_level=2)            │
│     └── KHÔNG thể tuyển thêm ngườ (giới hạn 2 tier)        │
│     └── Nhận commission: 20% (Tier 1) only                  │
│     └── Dashboard: Chỉ hiển thị earnings riêng              │
│                                                             │
│  4. CUSTOMER (không phải user)                              │
│     └── Ngườ mua hàng qua link affiliate                    │
│     └── Được track qua cookie/fingerprint                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Authentication

All protected endpoints require Bearer token in Authorization header:

```
Authorization: Bearer <jwt_token>
```

Token payload:
```json
{
  "user_id": 123,
  "email": "user@example.com",
  "role": "affiliate",
  "exp": 1735689600
}
```

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      { "field": "email", "message": "Email is required" }
    ]
  }
}
```

### Pagination Response
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 100,
    "total_pages": 5
  }
}
```

---

## 1. Authentication APIs

### POST /auth/register
Register new affiliate (can include referral code)

**Request:**
```json
{
  "email": "affiliate@example.com",
  "password": "SecurePass123!",
  "full_name": "John Doe",
  "phone": "+84901234567",
  "referral_code": "ABC123"  // optional - for 2-tier signup
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 123,
      "email": "affiliate@example.com",
      "full_name": "John Doe",
      "role": "affiliate",
      "status": "pending"
    },
    "affiliate_profile": {
      "id": 456,
      "referral_code": "XYZ789",
      "parent_id": 100,  // if registered via referral
      "tier_level": 2,
      "tier1_commission_rate": 20.00,
      "tier2_commission_rate": 5.00
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### POST /auth/login
Login user

**Request:**
```json
{
  "email": "affiliate@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 123,
      "email": "affiliate@example.com",
      "full_name": "John Doe",
      "role": "affiliate",
      "status": "active"
    },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2..."
  }
}
```

### POST /auth/refresh
Refresh access token

**Request:**
```json
{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2..."
  }
}
```

### POST /auth/logout
Logout user

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 2. Admin APIs

### GET /admin/dashboard/stats
Get dashboard statistics

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "total_affiliates": 1250,
      "active_affiliates": 890,
      "total_sub_affiliates": 450,
      "total_clicks_today": 15420,
      "total_conversions_today": 320,
      "revenue_today": 85000000,
      "commission_today": 17000000
    },
    "tier_breakdown": {
      "tier1_commission": 15000000,
      "tier2_commission": 2000000
    }
  }
}
```

### GET /admin/dashboard/charts
Get chart data

**Query params:** `period=7d|30d|90d`

**Response:**
```json
{
  "success": true,
  "data": {
    "clicks": [
      { "date": "2026-02-05", "value": 1200 },
      { "date": "2026-02-06", "value": 1350 }
    ],
    "conversions": [
      { "date": "2026-02-05", "value": 45 },
      { "date": "2026-02-06", "value": 52 }
    ],
    "revenue": [
      { "date": "2026-02-05", "value": 12500000 },
      { "date": "2026-02-06", "value": 14500000 }
    ]
  }
}
```

### GET /admin/affiliates
List all affiliates

**Query params:**
- `page` (number, default: 1)
- `per_page` (number, default: 20)
- `status` (string: active|inactive|pending|banned)
- `search` (string: search by email/name)
- `has_parent` (boolean: true for sub-affiliates only)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 456,
      "user": {
        "id": 123,
        "email": "affiliate@example.com",
        "full_name": "John Doe",
        "status": "active"
      },
      "referral_code": "XYZ789",
      "parent_id": null,
      "tier_level": 1,
      "two_tier_enabled": true,
      "sub_affiliate_count": 15,
      "total_clicks": 50000,
      "total_conversions": 1200,
      "total_revenue": 500000000,
      "total_commission": 100000000,
      "created_at": "2026-01-15T08:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 1250,
    "total_pages": 63
  }
}
```

### GET /admin/affiliates/:id
Get affiliate details

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 456,
    "user": {
      "id": 123,
      "email": "affiliate@example.com",
      "full_name": "John Doe",
      "phone": "+84901234567",
      "avatar_url": "https://...",
      "status": "active",
      "created_at": "2026-01-15T08:00:00Z"
    },
    "referral_code": "XYZ789",
    "parent": null,
    "tier_level": 1,
    "tier1_commission_rate": 20.00,
    "tier2_commission_rate": 5.00,
    "cookie_duration_days": 30,
    "two_tier_enabled": true,
    "payout_method": "sepay",
    "payout_info": {
      "bank_name": "Vietcombank",
      "account_number": "1234567890"
    },
    "minimum_payout": 100000,
    "stats": {
      "total_clicks": 50000,
      "total_conversions": 1200,
      "total_revenue": 500000000,
      "total_commission_tier1": 95000000,
      "total_commission_tier2": 5000000
    }
  }
}
```

### GET /admin/affiliates/:id/tree
Get affiliate network tree

**Response:**
```json
{
  "success": true,
  "data": {
    "affiliate": {
      "id": 456,
      "full_name": "John Doe",
      "referral_code": "XYZ789"
    },
    "sub_affiliates": [
      {
        "id": 789,
        "full_name": "Jane Smith",
        "referral_code": "ABC123",
        "tier_level": 2,
        "joined_at": "2026-01-20T10:00:00Z",
        "stats": {
          "total_revenue": 100000000,
          "commission_generated": 20000000
        }
      }
    ],
    "tree_stats": {
      "total_sub_affiliates": 15,
      "total_network_revenue": 1500000000,
      "total_network_commission": 300000000
    }
  }
}
```

### PUT /admin/affiliates/:id/status
Update affiliate status

**Request:**
```json
{
  "status": "active",
  "reason": "Verification completed"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 456,
    "status": "active",
    "updated_at": "2026-02-12T10:00:00Z"
  }
}
```

### GET /admin/campaigns
List campaigns

**Query params:**
- `page`, `per_page`
- `status` (active|paused|ended)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Summer Sale 2026",
      "description": "Big summer promotion",
      "status": "active",
      "commission_type": "percentage",
      "commission_value": 20.00,
      "tier2_commission_enabled": true,
      "tier2_commission_rate": 5.00,
      "cookie_duration_days": 30,
      "attribution_model": "last_click",
      "start_date": "2026-06-01",
      "end_date": "2026-08-31",
      "created_at": "2026-05-01T00:00:00Z"
    }
  ]
}
```

### POST /admin/campaigns
Create campaign

**Request:**
```json
{
  "name": "New Year Sale",
  "description": "New Year promotion",
  "commission_type": "percentage",
  "commission_value": 25.00,
  "tier2_commission_enabled": true,
  "tier2_commission_rate": 5.00,
  "cookie_duration_days": 30,
  "attribution_model": "last_click",
  "start_date": "2026-01-01",
  "end_date": "2026-01-31"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 2,
    "name": "New Year Sale",
    "status": "active",
    "created_at": "2026-02-12T10:00:00Z"
  }
}
```

### GET /admin/conversions
List conversions

**Query params:**
- `page`, `per_page`
- `status` (pending|approved|rejected|paid)
- `affiliate_id`
- `campaign_id`
- `date_from`, `date_to`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1000,
      "conversion_id": "CONV-20260212-ABC123",
      "affiliate": {
        "id": 456,
        "full_name": "John Doe"
      },
      "parent_affiliate": null,
      "campaign": {
        "id": 1,
        "name": "Summer Sale 2026"
      },
      "conversion_type": "sale",
      "order_id": "ORDER-12345",
      "order_value": 2500000,
      "tier1_commission": 500000,
      "tier2_commission": 0,
      "total_commission": 500000,
      "status": "pending",
      "converted_at": "2026-02-12T08:30:00Z"
    }
  ]
}
```

### PUT /admin/conversions/:id/approve
Approve conversion

**Request:**
```json
{
  "notes": "Valid order confirmed"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1000,
    "status": "approved",
    "approved_at": "2026-02-12T10:00:00Z"
  }
}
```

### GET /admin/payouts
List payout requests

**Query params:**
- `status` (pending|processing|completed|failed)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 500,
      "payout_id": "PAY-20260212-XYZ789",
      "affiliate": {
        "id": 456,
        "full_name": "John Doe",
        "payout_method": "sepay"
      },
      "amount": 5000000,
      "fee": 0,
      "net_amount": 5000000,
      "method": "sepay",
      "status": "pending",
      "conversion_count": 25,
      "requested_at": "2026-02-12T09:00:00Z"
    }
  ]
}
```

### POST /admin/payouts/:id/process
Process payout (generate QR)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 500,
    "status": "processing",
    "payment_info": {
      "qr_code_url": "https://sepay.vn/qr/...",
      "expires_at": "2026-02-12T10:30:00Z"
    }
  }
}
```

### GET /admin/settings
Get system settings

**Response:**
```json
{
  "success": true,
  "data": {
    "site_name": "Affiliate Pro",
    "default_tier1_rate": 20.00,
    "default_tier2_rate": 5.00,
    "default_cookie_days": 30,
    "two_tier_enabled": true,
    "minimum_payout": 100000,
    "sepay_enabled": true,
    "fraud_rules": {
      "max_clicks_per_ip_per_hour": 10,
      "self_referral_block": true
    }
  }
}
```

### PUT /admin/settings
Update settings

**Request:**
```json
{
  "default_tier1_rate": 25.00,
  "default_cookie_days": 45,
  "fraud_rules": {
    "max_clicks_per_ip_per_hour": 5
  }
}
```

---

## 3. Affiliate APIs

### GET /affiliate/dashboard/stats
Get affiliate dashboard stats

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "total_clicks": 5000,
      "total_conversions": 150,
      "conversion_rate": 3.0,
      "total_revenue": 125000000
    },
    "earnings": {
      "today": 1250000,
      "this_week": 8500000,
      "this_month": 35000000,
      "total": 350000000
    },
    "tier_breakdown": {
      "tier1": {
        "clicks": 3500,
        "conversions": 120,
        "commission": 300000000
      },
      "tier2": {
        "sub_affiliates": 15,
        "clicks": 1500,
        "conversions": 30,
        "commission": 50000000
      }
    },
    "balance": {
      "pending": 5000000,
      "approved": 15000000,
      "available_for_payout": 15000000
    }
  }
}
```

### GET /affiliate/profile
Get current affiliate profile

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 456,
    "user": {
      "id": 123,
      "email": "affiliate@example.com",
      "full_name": "John Doe",
      "phone": "+84901234567",
      "avatar_url": "https://..."
    },
    "referral_code": "XYZ789",
    "referral_link": "https://yourdomain.com/t/XYZ789",
    "tier_level": 1,
    "tier1_commission_rate": 20.00,
    "tier2_commission_rate": 5.00,
    "two_tier_enabled": true,
    "parent_id": null,
    "sub_affiliate_count": 15,
    "cookie_duration_days": 30,
    "payout_settings": {
      "method": "sepay",
      "minimum_payout": 100000,
      "bank_info": {
        "bank_name": "Vietcombank",
        "account_number": "***7890"
      }
    }
  }
}
```

### GET /affiliate/sub-affiliates
List sub-affiliates

**⚠️ Important:** 
- **Tier 1 Affiliate**: Có thể xem danh sách sub-affiliates đã tuyển
- **Tier 2 Affiliate**: API trả về lỗi 403 (không có quyền - Tier 2 không thể tuyển sub-affiliate)

**Response (Tier 1 only):
```json
{
  "success": true,
  "data": [
    {
      "id": 789,
      "full_name": "Jane Smith",
      "email": "jane@example.com",
      "referral_code": "ABC123",
      "joined_at": "2026-01-20T10:00:00Z",
      "status": "active",
      "performance": {
        "total_clicks": 1000,
        "total_conversions": 25,
        "total_revenue": 50000000,
        "commission_generated_for_parent": 2500000
      }
    }
  ],
  "summary": {
    "total_sub_affiliates": 15,
    "active_sub_affiliates": 12,
    "total_network_revenue": 750000000,
    "total_tier2_commission_earned": 37500000
  }
}
```

### GET /affiliate/network-tree
Get network tree visualization

**⚠️ Important:**
- **Tier 1 Affiliate**: Xem được cây mạng lưới gồm mình và tất cả sub-affiliates (Tier 2)
- **Tier 2 Affiliate**: Chỉ xem được thông tin của mình và ngườ giới thiệu (parent), không có sub-affiliates

**Response:
```json
{
  "success": true,
  "data": {
    "me": {
      "id": 456,
      "full_name": "John Doe",
      "avatar": "https://..."
    },
    "tree": [
      {
        "id": 789,
        "full_name": "Jane Smith",
        "avatar": "https://...",
        "tier": 2,
        "joined_at": "2026-01-20",
        "stats": {
          "revenue": 50000000,
          "my_commission": 2500000
        },
        "children": []  // tier 3 if supported
      }
    ],
    "stats": {
      "total_levels": 2,
      "total_members": 16
    }
  }
}
```

### GET /affiliate/conversions
Get conversion history

**Query params:**
- `page`, `per_page`
- `status`
- `date_from`, `date_to`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1000,
      "conversion_id": "CONV-20260212-ABC123",
      "campaign_name": "Summer Sale 2026",
      "conversion_type": "sale",
      "order_value": 2500000,
      "commission": 500000,
      "tier": 1,
      "status": "approved",
      "converted_at": "2026-02-12T08:30:00Z"
    }
  ]
}
```

### GET /affiliate/earnings/breakdown
Get earnings breakdown by tier

**Query params:** `period=7d|30d|90d|all`

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_tier1": 300000000,
      "total_tier2": 50000000,
      "grand_total": 350000000
    },
    "tier1_details": [
      {
        "month": "2026-02",
        "clicks": 3500,
        "conversions": 120,
        "commission": 50000000
      }
    ],
    "tier2_details": [
      {
        "month": "2026-02",
        "sub_affiliate_count": 15,
        "conversions": 30,
        "commission": 10000000
      }
    ],
    "by_sub_affiliate": [
      {
        "affiliate_id": 789,
        "full_name": "Jane Smith",
        "conversions": 25,
        "commission_generated": 2500000
      }
    ]
  }
}
```

### POST /affiliate/payouts/request
Request payout

**Request:**
```json
{
  "amount": 5000000,  // must be >= minimum_payout
  "method": "sepay"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 501,
    "payout_id": "PAY-20260212-NEW001",
    "amount": 5000000,
    "status": "pending",
    "requested_at": "2026-02-12T10:00:00Z",
    "estimated_process_time": "24-48 hours"
  }
}
```

---

## 3.5 SePay Payment APIs

### QR Code Generation

#### GET /payments/qr
Generate VietQR code for payment

**Query params:**
- `order_id` (required) - Order ID to pay for
- `amount` (optional) - Custom amount (if not from order)

**Response:**
```json
{
  "success": true,
  "data": {
    "qr_url": "https://qr.sepay.vn/img?acc=0010000000355&bank=Vietcombank&amount=250000&des=ORDER123456",
    "order_id": "ORDER-123456",
    "amount": 250000,
    "bank": {
      "name": "Vietcombank",
      "account": "0010000000355",
      "holder": "CONG TY TNHH AFFILIATE PRO"
    },
    "description": "ORDER123456",
    "expires_at": "2026-02-12T11:00:00Z"
  }
}
```

**Frontend Usage:**
```html
<img src="https://qr.sepay.vn/img?acc=0010000000355&bank=Vietcombank&amount=250000&des=ORDER123456" 
     alt="Quét mã để thanh toán" />
```

### Webhook Endpoint

#### POST /webhooks/sepay
Receive payment notifications from SePay

**Headers:**
```
Content-Type: application/json
```

**Request Body (Tiền vào từ khách hàng):**
```json
{
  "id": 92704,
  "gateway": "Vietcombank",
  "transactionDate": "2026-02-12 14:02:37",
  "accountNumber": "0123499999",
  "code": "ORDER123456",
  "content": "Thanh toan don hang ORDER123456",
  "transferType": "in",
  "transferAmount": 250000,
  "accumulated": 19077000,
  "subAccount": null,
  "referenceCode": "MBVCB.3278907687",
  "description": ""
}
```

**Processing Logic:**
1. Check duplicate bằng `id` hoặc `referenceCode`
2. Save vào `sepay_transactions`
3. Nhận diện order qua `code` hoặc parse từ `content`
4. Nếu match được order → Cập nhật order status
5. Trigger commission calculation cho affiliate

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "transaction_id": 92704,
    "matched": true,
    "order_id": "ORDER-123456",
    "message": "Payment processed successfully"
  }
}
```

**Response Error:**
- HTTP 201: Success (theo yêu cầu SePay)
- HTTP 200: Success (cho API Key auth)

### Commission Payout APIs (Admin)

#### POST /admin/payouts/:id/generate-qr
Generate QR code for commission payout

**Request:**
```json
{
  "bank_name": "Vietcombank",
  "account_number": "1234567890",
  "account_holder": "NGUYEN VAN A"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "payout_id": "PAY-20260212-XYZ789",
    "qr_url": "https://qr.sepay.vn/img?acc=1234567890&bank=Vietcombank&amount=5000000&des=HOAHONG%20THANG%202",
    "amount": 5000000,
    "expires_at": "2026-02-12T12:00:00Z"
  }
}
```

### Transaction Management

#### GET /admin/sepay/transactions
List SePay transactions

**Query params:**
- `status` (pending|matched|processed|failed)
- `transfer_type` (in|out)
- `date_from`, `date_to`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 92704,
      "gateway": "Vietcombank",
      "transaction_date": "2026-02-12T14:02:37Z",
      "transfer_type": "in",
      "transfer_amount": 250000,
      "content": "Thanh toan don hang ORDER123456",
      "code": "ORDER123456",
      "status": "matched",
      "matched_order_id": "ORDER-123456",
      "matched_at": "2026-02-12T14:03:15Z"
    }
  ]
}
```

#### POST /admin/sepay/transactions/:id/match
Manually match transaction to order

**Request:**
```json
{
  "order_id": "ORDER-123456",
  "type": "order"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction_id": 92704,
    "order_id": "ORDER-123456",
    "status": "matched"
  }
}
```

---

## 4. Tracking APIs (Public)

### GET /t/:referral_code
Track click and redirect

**Query params:**
- `campaign_id` (optional)
- `product_id` (optional)
- `sub_id` (optional, for tracking)

**Flow:**
1. Record click with fingerprint
2. Set tracking cookie
3. Redirect to landing page

### POST /track/click
Record click via JavaScript (for single-page apps)

**Request:**
```json
{
  "referral_code": "XYZ789",
  "campaign_id": 1,
  "landing_page": "https://yourdomain.com/product/123",
  "fingerprint": "abc123...",
  "metadata": {
    "screen_resolution": "1920x1080",
    "timezone": "Asia/Ho_Chi_Minh"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "click_id": "CLICK-20260212-XYZ789",
    "cookie_expires": "2026-03-14T10:00:00Z"
  }
}
```

### POST /track/conversion
Record conversion (server-to-server)

**Headers:**
```
X-API-Key: your_merchant_api_key
```

**Request:**
```json
{
  "click_id": "CLICK-20260212-XYZ789",  // or
  "referral_code": "XYZ789",
  "order_id": "ORDER-12345",
  "order_value": 2500000,
  "currency": "VND",
  "customer_email": "customer@example.com",
  "products": [
    {
      "product_id": "PROD-001",
      "name": "Product Name",
      "price": 2500000,
      "quantity": 1
    }
  ],
  "metadata": {
    "payment_method": "credit_card",
    "shipping_cost": 30000
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "conversion_id": "CONV-20260212-ABC123",
    "affiliate_id": 456,
    "tier1_commission": 500000,
    "tier2_commission": 0,
    "status": "pending"
  }
}
```

### GET /track/validate-coupon/:code
Validate coupon code

**Response:**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "coupon": {
      "code": "SUMMER2026",
      "discount_type": "percentage",
      "discount_value": 20,
      "affiliate_id": 456,
      "affiliate_name": "John Doe"
    }
  }
}
```

---

## 5. Webhook Events

System sends webhooks to registered URLs:

### conversion.created
```json
{
  "event": "conversion.created",
  "data": {
    "conversion_id": "CONV-20260212-ABC123",
    "affiliate_id": 456,
    "order_value": 2500000,
    "commission": 500000,
    "created_at": "2026-02-12T10:00:00Z"
  }
}
```

### conversion.approved
```json
{
  "event": "conversion.approved",
  "data": {
    "conversion_id": "CONV-20260212-ABC123",
    "commission": 500000,
    "approved_at": "2026-02-12T10:00:00Z"
  }
}
```

### payout.completed
```json
{
  "event": "payout.completed",
  "data": {
    "payout_id": "PAY-20260212-XYZ789",
    "affiliate_id": 456,
    "amount": 5000000,
    "method": "sepay",
    "transaction_id": "SEPAY-123456"
  }
}
```

---

## 6. Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or expired token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Invalid input data |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `AFFILIATE_NOT_FOUND` | 404 | Affiliate profile not found |
| `INVALID_REFERRAL_CODE` | 400 | Referral code does not exist |
| `SELF_REFERRAL_DETECTED` | 400 | Cannot refer yourself |
| `INSUFFICIENT_BALANCE` | 400 | Not enough balance for payout |
| `MINIMUM_PAYOUT_NOT_MET` | 400 | Amount below minimum payout |
| `TIER2_CANNOT_RECRUIT` | 403 | Tier 2 affiliate cannot recruit sub-affiliates |
| `CONVERSION_ALREADY_EXISTS` | 409 | Duplicate order_id |

---

## 7. Rate Limits

| Endpoint | Limit |
|----------|-------|
| `/auth/*` | 10 requests/minute |
| `/track/*` | 100 requests/minute per IP |
| `/admin/*` | 1000 requests/minute |
| `/affiliate/*` | 100 requests/minute |

---

**END OF DOCUMENT**

## Review History

| Date | Reviewer | Result | Notes |
|------|----------|--------|-------|
| 2026-02-12 | @reviewer | ✅ PASS | API contracts clear, consistent |

**Approved by:**
- ✅ Backend Team
- ✅ Frontend Team
- ✅ Reviewer Agent
- 📅 Ready for implementation
