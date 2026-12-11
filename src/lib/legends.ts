/**
 * 첫 화면 아래로 흐르는 창업가 띠(LegendsMarquee)에 들어갈 인물.
 * 저작권이 끝난(공유 저작물) 사진만 써요. 출처와 라이선스는
 * project-files marketing/legends/list.md 에 적어 뒀어요(위키미디어 커먼즈, 2026-12-11 확인).
 * 지금도 같은 이름의 회사가 있는 인물(포드, J.P. 모건 등)은 제휴처럼 보일 수 있어 빼요.
 * 목록이 비어 있으면 띠는 보이지 않아요.
 */
export type Legend = { name: { ko: string; en: string }; role: { ko: string; en: string }; photo: string };

export const LEGENDS: Legend[] = [
  { name: { ko: "벤저민 프랭클린", en: "Benjamin Franklin" }, role: { ko: "인쇄업자·출판인", en: "Printer & publisher" }, photo: "/legends/franklin.jpg" },
  { name: { ko: "앤드루 카네기", en: "Andrew Carnegie" }, role: { ko: "카네기 스틸 창업자", en: "Founder, Carnegie Steel" }, photo: "/legends/carnegie.jpg" },
  { name: { ko: "존 D. 록펠러", en: "John D. Rockefeller" }, role: { ko: "스탠더드 오일 창업자", en: "Founder, Standard Oil" }, photo: "/legends/rockefeller.jpg" },
  { name: { ko: "토머스 에디슨", en: "Thomas Edison" }, role: { ko: "발명가·사업가", en: "Inventor & entrepreneur" }, photo: "/legends/edison.jpg" },
  { name: { ko: "코넬리어스 밴더빌트", en: "Cornelius Vanderbilt" }, role: { ko: "해운·철도 사업가", en: "Shipping & railroad founder" }, photo: "/legends/vanderbilt.jpg" },
  { name: { ko: "P.T. 바넘", en: "P. T. Barnum" }, role: { ko: "쇼 비즈니스 사업가", en: "Showman & promoter" }, photo: "/legends/barnum.jpg" },
  { name: { ko: "매기 L. 워커", en: "Maggie L. Walker" }, role: { ko: "세인트루크 은행 설립자", en: "Founder, St. Luke Penny Savings Bank" }, photo: "/legends/walker.jpg" },
];
