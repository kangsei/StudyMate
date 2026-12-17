# StudyMate

대학생을 위한 스터디 모집 및 관리 웹 서비스

## 1. 프로젝트 소개

StudyMate는 대학생들이 원하는 주제의 스터디를 모집하고 참여할 수 있도록 지원하는 웹 서비스입니다.

스터디 개설자는 스터디를 생성하고 신청자를 관리할 수 있으며, 참여자는 원하는 스터디에 신청하고 승인된 스터디의 일정과 활동을 확인할 수 있습니다.

### 개발 목적
- 대학생들의 효율적인 스터디 모집 및 참여 지원
- 스터디 신청 및 승인 과정의 편리한 관리
- 스터디 일정과 활동 진행 상황 관리

## 2. 주요 기능

### 회원 관리
- 회원가입 및 로그인
- 비밀번호 암호화 저장
- JWT 기반 사용자 인증

### 스터디 관리
- 스터디 생성
- 전체 스터디 목록 조회
- 스터디 상세 정보 확인
- 모집 정원 및 모집 상태 관리

### 스터디 신청 및 관리
- 스터디 참여 신청
- 스터디 개설자의 신청자 목록 조회
- 신청 승인 및 관리
- 신청 결과 확인

### 일정 및 활동 관리
- 스터디 일정 등록 및 조회
- 스터디 활동 등록 및 조회
- 활동 완료 상태 관리

## 3. 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express |
| Database | MariaDB |
| Authentication | JWT |
| Password Encryption | bcrypt |
| Web Server | Nginx |
| Process Manager | PM2 |
| Version Control | Git, GitHub |

## 4. 데이터베이스 구성

데이터베이스 이름: `study_platform`

| 테이블 | 설명 |
|---|---|
| users | 사용자 정보 |
| studies | 스터디 정보 |
| applications | 스터디 참여 신청 정보 |
| study_schedules | 스터디 일정 정보 |
| study_activities | 스터디 활동 정보 |

데이터베이스 초기화 SQL 파일은 `backend/schema.sql`에 포함되어 있습니다.

## 5. 프로젝트 구조

```text
StudyMate/
├── backend/
│   ├── src/
│   │   └── routes/
│   │       ├── auth.ts
│   │       ├── studies.ts
│   │       └── applications.ts
│   ├── .env.example
│   ├── schema.sql
│   └── package.json
│
├── frontend/
│   ├── src/
│   └── package.json
│
└── README.md
```

## 6. 실행 방법

### 6-1. 저장소 복제

```bash
git clone https://github.com/kangsei/StudyMate.git
cd StudyMate
```

### 6-2. 데이터베이스 설정

MariaDB에서 데이터베이스를 생성합니다.

```sql
CREATE DATABASE study_platform
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

데이터베이스 초기화 파일을 실행합니다.

```bash
mariadb -u 사용자명 -p study_platform < backend/schema.sql
```

### 6-3. Backend 설정

```bash
cd backend
npm install
```

`backend/.env.example`을 참고하여 `.env` 파일을 생성하고 데이터베이스 접속 정보를 설정합니다.

환경변수 항목:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=study_platform
PORT=3000
JWT_SECRET=your_random_secret
```

Backend 실행:

```bash
npm run dev
```

### 6-4. Frontend 설정

새 터미널에서 실행합니다.

```bash
cd frontend
npm install
npm run dev
```

## 7. 인증 및 권한 관리

- JWT를 사용하여 로그인 사용자 인증
- bcrypt를 이용한 비밀번호 암호화
- 스터디 개설자와 참여자의 권한 구분
- 스터디 개설자는 신청자 관리 및 일정·활동 관리 가능
- 승인된 참여자는 해당 스터디의 일정과 활동 확인 가능

## 8. 테스트 및 검증

다음과 같은 주요 기능을 테스트했습니다.

| 테스트 항목 | 검증 결과 |
|---|---|
| 회원가입 및 로그인 | 정상 작동 |
| 스터디 생성 | 정상 작동 |
| 스터디 목록 조회 | 정상 작동 |
| 스터디 참여 신청 | 정상 작동 |
| 신청자 목록 조회 | 정상 작동 |
| 신청 승인 | 정상 작동 |
| 승인된 스터디 확인 | 정상 작동 |
| 일정 등록 및 조회 | 정상 작동 |
| 활동 등록 및 조회 | 정상 작동 |
| 활동 완료 처리 | 정상 작동 |

## 9. 배포 정보

- 배포 환경: JCloud Ubuntu 24.04
- 웹 서비스 주소: http://s.jedutools.io:23114
- 웹 서버: Nginx
- Backend 실행 관리: PM2
- Backend 포트: 3000
- Database: MariaDB

### 서버 실행 및 관리

Backend 상태 확인:

```bash
pm2 status
```

Backend 재시작:

```bash
pm2 restart studymate-backend
```

Backend 로그 확인:

```bash
pm2 logs studymate-backend
```

## 10. GitHub

Repository: https://github.com/kangsei/StudyMate
