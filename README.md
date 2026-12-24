# 효무엘 | Portfolio

학생 개발자 효무엘의 개인 포트폴리오 사이트입니다. 정적 HTML/CSS/JavaScript로 구성되어 GitHub Pages에서 바로 서빙됩니다.

## 디자인 컨셉 — Editorial × Developer

- **웜 페이퍼 & 잉크**: `#F2EDE3` 종이 배경, `#13120F` 잉크 텍스트, `#FF5A1F` 오렌지 포인트 컬러
- **타이포그래피 중심**: Pretendard Variable(본문) · Instrument Serif(강조 문장) · JetBrains Mono(라벨/터미널)
- **에디토리얼 레이아웃**: 큰 제목, 번호가 붙은 섹션, 여백과 구분선 중심의 구성
- **디테일**: 스크롤 진행 바, 마키 티커, 회전하는 오빗 배지, KST 실시간 시계, 그레인 텍스처
- **프로젝트 커버**: CSS/아이콘으로 직접 그린 아트워크 (브라우저 목업, 디스코드 채팅, 로또 볼)
- **다크 연락처 섹션**: 오렌지 글로우가 있는 잉크 배경 위 Formspree 폼

## 파일 구조

```
├── index.html    # 시맨틱 마크업, SEO 메타/JSON-LD
├── pages/
│   ├── study.html    # 학습 허브 (언어 선택 + 8주 로드맵)
│   ├── lesson.html   # 주차별 학습 문서 (track·week 쿼리로 내용 표시)
│   ├── template.html # 새 페이지용 템플릿 (헤더·본문·목차·푸터·라이브 코드)
│   └── project.html  # 프로젝트 상세 페이지용 변형 템플릿
├── styles.css    # 디자인 토큰과 반응형 스타일
├── script.js     # 내비게이션, 스크롤/리빌 애니메이션, 시계, 폼 검증
├── image.png     # 프로필 이미지
├── favicon.ico
├── CNAME         # github.hyomuel.com
├── robots.txt
└── sitemap.xml
```

## 주요 기능

- 모바일 슬라이드 네비게이션 드로어 (ESC/링크 클릭 시 닫힘)
- IntersectionObserver 기반 리빌 애니메이션과 통계 카운트업
- 스크롤 위치에 따른 헤더 축소, 스크롤 진행 바, 활성 섹션 내비게이션 표시
- 서울 시간(KST) 실시간 시계
- 연락처 폼: 실시간 검증, 오류 메시지, Formspree 전송, 성공/실패 알림 및 메일 폴백
- `prefers-reduced-motion` 및 `noscript` 대응

## 로컬 실행

```bash
python -m http.server 8000
# 또는
npx serve .
```

## 페이지 템플릿

새 페이지를 만들 때는 `pages/template.html`을 같은 `pages/` 폴더에 복사해서 사용합니다.

- `<title>`, `description`, `canonical`을 새 페이지에 맞게 수정
- `.page-hero`의 eyebrow, 제목, 설명, 메타 정보 교체
- `<article class="prose">` 안에 본문 작성 (목차가 필요 없으면 `<aside class="page-aside">` 삭제)
- 템플릿은 `pages/` 폴더 기준으로 `../styles.css`, `../script.js` 같은 상대 경로가 적용되어 있음
- `인용문과 코드` 아래의 `#liveEditor`는 HTML/CSS/JS를 입력하면 바로 미리보기를 갱신하는 라이브 코드 에디터 예제입니다. `기본 카드`·`카운터`·`애니메이션` 예제를 불러올 수 있고, 현재 탭 코드 복사, 미리보기 새 창 열기, 초기화를 지원합니다. 공부용으로 남겨두거나, 필요 없으면 에디터와 목차 항목을 삭제하면 됩니다.
- 목차는 스크롤 위치에 따라 현재 섹션을 자동으로 강조합니다.
- 프로젝트 상세 페이지는 `pages/project.html`을 복사해 사용합니다. 미리보기 갤러리, 사용 기술, 핵심 기능, 회고, 링크 섹션이 포함되어 있습니다.

## 학습 허브

`pages/study.html`은 공부할 언어를 고르면 해당 언어의 8주 로드맵을 보여주는 페이지입니다.

- 메인 페이지(`index.html`)의 상단 내비게이션 `04 학습`, 학습 허브 CTA 섹션, 푸터 링크로 이동할 수 있고, 학습 허브에서는 상단 내비게이션·브랜드·푸터의 `메인 페이지` 링크로 돌아옵니다
- 웹 기초(HTML·CSS·JavaScript), Python, Java, C 4개 트랙 제공
- 언어 카드를 선택하면 로드맵 제목·설명·태그·주차별 목표와 결과물이 갱신됨
- 선택한 언어는 `localStorage`(`hyomuel-study-language`)에 저장되어 다음 방문 시에도 유지됨
- 주차 카드를 클릭하면 `lesson.html?track=web&week=1` 형태의 해당 학습 문서로 이동하며, 이전/다음 주차 링크로 이어서 볼 수 있음
- 웹 기초 트랙 문서에는 주차별 코드 과제가 표시되며, `과제`(시작 코드) · `힌트` · `정답 예시` 버튼으로 라이브 에디터의 코드를 바꿔 볼 수 있음 (과제 데이터는 `script.js`의 `webTasks`에서 수정)
- 로드맵 데이터는 `script.js`의 `studyTracks` 객체에서 수정할 수 있음

## 커스터마이징

`styles.css` 상단 `:root`의 디자인 토큰을 수정하면 전체 테마가 바뀝니다.

```css
:root {
    --paper: #F2EDE3;
    --ink: #13120F;
    --accent: #FF5A1F;
}
```

## 배포

GitHub Pages (`hyomuel.github.io` 저장소의 기본 브랜치 루트)에 자동 배포되며, 커스텀 도메인은 `CNAME`의 `github.hyomuel.com`입니다.

## 연락처

- Email: help@hyomuel.com
- GitHub: [@hyomuel](https://github.com/hyomuel)
- LinkedIn: [hyomuel](https://linkedin.com/in/hyomuel)