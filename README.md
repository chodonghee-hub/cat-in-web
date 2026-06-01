# 🐱 Cat in Web - 브라우저 고양이 확장 프로그램

[![Download](https://img.shields.io/github/v/release/chodonghee-hub/cat-in-web?label=다운로드&logo=googlechrome&logoColor=white&color=4285F4)](https://github.com/chodonghee-hub/cat-in-web/releases/latest/download/cat-extension.zip)

## Chrome 확장 프로그램 설치 방법

1. 다운로드 후 압축 해제시 `dist` 폴더 생성, 혹은 `npm run build`로 프로젝트를 빌드합니다.
2. Chrome 브라우저에서 `chrome://extensions/`로 이동합니다.
3. 오른쪽 상단의 **개발자 모드**를 활성화합니다.
4. **압축 해제된 확장 프로그램 로드** 버튼을 클릭합니다.
5. 빌드된 `dist/` 폴더를 선택합니다.
6. 설치 완료 후 아무 웹페이지나 방문하면 고양이가 나타납니다.
7. 브라우저 툴바의 확장 아이콘을 클릭하면 설정 팝업이 열립니다.

---

방문하는 모든 웹페이지에 귀여운 고양이가 살아 움직이는 Chrome 브라우저 확장 프로그램입니다.
자율 행동, 마우스 반응, 드래그 이동, 다양한 고양이 종류 선택 등 풍부한 인터랙션을 제공합니다.

<div align='center'>
  <img width="139" height="127" alt="image" src="https://github.com/user-attachments/assets/70004e58-9261-451d-9057-ca8b5bccda48" />
</div>

---

## 목차

- [주요 기능](#주요-기능)
- [고양이 행동 시스템](#고양이-행동-시스템)
- [인터랙션 모드](#인터랙션-모드)
- [기술 스택](#기술-스택)
- [확장 프로그램 개발 특이사항](#확장-프로그램-개발-특이사항)
  - [복수의 실행 컨텍스트](#1-복수의-실행-컨텍스트-execution-contexts)
  - [Manifest V3](#2-manifest-v3--확장-프로그램의-설계도)
  - [IIFE 번들](#3-iife-번들--content-script의-모듈-시스템-제약)
  - [Shadow DOM](#4-shadow-dom--css-격리)
  - [chrome.storage](#5-chromestorage--localstorage의-대안)
  - [chrome.runtime.getURL](#6-chromeruntimegeturl--에셋-경로-참조)
  - [Content Security Policy](#7-content-security-policy-csp-제약)
- [아키텍처](#아키텍처)
- [프로젝트 구조](#프로젝트-구조)
- [개발 환경 설정](#개발-환경-설정)
- [Chrome 확장 프로그램 설치 방법](#chrome-확장-프로그램-설치-방법)

---


## 주요 기능

### 자율 행동 AI

> 자율 행동 영상
<img width="894" height="272" alt="고양이 확장 프로그램 움직임" src="https://github.com/user-attachments/assets/dcca46f8-3157-4ac9-bfe3-033ecb3838dc" muted/>

고양이는 별도의 조작 없이 페이지 위를 스스로 돌아다닙니다. IDLE → WALK → IDLE → SLEEP으로 이어지는 상태 기계(State Machine) 구조로 각 상태가 자연스럽게 전환되며, 오래 가만히 있으면 잠들고 마우스를 움직이면 깨어납니다.

<div align='center'>
  <img width="250" height="390" alt="image" src="https://github.com/user-attachments/assets/a4d9029b-f2de-4996-a2e6-ef678c225de0" />
</div>

### 마우스 반응 (Follow / Flee 모드)
- **Follow(쫓아오기) 모드**: 마우스가 450px 이내로 다가오면 고양이가 쫓아옵니다. 커서에 20px 이내로 도달하면 `AT_CURSOR` 상태가 되어 행복한 표정으로 앉습니다.
- **Flee(도망) 모드**: 마우스가 100px 이내로 다가오면 고양이가 반대 방향으로 도망칩니다. 200px 이상 멀어지면 멈추고 다시 자율 행동을 재개합니다.

> Follow mode 영상
<div align='center'>
  <img width="992" height="302" alt="고양이 확장 프로그램 Follow" src="https://github.com/user-attachments/assets/8de9429e-b987-42f9-96b6-9695770c1b9b" />
</div>

### 드래그 이동
고양이를 마우스로 직접 클릭한 채 끌면 원하는 위치로 이동시킬 수 있습니다. 드래그 중에는 "들어올려진" 전용 이미지가 표시되며, 놓는 순간 제자리에서 IDLE 상태로 전환됩니다.

<div align='center'>
  <img width="128" height="128" alt="calico_pickup" src="https://github.com/user-attachments/assets/d269499b-771e-4d8c-9614-53aead54cfcd" />
</div>

### 클릭 반응
고양이를 클릭하면 클릭 위치의 반대 방향으로 RUN 상태가 되어 도망가며 하트(❤️)를 표시합니다. 800ms 후 하트가 사라지고 1.5초 후 WALK로 전환되어 다시 자율 행동합니다.

<div align='center'>
  <img width="120" height="185" alt="image" src="https://github.com/user-attachments/assets/6a6de19b-1c2d-4aeb-a325-97d7d9faee08" />
</div>

### 고양이 종류 선택
팝업 UI에서 세 가지 고양이 중 하나를 선택할 수 있습니다.

| 종류 | 설명 |
|------|------|
| CALICO (삼색) | 기본 삼색 고양이 |
| BLACK (검정) | 스프라이트 비율이 다른 흑고양이 (1.2배 스케일, 세로 비율 강조) |

### 이동 속도 조절
팝업 슬라이더로 0.5배~2.0배(0.1 단위)로 이동 속도를 조절합니다. 이 배율은 모든 행동 상태의 속도에 일괄 적용됩니다.

### 활성화/비활성화
팝업에서 체크박스 하나로 확장 프로그램 전체를 켜고 끌 수 있습니다. 비활성화 시 고양이가 페이지에서 사라집니다.

---

## 고양이 행동 시스템

### 상태 기계 (State Machine)

고양이의 행동은 6개의 상태로 구성된 유한 상태 기계로 제어됩니다.

| 상태 | 설명 | 기본 속도 | 애니메이션 FPS |
|------|------|-----------|---------------|
| `IDLE` | 가만히 서서 대기 | 0 px/s | 정지 (1프레임) |
| `WALK` | 랜덤 목표 지점으로 이동 | 60 px/s | 8 FPS |
| `SLEEP` | 15초 대기 후 잠들기, Zzz 표시 | 0 px/s | 정지 (1프레임) |
| `CHASE` | 마우스 추적/회피 | 160~240 px/s | 12 FPS |
| `RUN` | 클릭 시 도망가기 | 240 px/s | 12 FPS |
| `AT_CURSOR` | 커서에 도달, 앉아있기 | 0 px/s | 정지 (전용 이미지) |

### 상태 전환 다이어그램

```
         마우스 움직임
              │
         ┌────▼────┐   3 ~ 8초 후    ┌──────────┐
         │  IDLE   │────────────────►│   WALK   │
         │         │◄────────────────│          │
         └────┬────┘   목적지 도달    └──────────┘
              │
           15초 후
              │
         ┌────▼────┐
         │  SLEEP  │
         └─────────┘
              │
           마우스 이동 → IDLE 복귀

[마우스 근접] → CHASE → (Follow: AT_CURSOR / Flee: 거리 확보 후 IDLE)
[클릭]        → RUN   → 1.5초 후 WALK
```

### IDLE 타이머 로직

IDLE 상태 진입 시 두 개의 타이머가 동시에 시작됩니다.

- **WALK 타이머**: 3,000ms ~ 8,000ms 사이의 랜덤 시간 후 새로운 랜덤 목표 위치로 이동 시작
- **SLEEP 타이머**: 15,000ms 후 SLEEP 상태 전환 (WALK 타이머보다 항상 늦게 발동)
- WALK나 CHASE 같은 다른 상태로 전환되면 두 타이머 모두 즉시 취소됩니다.

---

## 인터랙션 모드

### Follow 모드 (쫓아오기)

```
마우스 거리 < 450px → CHASE 시작 (추격 속도: 240 px/s × 배율)
마우스 거리 < 20px  → AT_CURSOR (도달, 앉아있기)
마우스 거리 > 60px  → AT_CURSOR 해제, 다시 CHASE
마우스 거리 ≥ 450px → IDLE 복귀
```

고양이는 매 프레임 커서 방향으로 정규화된 벡터로 이동하며, 커서에 20px 이내로 도달하면 행복한 이미지(`arrived`)로 전환됩니다.

### Flee 모드 (도망)

```
마우스 거리 < 100px  → CHASE (도망) 시작 (도망 속도: 120 px/s × 배율)
마우스 거리 > 200px  → IDLE 복귀
```

단순한 반대 방향 도주가 아니라 **속도 벡터 보간(Lerp)**을 사용해 방향 변화를 부드럽게 처리합니다.

```typescript
// 방향 벡터를 이전 프레임 벡터와 0.18 비율로 보간 → 자연스러운 커브 이동
const smoothVx = prevVel.vx + (rawVx - prevVel.vx) * FLEE_DIR_LERP; // 0.18
```

**벽 충돌 처리**: 화면 끝에 막혔을 때 X/Y 축 각각 독립적으로 처리해 벽을 타고 미끄러지듯 이동합니다.

```typescript
if (blockedX && !blockedY) {
  fleeVelRef.current.vx = 0;  // X축만 막힘 → Y 방향 유지
  effectiveTarget = clampPos(position.x, rawTargetY);
}
```

---

## 기술 스택

### React 19 + TypeScript

컨텐츠 스크립트에 React를 사용해 선언적 UI로 고양이 컴포넌트를 구성합니다. Custom Hook 패턴으로 행동 로직(`useCatBehavior`), 스프라이트 애니메이션(`useSpriteAnimation`), 드래그(`useDrag`), 스토리지(`useChromeStorage`)를 각각 분리합니다.

### Vite (이중 빌드 구성)

Chrome 확장 프로그램은 팝업과 콘텐츠 스크립트가 실행 환경이 달라 **두 개의 Vite 설정**으로 각각 별도 번들을 생성합니다.

| 빌드 | 설정 파일 | 출력 형식 | 이유 |
|------|-----------|-----------|------|
| 팝업 | `vite.config.ts` | ESM | 일반 웹 환경 |
| 콘텐츠 스크립트 | `vite.content.config.ts` | **IIFE** | Chrome 확장의 콘텐츠 스크립트는 모듈 시스템을 지원하지 않으므로 단일 즉시 실행 함수로 번들링 필요 |

### Chrome Extension Manifest V3

최신 Chrome 확장 표준인 Manifest V3를 사용합니다.

```json
{
  "manifest_version": 3,
  "permissions": ["storage"],
  "content_scripts": [{ "matches": ["<all_urls>"], "js": ["content.js"] }],
  "action": { "default_popup": "popup.html" }
}
```

- `<all_urls>` 매칭으로 모든 웹페이지에 콘텐츠 스크립트를 자동 주입합니다.
- `storage` 권한만 사용해 최소 권한 원칙을 따릅니다.

### chrome.storage.sync

사용자 설정(고양이 종류, 속도, 모드, 활성화 여부)을 `chrome.storage.sync`에 저장합니다.

- **sync**: 같은 Google 계정으로 로그인된 기기 간 설정이 자동 동기화됩니다.
- **실시간 반영**: `chrome.storage.onChanged` 리스너로 탭 간 설정 변경을 즉시 감지합니다.

```typescript
// 스토리지 변경 이벤트를 감지해 모든 탭에 즉시 반영
chrome.storage.onChanged.addListener((changes) => {
  const updated = Object.fromEntries(
    Object.entries(changes).map(([k, v]) => [k, v.newValue])
  );
  setSettings((prev) => ({ ...prev, ...updated }));
});
```


### requestAnimationFrame 기반 이동 루프

고양이 이동은 `setInterval`이 아닌 `requestAnimationFrame`으로 구현해 브라우저 렌더링 주기에 맞춰 부드러운 애니메이션을 제공합니다.

```typescript
// Delta time(dt) 방식으로 프레임 속도에 무관한 일정한 이동 속도 보장
const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.1); // 최대 0.1초 cap
const step = Math.min(speed * dt, dist);
```

`dt`에 0.1초 상한을 두어 탭 전환 등으로 프레임이 오래 쉬었다 재개될 때 고양이가 순간이동하는 현상을 방지합니다.


### CSS 스프라이트 시트 애니메이션

고양이 애니메이션은 스프라이트 시트(4열 × 2행 그리드)를 사용합니다. `background-position`을 프레임 번호에 따라 계산해 JavaScript로 직접 제어합니다.

<div align='center'>
  <img width="580" height="280" alt="calico_sprite" src="https://github.com/user-attachments/assets/163f8028-a17b-441f-8a30-fcda09d13c94" />
</div>

```typescript
// 현재 프레임의 열/행을 퍼센트 위치로 변환
const col = frame % cols;
const row = Math.floor(frame / cols);
const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;
```

| 행동 | FPS | 스프라이트 |
|------|-----|-----------|
| IDLE, SLEEP, AT_CURSOR | 0 (1프레임 고정) | `*_sprite.png` |
| WALK | 8 FPS | `*_sprite.png` |
| CHASE (flee 모드) | 12 FPS | `*_sprite.png` |
| CHASE (follow 모드), RUN | 12 FPS, 7프레임 | `*_run_sprite.png` |

드래그 중에는 `*_pickup.png`, AT_CURSOR 상태에는 `*_arrived.png` 단일 이미지로 전환됩니다.

### 목적지 오버슈트 (자연스러운 관성)

목적지에 도달할 때 2px 이내로 가까워지면 진행 방향으로 3px 더 이동한 후 IDLE로 전환합니다. 이로써 딱 멈추는 느낌 대신 미세한 관성감을 표현합니다.

```typescript
const overshootPos = clampPos(
  position.x + (dx / dist) * (dist + 3),
  position.y + (dy / dist) * (dist + 3),
);
return { ...prev, action: 'IDLE', position: overshootPos };
```

---

## 확장 프로그램 개발 특이사항

일반적인 웹사이트를 만드는 React 프로젝트와 달리, 확장 프로그램은 Chrome이 정의한 실행 환경과 API를 따라야 합니다. 아래는 이 프로젝트에서 일반 React 앱과 다르게 접근한 핵심 요소들입니다.

### 1. 복수의 실행 컨텍스트 (Execution Contexts)

일반 React 앱은 단 하나의 HTML 페이지에서 동작하지만, Chrome 확장 프로그램은 **서로 격리된 세 가지 컨텍스트**가 동시에 존재합니다.

| 컨텍스트 | 파일 | 역할 | JS 환경 |
|---------|------|------|---------|
| **Popup** | `popup.html` + `popup.js` | 툴바 아이콘 클릭 시 열리는 UI | 독립 탭과 동일 |
| **Content Script** | `content.js` | 모든 웹페이지에 주입되어 실행 | 격리된 JS 월드 (DOM 접근 가능, chrome API 일부만 가능) |
| **Background (Service Worker)** | `background.js` | 브라우저 이벤트 수신, 탭 관리 | 완전한 chrome API 접근, DOM 없음 |

세 컨텍스트는 **메모리를 공유하지 않습니다.** Popup에서 고양이 종류를 변경해도 Content Script 쪽의 React state나 JS 변수에는 아무 영향이 없습니다. 같은 이유로, 팝업 창을 닫으면 팝업의 JS 실행 환경 자체가 소멸하기 때문에 팝업 내 변수도 모두 사라집니다.

따라서 컨텍스트 간에 데이터를 주고받으려면 **외부 저장소나 메시지 패싱**을 거쳐야 합니다.

- **`chrome.storage`**: 설정값처럼 영속적으로 보관하면서 여러 컨텍스트에서 공유해야 하는 데이터에 사용합니다. 이 프로젝트에서 Popup이 고양이 종류나 속도를 변경하면 `chrome.storage.sync`에 저장하고, Content Script는 `chrome.storage.onChanged` 리스너로 변경을 즉시 감지해 화면에 반영합니다.
- **`chrome.runtime.sendMessage`**: 저장 없이 일회성으로 명령을 전달하거나 즉각적인 응답이 필요한 경우에 사용합니다.

### 2. Manifest V3 — 확장 프로그램의 설계도

일반 React 프로젝트에 `package.json`이 있다면, 확장 프로그램에는 `manifest.json`이 있습니다. Chrome은 이 파일을 읽어 확장 프로그램의 구성을 파악합니다.

```json
{
  "manifest_version": 3,
  "name": "Cat in Web",
  "permissions": ["storage"],
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content.js"],
    "run_at": "document_idle"
  }],
  "action": {
    "default_popup": "popup.html"
  },
  "background": {
    "service_worker": "background.js"
  }
}
```

- **`permissions`**: 사용할 Chrome API를 명시적으로 선언해야 합니다. 선언 없이 API를 호출하면 에러가 납니다.
- **`content_scripts.matches`**: 스크립트를 주입할 URL 패턴을 지정합니다. `<all_urls>`는 모든 페이지에 주입합니다.
- **`run_at`**: 주입 타이밍. `document_idle`은 페이지 파싱 완료 후 주입합니다.
- **`action`**: 툴바 아이콘에 연결할 팝업 HTML을 지정합니다.

### 3. IIFE 번들 — Content Script의 모듈 시스템 제약

일반 React 앱은 ES Module(`import/export`)을 자유롭게 씁니다. 하지만 Content Script는 **모듈 시스템을 지원하지 않습니다.** `<script type="module">`로 로드되지 않기 때문입니다.

따라서 Content Script의 빌드 포맷을 **IIFE(즉시 실행 함수)**로 설정해야 합니다.

```typescript
// vite.content.config.ts
export default defineConfig({
  build: {
    lib: {
      entry: 'src/content/index.tsx',
      formats: ['iife'],   // ← ESM이 아닌 IIFE
      name: 'CatExtension',
    },
    rollupOptions: {
      output: { entryFileNames: 'content.js' }
    }
  }
});
```

IIFE로 빌드하면 모든 의존성(React, ReactDOM 포함)이 **단일 파일에 인라인**됩니다. 파일 크기는 커지지만, `import`문 없이 어떤 페이지에서도 독립 실행이 가능합니다.

### 4. Shadow DOM — CSS 격리

Content Script가 웹페이지에 React 컴포넌트를 마운트하면, 호스트 페이지의 CSS가 고양이 컴포넌트에 침투하거나 반대로 고양이 CSS가 페이지를 망가뜨릴 수 있습니다.

이를 방지하기 위해 **Shadow DOM**을 사용합니다.

```typescript
// src/content/index.tsx
const host = document.createElement('div');
document.body.appendChild(host);

// Shadow DOM 생성 — 내부 CSS가 외부와 완전히 격리됨
const shadowRoot = host.attachShadow({ mode: 'open' });

// Shadow Root 안에 React를 마운트
const root = createRoot(shadowRoot);
root.render(<Cat />);
```

일반 React 앱에서는 `document.getElementById('root')`에 마운트하면 끝이지만, 확장 프로그램의 Content Script는 Shadow DOM을 직접 생성하고 거기에 마운트해야 합니다. CSS 파일도 `<link>` 태그가 아닌 JS로 Shadow Root에 삽입해야 적용됩니다.

### 5. chrome.storage — localStorage의 대안

일반 React 앱에서는 `localStorage`나 `sessionStorage`로 데이터를 저장합니다. 확장 프로그램에서는 `chrome.storage`를 사용합니다.

| | `localStorage` | `chrome.storage.sync` | `chrome.storage.local` |
|--|---|---|---|
| **접근 범위** | 해당 도메인만 | 확장 프로그램의 모든 컨텍스트 | 확장 프로그램의 모든 컨텍스트 |
| **기기 간 동기화** | 불가 | Google 계정으로 자동 동기화 | 불가 |
| **API 방식** | 동기(sync) | 비동기(async) | 비동기(async) |
| **용량 한도** | 5MB | 100KB | 10MB |

```typescript
// 읽기
const result = await chrome.storage.sync.get(['catType', 'speed']);

// 쓰기
await chrome.storage.sync.set({ catType: 'BLACK', speed: 1.2 });

// 변경 감지 (탭 간 실시간 동기화의 핵심)
chrome.storage.onChanged.addListener((changes) => {
  // Popup에서 설정을 바꾸면 Content Script에서 이 리스너가 즉시 발동
});
```

`onChanged` 리스너가 있기 때문에 팝업에서 설정을 바꾸면 **현재 열린 모든 탭의 고양이가 즉시 반응**합니다. 이 동작을 `localStorage`로 구현하려면 별도의 메시지 패싱 로직이 필요합니다.

### 6. chrome.runtime.getURL — 에셋 경로 참조

일반 React 앱에서는 `import catImg from './cat.png'`로 이미지를 import하거나 `/assets/cat.png`처럼 절대 경로를 씁니다.

Content Script에서는 **확장 프로그램 내부 파일**을 참조할 때 `chrome.runtime.getURL()`을 사용해야 합니다. Content Script는 호스트 페이지 도메인에서 실행되므로 상대 경로가 호스트 페이지 기준으로 해석되기 때문입니다.

```typescript
// ❌ 호스트 페이지의 /assets/cat.png를 찾으려 해서 실패
const imgSrc = '/assets/cats/calico_sprite.png';

// ✓ 확장 프로그램 패키지 내의 파일을 정확히 가리킴
const imgSrc = chrome.runtime.getURL('assets/cats/calico_sprite.png');
// → chrome-extension://[extension-id]/assets/cats/calico_sprite.png
```

Vite로 빌드할 때 이미지를 `public/` 폴더에 두면 `dist/`에 그대로 복사되므로, `chrome.runtime.getURL`로 안정적으로 참조할 수 있습니다.

### 7. Content Security Policy (CSP) 제약

Manifest V3는 보안을 위해 엄격한 CSP를 적용합니다.

- **`eval()` 사용 불가**: `new Function()`, `eval()` 등 런타임 코드 실행이 차단됩니다. 일부 React 라이브러리가 내부적으로 `eval`을 사용하면 확장 프로그램에서 동작하지 않을 수 있습니다.
- **외부 스크립트 로드 불가**: CDN에서 `<script>` 태그로 라이브러리를 로드할 수 없습니다. 모든 의존성을 빌드 시점에 번들에 포함해야 합니다.
- **인라인 이벤트 핸들러 불가**: `onclick="..."` 같은 인라인 핸들러가 차단됩니다 (React는 이를 사용하지 않으므로 문제없습니다).

---

## 아키텍처

```
┌─────────────────────────────────────────────────────┐
│                  Chrome Extension                   │
│                                                     │
│  ┌─────────────────┐      ┌────────────────────┐    │
│  │  Content Script │      │       Popup        │    │
│  │  (모든 웹페이지) │      │  (확장 아이콘 클릭)  │    │
│  │                 │      │                    │    │
│  │  ┌────────────┐ │      │  ┌──────────────┐  │    │
│  │  │  Cat.tsx   │ │      │  │  Popup.tsx   │  │    │
│  │  │  (React)   │ │      │  │  (React)     │  │    │
│  │  └─────┬──────┘ │      │  └──────┬───────┘  │    │
│  │        │        │      │         │          │    │
│  │  useCatBehavior │      │  useChromeStorage  │    │
│  │  useSpriteAnim  │      │  (설정 읽기/쓰기)   │    │
│  │  useDrag        │      │                    │    │
│  └────────┼────────┘      └────────┼───────────┘    │
│           │                        │                │
│           └───────────┬────────────┘                │
│                       │                             │
│              chrome.storage.sync                    │
│           (설정 영속화 & 탭 간 동기화)                │
└─────────────────────────────────────────────────────┘
```

---

## 프로젝트 구조

```
cat-extension/
├── public/
│   ├── manifest.json           # 확장 프로그램 설정 (Manifest V3)
│   └── assets/
│       ├── cats/               # 고양이 스프라이트 이미지
│       │   ├── calico_sprite.png      # 삼색 기본 스프라이트 (4×2)
│       │   ├── calico_run_sprite.png  # 삼색 달리기 스프라이트 (4×2, 7프레임)
│       │   ├── calico_arrived.png     # 커서 도달 이미지
│       │   ├── calico_pickup.png      # 드래그 중 이미지
│       │   ├── black_sprite.png       # 흑고양이 스프라이트
│       │   └── ...
│       └── icons/              # 확장 아이콘 (16, 48, 128px)
├── src/
│   ├── content/                # 콘텐츠 스크립트 (웹페이지에 주입)
│   │   ├── index.tsx           # Shadow DOM 생성 및 React 루트 마운트
│   │   ├── Cat.tsx             # 고양이 React 컴포넌트
│   │   ├── cat.css             # 고양이 스타일 (position, z-index 등)
│   │   ├── useCatBehavior.ts   # 상태 기계, RAF 이동 루프, 마우스 이벤트
│   │   ├── useSpriteAnimation.ts  # 스프라이트 프레임 계산
│   │   └── useDrag.ts          # 드래그 인터랙션
│   ├── popup/                  # 팝업 UI
│   │   ├── index.tsx           # 팝업 React 루트
│   │   ├── Popup.tsx           # 설정 UI (종류 선택, 속도, 모드, 토글)
│   │   └── popup.css           # 팝업 스타일
│   ├── hooks/
│   │   └── useChromeStorage.ts # chrome.storage.sync 래퍼 훅
│   └── types/
│       └── index.ts            # 타입 정의 및 상수 (속도, 거리 임계값 등)
├── vite.config.ts              # 팝업 빌드 (ESM)
├── vite.content.config.ts      # 콘텐츠 스크립트 빌드 (IIFE)
├── index.html                  # 팝업 HTML 템플릿
└── package.json
```

---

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

- `dist/popup.js` — 팝업 번들 (ESM)
- `dist/content.js` — 콘텐츠 스크립트 번들 (IIFE)
- `dist/assets/` — 스프라이트 이미지, 아이콘

### 개발 모드

```bash
npm run dev
```
