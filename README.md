# Affiliate 2-Tier System

Hệ thống Affiliate Marketing hỗ trợ mô hình 2-tier (2 cấp) với thanh toán tích hợp SePay.vn.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AFFILIATE 2-TIER SYSTEM                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐         ┌──────────────┐                     │
│  │   BACKEND    │         │   FRONTEND   │                     │
│  │   (Go)       │◄───────►│   (React)    │                     │
│  │              │   API   │              │                     │
│  │ • Gin        │         │ • Vite       │                     │
│  │ • GORM       │         │ • TypeScript │                     │
│  │ • MySQL      │         │ • Tailwind   │                     │
│  │ • Redis      │         │ • React Query│                     │
│  │ • SePay      │         │ • Zustand    │                     │
│  └──────────────┘         └──────────────┘                     │
│          │                            │                        │
│          ▼                            ▼                        │
│  ┌─────────────────────────────────────────┐                   │
│  │         DOCKER COMPOSE                  │                   │
│  │  • MySQL 8.0  • Redis 7  • Nginx       │                   │
│  └─────────────────────────────────────────┘                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Backend

```bash
cd backend

# Copy config
cp .env.example .env

# Install dependencies
go mod download

# Run
go run cmd/api/main.go
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run dev server
npm run dev
```

### Docker (Full Stack)

```bash
# Start all services
docker-compose up --build
```

## 📋 Features

### 2-Tier Affiliate System
- **Tier 1 (Manager)**: Có thể tuyển sub-affiliates, nhận 20% hoa hồng trực tiếp + 5% từ sub-affiliates
- **Tier 2 (User)**: Chỉ nhận 20% hoa hồng trực tiếp, không thể tuyển thêm

### SePay.vn Integration
- Tạo QR code động cho thanh toán
- Webhook nhận thông báo giao dịch real-time
- Auto-match giao dịch với orders
- Chi hoa hồng tự động qua QR

### Core Features
- JWT Authentication
- Click tracking với fingerprinting
- Commission calculation (Tier 1 & Tier 2)
- Real-time dashboard
- Payout management

## 📁 Project Structure

```
affiliate/
├── backend/                 # Go Backend
│   ├── cmd/api/            # Entry point
│   ├── internal/           # Internal packages
│   │   ├── config/        # Configuration
│   │   ├── handlers/      # HTTP handlers
│   │   ├── middleware/    # JWT, CORS
│   │   ├── models/        # Database models
│   │   ├── repository/    # Data access layer
│   │   └── service/       # Business logic
│   ├── pkg/               # Shared packages
│   │   ├── cache/         # Redis + local cache
│   │   └── database/      # MySQL connection
│   └── migrations/        # SQL migrations
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # UI components
│   │   ├── hooks/         # React Query hooks
│   │   ├── pages/         # Route pages
│   │   ├── stores/        # Zustand stores
│   │   └── types/         # TypeScript types
│   └── ...
└── docker-compose.yml     # Docker orchestration
```

## 🔐 Environment Variables

### Backend (.env)
```
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=affiliate_user
DB_PASSWORD=your_password
DB_NAME=affiliate_db

# JWT
JWT_SECRET=your-secret-key-min-32-characters

# SePay
SEPAY_ACCOUNT_NUMBER=0010000000355
SEPAY_BANK_CODE=Vietcombank
SEPAY_ACCOUNT_HOLDER=YOUR_COMPANY_NAME
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8080/api
```

## 📚 API Documentation

See `API_DOCS.md` for complete API specification.

## 🧪 Testing

```bash
# Backend tests
cd backend
go test ./...

# Frontend tests
cd frontend
npm test
```

## 📝 License

MIT
