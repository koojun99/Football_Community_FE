# MultiMatch Frontend

MultiMatch 백엔드 API와 통신하는 React + TypeScript 프론트엔드 애플리케이션입니다.

## 기술 스택

- **React** 18.x
- **TypeScript**
- **Vite** - 빌드 도구
- **React Router v6** - 라우팅
- **Zustand** - 상태 관리
- **TanStack Query (React Query)** - 서버 상태 관리 및 API 캐싱
- **Axios** - HTTP 클라이언트
- **React Hook Form** - 폼 관리

## 시작하기

### 사전 요구사항

- Node.js 18.x 이상
- npm 또는 yarn

### 설치

```bash
npm install
```

### 환경 변수 설정

#### 개발 환경

프로젝트 루트에 `.env` 파일을 생성하고 다음 내용을 추가하세요:

```env
VITE_API_BASE_URL=http://localhost:8080
```

`.env.example` 파일을 참고하세요.

#### 프로덕션 환경

프로덕션 빌드 시에는 `.env.production` 파일을 생성하고 실제 배포된 서버 URL을 설정하세요:

```env
VITE_API_BASE_URL=https://api.multimatch.com
```

`.env.production.example` 파일을 참고하세요.

**참고:**
- 환경 변수가 설정되지 않으면 기본값 `http://localhost:8080`이 사용됩니다.
- Vite는 빌드 시점에 환경 변수를 번들에 포함시킵니다.
- 프로덕션 빌드: `npm run build` 시 `.env.production` 파일이 자동으로 사용됩니다.

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` (또는 Vite가 지정한 포트)로 접속하세요.

### 빌드

```bash
npm run build
```

빌드된 파일은 `dist` 디렉토리에 생성됩니다.

### 프로덕션 미리보기

```bash
npm run preview
```

## 프로젝트 구조

```
src/
├── api/           # API 함수들 (auth, member, fixture, wiki, comment, favorite, follow 등)
├── components/    # 재사용 가능한 컴포넌트
├── pages/         # 페이지 컴포넌트
├── store/         # Zustand 상태 관리
├── types/         # TypeScript 타입 정의
├── utils/         # 유틸리티 함수
├── hooks/         # 커스텀 훅 (useSSE 등)
└── lib/           # 라이브러리 설정 (axios 등)
```

## 주요 기능

- ✅ 사용자 인증 (로그인, 회원가입, 비밀번호 변경)
- ✅ 프로필 관리
- ✅ 경기 정보 조회 (예정/과거/상세)
- ✅ 경기 Follow 기능
- ✅ 실시간 경기 이벤트 (SSE)
- ✅ 위키 조회 및 댓글
- ✅ 즐겨찾기 (팀, 리그)
- ✅ JWT 토큰 자동 관리

## API 통신

### 인증

- Access Token은 `Authorization: Bearer {token}` 헤더로 전송
- Refresh Token은 현재 백엔드에 refresh endpoint가 없으므로, Access Token 만료 시 로그아웃 처리
- 토큰은 localStorage에 저장

### 에러 처리

- 모든 API 응답은 `CommonResponse<T>` 형식
- `isSuccess === false`인 경우 에러 메시지 표시
- HTTP 상태 코드별 에러 처리 (401, 403, 404, 429, 500 등)

## 환경 변수

| 변수명 | 설명 | 기본값 |
|--------|------|--------|
| `VITE_API_BASE_URL` | 백엔드 API Base URL | `http://localhost:8080` |

## 개발 가이드

### 새 API 함수 추가

1. `src/types/api.ts`에 타입 정의 추가
2. `src/api/` 디렉토리에 해당 도메인 파일 생성 또는 수정
3. `src/api/index.ts`에서 export

### 새 페이지 추가

1. `src/pages/` 디렉토리에 컴포넌트 생성
2. `src/App.tsx`에 라우트 추가

### 상태 관리

- 전역 상태: Zustand (`src/store/`)
- 서버 상태: TanStack Query (각 컴포넌트에서 `useQuery`, `useMutation` 사용)

## 주의사항

1. **CORS**: 개발 환경에서는 백엔드에서 모든 Origin을 허용하도록 설정되어 있습니다.
2. **토큰 보안**: 현재 localStorage에 토큰을 저장하고 있습니다. 프로덕션에서는 httpOnly 쿠키 사용을 고려하세요.
3. **Refresh Token**: 백엔드에 refresh endpoint가 구현되면, `src/lib/axios.ts`의 인터셉터에서 토큰 갱신 로직을 추가해야 합니다.

## 라이선스

ISC