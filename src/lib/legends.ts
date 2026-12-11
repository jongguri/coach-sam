/**
 * 첫 화면 아래로 흐르는 창업가 띠(LegendsMarquee)에 들어갈 인물.
 * 저작권이 끝난(공유 저작물) 사진만 써요. 사진 출처·라이선스와 성과 숫자의 출처는
 * project-files marketing/legends/list.md, achievements-2026-12-11.md 에 적어 뒀어요(2026-12-11 확인).
 * 지금도 같은 이름의 회사가 있는 인물(포드, J.P. 모건 등)은 제휴처럼 보일 수 있어 빼요.
 *
 * feat: 비즈니스 성과 한 줄. stat: 그때 숫자와 오늘 가치.
 * 오늘 가치 = 그해 숫자 × (2025년 소비자물가 ÷ 그해 소비자물가). 미니애폴리스 연준 CPI(1800~, 1967=100), 2025년 = 967.5.
 * 1913년 이전 물가는 추정치라서 화면에 "추정"이라고 밝혀요.
 * 목록이 비어 있으면 띠는 보이지 않아요.
 */
type L = { ko: string; en: string };
export type Legend = { name: L; feat: L; stat: L; photo: string };

export const LEGENDS: Legend[] = [
  {
    name: { ko: "존 D. 록펠러", en: "John D. Rockefeller" },
    feat: { ko: "스탠더드 오일로 미국 정유 시장 약 90% 장악", en: "Built Standard Oil to ~90% of US refining" },
    // 1913년 재산 9억 달러(위키백과), CPI 29.7 → 293억 달러
    stat: { ko: "재산 9억 달러(1913) · 오늘 약 290억 달러", en: "$900M fortune (1913) · ≈ $29B today" },
    photo: "/legends/rockefeller.jpg",
  },
  {
    name: { ko: "앤드루 카네기", en: "Andrew Carnegie" },
    feat: { ko: "카네기 스틸을 키워 1901년 4.8억 달러에 매각", en: "Built Carnegie Steel, sold it for $480M in 1901" },
    // 본인 몫 2억 2,560만 달러(브리태니커), CPI 25 → 87억 달러
    stat: { ko: "본인 몫 2.26억 달러 · 오늘 약 87억 달러", en: "His share $225.6M · ≈ $8.7B today" },
    photo: "/legends/carnegie.jpg",
  },
  {
    name: { ko: "코넬리어스 밴더빌트", en: "Cornelius Vanderbilt" },
    feat: { ko: "증기선 사업으로 시작해 뉴욕 센트럴 철도를 일굼", en: "From steamboats to the New York Central Railroad" },
    // 1877년 유산 약 1억 달러, CPI 32 → 30억 달러
    stat: { ko: "유산 약 1억 달러(1877) · 오늘 약 30억 달러", en: "~$100M estate (1877) · ≈ $3.0B today" },
    photo: "/legends/vanderbilt.jpg",
  },
  {
    name: { ko: "토머스 에디슨", en: "Thomas Edison" },
    feat: { ko: "발명을 사업으로 바꾼 연구소형 창업가", en: "Turned invention into a repeatable business" },
    // 미국 특허 1,093개(럿거스 대학 에디슨 페이퍼스)
    stat: { ko: "미국 특허 1,093개", en: "1,093 US patents" },
    photo: "/legends/edison.jpg",
  },
  {
    name: { ko: "헤티 그린", en: "Hetty Green" },
    feat: { ko: "싸게 사서 오래 버틴 월가의 가치투자자", en: "Wall Street's buy-low, hold-long investor" },
    // 1916년 유산 1억~2억 달러(위키백과), CPI 32.7 → 30억~59억 달러
    stat: { ko: "유산 1억~2억 달러(1916) · 오늘 약 30억~59억 달러", en: "$100–200M estate (1916) · ≈ $3.0–5.9B today" },
    photo: "/legends/green.jpg",
  },
  {
    name: { ko: "스티븐 지라드", en: "Stephen Girard" },
    feat: { ko: "해운·은행으로 1812년 전쟁 국채를 떠받친 은행가", en: "Shipping and banking; backed the War of 1812 loans" },
    // 1831년 유산 약 750만 달러, 당시 미국 최고 부자(위키백과), CPI 32 → 2.3억 달러
    stat: { ko: "유산 약 750만 달러(1831) · 오늘 약 2.3억 달러", en: "~$7.5M estate (1831) · ≈ $227M today" },
    photo: "/legends/girard.jpg",
  },
  {
    name: { ko: "매기 L. 워커", en: "Maggie L. Walker" },
    feat: { ko: "미국 최초로 은행을 세운 흑인 여성(1903)", en: "First Black woman to charter a US bank (1903)" },
    // 1920년까지 흑인 가정에 주택담보대출 600건 이상(미국 국립공원관리청)
    stat: { ko: "1920년까지 주택담보대출 600건 이상", en: "600+ home mortgages by 1920" },
    photo: "/legends/walker.jpg",
  },
];
