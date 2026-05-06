# 🐱 Cat in Web - 브라우저 고양이 확장 프로그램

방문하는 모든 웹페이지에 귀여운 고양이가 돌아다니는 Chrome 브라우저 확장 프로그램입니다.

## 주요 기능

- **자율 행동**: 고양이가 페이지 위를 자유롭게 돌아다니며 대기, 걷기, 자기, 쫓아오기 등 다양한 행동을 합니다.
- **마우스 반응**: 마우스가 150px 이내로 가까워지면 고양이가 쫓아옵니다. 클릭하면 도망가며 하트를 표시합니다.
- **드래그 이동**: 고양이를 마우스로 직접 끌어서 원하는 위치로 옮길 수 있습니다.
- **고양이 종류 선택**: 삼색, 검은색, 회색 고양이 중 선택할 수 있습니다.
- **이동 속도 조절**: 0.5배~2.0배 속도로 조절 가능합니다.
- **활성화/비활성화**: 팝업에서 간단히 켜고 끌 수 있습니다.

## 고양이 행동 상태

| 상태 | 설명 | 속도 |
|------|------|------|
| IDLE | 가만히 서서 숨쉬는 애니메이션 | 정지 |
| WALK | 페이지 내 랜덤 위치로 이동 | 80px/s |
| SLEEP | 15초 이상 대기 후 잠들기 | 정지 |
| CHASE | 마우스가 가까워지면 쫓아오기 | 160px/s |
| RUN | 클릭 시 도망가기 | 240px/s |

## 기술 스택

- **React 19** + **TypeScript**
- **Vite** (빌드 도구)
- **Chrome Extension Manifest V3**
- `chrome.storage.sync` (설정 동기화)
- CSS 키프레임 애니메이션

## 프로젝트 구조

```
cat-extension/
├── public/
│   └── assets/
│       ├── cats/           # 고양이 이미지 (삼색, 검은색, 회색)
│       ├── favicon.svg
│       └── manifest.json   # 확장 프로그램 설정
├── src/
│   ├── content/
│   │   ├── Cat.tsx         # 고양이 UI 컴포넌트
│   │   ├── index.tsx       # 콘텐츠 스크립트 진입점
│   │   ├── useCatBehavior.ts  # 고양이 행동 로직
│   │   ├── useDrag.ts      # 드래그 인터랙션
│   │   └── cat.css         # 고양이 애니메이션
│   ├── hooks/
│   │   └── useChromeStorage.ts  # Chrome 스토리지 훅
│   ├── popup/
│   │   ├── Popup.tsx       # 설정 팝업 컴포넌트
│   │   ├── index.tsx       # 팝업 진입점
│   │   └── popup.css       # 팝업 스타일
│   └── types/
│       └── index.ts        # TypeScript 타입 정의
├── vite.config.ts          # 팝업 빌드 설정
├── vite.content.config.ts  # 콘텐츠 스크립트 빌드 설정
├── index.html
└── popup.html
```

## 개발 환경 설정

### 패키지 설치

```bash
npm install
```

### 빌드

```bash
npm run build
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

### 개발 모드

```bash
npm run dev
```

## Chrome 확장 프로그램 설치 방법

1. `npm run build`로 프로젝트를 빌드합니다.
2. Chrome 브라우저에서 `chrome://extensions/` 로 이동합니다.
3. 오른쪽 상단의 **개발자 모드**를 활성화합니다.
4. **압축 해제된 확장 프로그램 로드** 버튼을 클릭합니다.
5. 빌드된 `dist/` 폴더를 선택합니다.
6. 설치 완료 후 아무 웹페이지나 방문하면 고양이가 나타납니다.

## 빌드 구조

이 프로젝트는 Vite를 이용해 두 가지 번들을 각각 빌드합니다.

- **팝업** (`vite.config.ts`): ESM 형식, `popup.js` 생성
- **콘텐츠 스크립트** (`vite.content.config.ts`): IIFE 형식, `content.js` 생성 (Chrome 확장 호환)
