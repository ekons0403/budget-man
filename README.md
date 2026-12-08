# 💰 budget-man

간편하게 수입과 지출을 기록하고 관리할 수 있는 개인 가계부 앱입니다.

## 🛠️ Tech Stack

- **Frontend:** React Native, Expo
- **Web:** Expo Web
- **Backend:** Supabase
- **Database:** Supabase PostgreSQL
- **Authentication:** Supabase Auth
- **Storage:** AsyncStorage

## 📌 주요 기능

### 1. 회원 관리
- 회원가입 및 로그인
- 이메일 인증 안내
- 로그아웃
- 로그인 아이디 저장

### 2. 메인 화면
- 월간 달력 UI
- 이전 달 / 다음 달 이동
- 오늘 날짜 강조 표시
- 수입 및 지출 등록 화면 이동

### 3. 거래 내역 관리
- 수입 등록
- 지출 등록
- 금액 입력
- 카테고리 선택
- 메모 입력
- 거래 날짜 지정
- Supabase 데이터베이스 저장

### 4. 데이터 관리
- Supabase 사용자 인증
- 사용자별 거래 데이터 관리
- RLS(Row Level Security)를 통한 데이터 접근 제어

## 📂 프로젝트 구조

```text
budget-man/
├── App.js
├── supabase.js
├── src/
│   ├── components/
│   │   └── Calendar.js
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── SignupScreen.js
│   │   ├── HomeScreen.js
│   │   └── AddTransactionScreen.js
│   └── services/
│       └── transactionService.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

## 🚀 실행 방법

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경변수 설정

프로젝트 루트에 `.env` 파일을 생성합니다.

```env
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

### 3. 프로젝트 실행

```bash
npx expo start
```

웹으로 실행하려면:

```bash
npx expo start --web
```

## 🗄️ Database

Supabase PostgreSQL 사용

### transactions 테이블

| 컬럼 | 설명 |
|---|---|
| id | 거래 고유 ID |
| user_id | 사용자 ID |
| type | 수입 / 지출 |
| amount | 거래 금액 |
| category | 거래 카테고리 |
| memo | 거래 메모 |
| transaction_date | 거래 날짜 |
| created_at | 생성 시간 |

## 🎨 Design

- Main Color: `#2878E8`
- Light Blue: `#EAF2FF`
- Background: `#FFFFFF`
- Text: `#263449`

## 📅 Development Progress

- [x] Expo 프로젝트 생성
- [x] Supabase 연동
- [x] 회원가입 및 로그인
- [x] 이메일 인증 안내
- [x] 아이디 저장
- [x] 월간 달력 UI
- [x] 수입 및 지출 등록 화면
- [x] 거래 내역 Supabase 저장
- [ ] 날짜별 거래 내역 조회
- [ ] 달력에 수입 및 지출 표시
- [ ] 월별 수입 및 지출 통계
- [ ] 거래 내역 수정 및 삭제
- [ ] 모바일 앱 빌드

---

**Repository:** https://github.com/ekons0403/budget-man
