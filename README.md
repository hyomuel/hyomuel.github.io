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