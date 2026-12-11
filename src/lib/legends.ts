/**
 * 첫 화면 아래로 흐르는 창업가 띠(LegendsMarquee)에 들어갈 인물.
 * 사진은 public/legends/ 에 두고, 사진 저작권과 본인의 이름·얼굴 사용 허락을 받은 인물만 넣어요.
 * 목록이 비어 있으면 띠는 보이지 않아요.
 */
export type Legend = { name: string; role: { ko: string; en: string }; photo: string };

export const LEGENDS: Legend[] = [];
