# 💰 budget-man

**나의 수입과 지출을 기록하고 관리하는 개인 가계부 애플리케이션**

budget-man은 웹과 모바일 환경에서 모두 사용할 수 있는 개인 가계부 앱입니다. 월별 달력을 중심으로 수입과 지출을 기록하고, 소비 패턴을 관리할 수 있는 서비스를 목표로 개발하고 있습니다.

---

## 📌 프로젝트 소개

- **프로젝트명:** budget-man
- **개발 목적:** 개인 수입 및 지출 관리
- **지원 플랫폼:** Web / Android / iOS
- **개발 상태:** 초기 개발 단계

## 🛠️ 기술 스택

| 구분 | 기술 |
|---|---|
| Language | JavaScript |
| Framework | React Native |
| Platform | Expo |
| Web | Expo Web |
| Database | Supabase (도입 예정) |
| Authentication | Supabase Auth (도입 예정) |
| Version Control | Git / GitHub |

## 🎨 디자인

**White + Blue Theme**

- Main Color: `#2878E8`
- Sub Color: `#EAF2FF`
- Background: `#FFFFFF`
- Text: `#263449`

깔끔하고 직관적인 UI를 목표로 하며, 웹과 모바일에서 일관된 사용자 경험을 제공하도록 설계합니다.

## 📱 현재 구현 기능

### 1. 로그인 화면
- 이메일 입력
- 비밀번호 입력
- 로그인 화면 UI
- 회원가입 화면 이동

### 2. 회원가입 화면
- 이름 입력
- 이메일 입력
- 비밀번호 입력
- 로그인 화면 이동

### 3. 메인 화면
- 월별 달력 표시
- 이전 달 / 다음 달 이동
- 오늘 날짜 강조 표시
- 일요일 및 토요일 색상 구분
- 로그아웃 버튼

※ 현재 로그인 및 회원가입은 UI 테스트용 임시 기능이며 실제 인증 기능은 아직 구현되지 않았습니다.

## 🚀 실행 방법

### 1. 프로젝트 다운로드

```bash
git clone https://github.com/ekons0403/budget-man.git
cd budget-man
```

### 2. 패키지 설치

```bash
npm install
```

### 3. 웹 실행

```bash
npx expo start --web
```

### 4. 모바일 실행

```bash
npx expo start
```

Expo Go 앱으로 QR 코드를 스캔하여 모바일에서 실행할 수 있습니다.

## 📂 프로젝트 구조

```text
budget-man/
├── assets/
├── App.js
├── app.json
├── package.json
├── package-lock.json
└── .gitignore
```

## 🗓️ 개발 예정 기능

- [ ] Supabase 연동
- [ ] 이메일 회원가입 및 로그인
- [ ] 로그인 상태 유지
- [ ] 사용자별 데이터 관리
- [ ] 수입 및 지출 등록
- [ ] 날짜별 거래 내역 표시
- [ ] 월별 수입 및 지출 통계
- [ ] 예산 설정 및 관리
- [ ] 웹 및 모바일 최적화

## 👨‍💻 Developer

- GitHub: [@ekons0403](https://github.com/ekons0403)

---

**budget-man**  
*Manage your money, manage your life.*
