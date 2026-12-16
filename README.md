# StudyMate

대학생을 위한 스터디 모집 및 관리 웹서비스

## 1. 프로젝트 소개

StudyMate는 대학생들이 함께 공부할 스터디를 찾고, 직접 스터디를 개설하여 참여자를 모집하고 관리할 수 있는 웹서비스입니다.

스터디 가입 신청과 승인 기능을 제공하며, 승인된 참여자들은 스터디별 일정과 활동을 확인하고 관리할 수 있습니다.

## 2. 주요 기능

### 회원 관리
- 회원가입 및 로그인
- 비밀번호 암호화 저장
- JWT 기반 사용자 인증

### 스터디 관리
- 스터디 등록 및 조회
- 스터디 상세 정보 확인
- 스터디장 권한 기반 관리

### 가입 신청 관리
- 스터디 가입 신청
- 스터디장의 가입 승인 및 거절
- 신청 상태 확인
- 중복 신청 방지

### 일정 관리
- 스터디 일정 등록 및 조회
- 일정 삭제
- 스터디장 및 승인된 참여자 접근 권한 관리

### 활동 관리
- 스터디 활동 등록 및 조회
- 활동 완료 체크 및 취소
- 활동 삭제
- 참여자 권한에 따른 기능 제한

## 3. 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express |
| Database | MariaDB |
| Authentication | JWT, bcrypt |
| Version Control | Git, GitHub |

## 4. 데이터베이스 구성

| 테이블 | 설명 |
|---|---|
| users | 회원 정보 |
| studies | 스터디 정보 |
| applications | 스터디 가입 신청 및 승인 정보 |
| study_schedules | 스터디 일정 정보 |
| study_activities | 스터디 활동 정보 |

## 5. 프로젝트 실행 방법

### Backend 실행

```bash
cd backend
npm install
```

`.env` 파일을 생성하고 데이터베이스 접속 정보를 설정합니다.

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=본인의_DB_비밀번호
DB_NAME=study_platform
PORT=3000
JWT_SECRET=본인의_비밀키
```

서버 실행:

```bash
npm run dev
```

### Frontend 실행

새 터미널에서 다음 명령어를 실행합니다.

```bash
cd frontend
npm install
npm run dev
```

브라우저에서 Vite가 안내하는 로컬 주소로 접속합니다.

## 6. 사용자 권한

- 비로그인 사용자: 스터디 목록 조회
- 로그인 사용자: 스터디 개설 및 가입 신청
- 스터디장: 가입 신청 승인·거절, 일정 및 활동 등록·삭제
- 승인된 참여자: 스터디 일정 조회 및 활동 완료 상태 변경

## 7. 테스트 및 검증

- 회원가입 및 로그인 기능 확인
- 스터디 생성 및 조회 확인
- 가입 신청 및 승인·거절 확인
- 중복 가입 신청 방지 확인
- 일정 등록 및 삭제 확인
- 활동 등록, 완료 처리 및 삭제 확인
- 스터디장과 승인된 참여자 간 접근 권한 확인

## 8. 프로젝트 정보

- 프로젝트명: StudyMate
- 개발 형태: 개인 프로젝트
- GitHub: https://github.com/kangsei/StudyMate
