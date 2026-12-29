# 인쇄·현수막 DPI·재단선(도련)·mm↔px 변환 계산기

- 라이브: https://windowwaterweb-oss.github.io/print-dpi-calc/
- 같은 페이지 별칭: https://windowwaterweb-oss.github.io/print-dpi-calc/print-dpi-bleed-calculator.html
- 임베드: `?embed=1` (상단 소개·하단 안내를 숨긴 컴팩트 화면)

순수 클라이언트 HTML/CSS/JS 한 장. 서버 비용 0원, 입력값은 서버로 전송되지 않습니다.

## 기능
- 프리셋 8종: 명함 90×50 · 전단지 A4 · 포스터 A3 · 포스터 A2 · X배너 600×1800 · 대형 현수막 5000×900 · 단행본 A5 · 정사각 스티커 50×50
- 직접 입력: 가로·세로(mm), 도련(mm), 안전 여백(mm), DPI (DPI 빠른 칩 72/100/150/200/300)
- 실시간 SVG 미리보기: 도련 경계(파랑)·재단선(빨강 점선)·안전선(초록 점선) + 치수 라벨
- 결과: 완성 px, 작업 캔버스 px(도련 포함), 안전 영역 px, 파일 비율, CMYK 안내
- 경고: 낮은 DPI, 대형 출력(1:10 축소 안내), 30,000px 초과, 도련 0mm, 안전 여백 0mm/초과
- 「인쇄소 주문 메모 복사」 원클릭 + 토스트, 미리보기 펼침
- mm ↔ px 양방향 변환기 (현재 DPI 기준)
- Pro 번들 CTA → https://www.latpeed.com/products/7wO59 (UTM 포함)
- SEO: FAQPage + SoftwareApplication JSON-LD, Open Graph/Twitter 카드, canonical

## 파일
- `index.html` — 계산기 본문
- `print-dpi-bleed-calculator.html` — 같은 내용의 파일명 주소용 사본
- `og.png` — 1200×630 OG 이미지
