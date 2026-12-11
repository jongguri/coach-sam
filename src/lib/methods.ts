import type { Track } from "@/lib/coaches";
import type { Locale } from "@/lib/types";

/**
 * 목표에 닿는 "방법론" 목록. 플랜 생성 모델은 이 중에서 이 사업에 맞는 4가지를 골라요.
 * 각 방법론은 서로 다른 성장 이론(무엇이 참이어야 목표에 닿는가)이라서, 고른 4가지가 말만 바꾼 비슷한 길이 되지 않아요.
 * 이름은 업계에서 널리 쓰는 전략 개념을 쉬운 말로 옮긴 것이고, 특정 인물의 말을 인용하지 않아요.
 */
export const METHOD_IDS = [
  "beachhead",
  "upmarket",
  "product_led",
  "channel",
  "pricing",
  "retention",
  "paid_engine",
  "new_market",
  "platform",
  "second_product",
  "replicate",
  "margin",
  "founder_os",
  "category",
  "acquisition",
] as const;
export type MethodId = (typeof METHOD_IDS)[number];

type Method = {
  name: Record<Locale, string>;
  /** 코치 배정에 쓰는 방향 */
  track: Track;
  /** 이 방법론이 목표에 닿는 이론: 무엇이 참이어야 하는가 (모델용) */
  theory: string;
  /** 잘 맞는 때 (모델용) */
  fits: string;
};

export const METHODS: Record<MethodId, Method> = {
  beachhead: {
    name: { ko: "한 시장부터 장악", en: "Own one niche first" },
    track: "growth",
    theory: "가장 절실한 고객군 하나에서 압도적 1등이 되면, 그 입소문과 사례가 다음 시장의 문을 연다. 참이어야 할 것: 그런 고객군이 실제로 있고 우리가 그들에게 대체 불가하다.",
    fits: "고객층이 넓고 흩어져 있을 때, 초기·소규모일 때",
  },
  upmarket: {
    name: { ko: "더 큰 고객으로 이동", en: "Move upmarket" },
    track: "growth",
    theory: "고객 수가 아니라 고객 1명당 매출을 10~100배 키운다(개인→팀→기업). 참이어야 할 것: 큰 고객이 더 큰 돈을 낼 만큼 아픈 문제가 있고, 우리가 그걸 풀 수 있다.",
    fits: "객단가가 낮고 목표 배수가 클 때, B2C·소상공인 상대일 때",
  },
  product_led: {
    name: { ko: "제품이 고객을 데려오게", en: "Let the product sell itself" },
    track: "customer",
    theory: "쓰는 순간 결과물이 밖으로 퍼지거나 동료를 부르게 만들어, 획득 비용 없이 고객이 고객을 데려온다. 참이어야 할 것: 결과물에 남에게 보이는 접점이 있다.",
    fits: "결과물이 공유되는 제품, 협업 제품, 무료 체험이 쉬운 제품",
  },
  channel: {
    name: { ko: "남의 유통을 빌리기", en: "Borrow distribution" },
    track: "growth",
    theory: "고객을 이미 대량으로 가진 파트너(플랫폼, 도매, 대행사, 제휴사)를 통해 한 번에 많은 고객에게 닿는다. 참이어야 할 것: 파트너에게도 우리를 팔 이유가 있다.",
    fits: "고객이 특정 플랫폼·업체에 모여 있을 때, 직접 영업이 느릴 때",
  },
  pricing: {
    name: { ko: "가격을 가치에 맞추기", en: "Price on value" },
    track: "profit",
    theory: "고객이 얻는 가치에 비해 싸게 받고 있다면 가격·상품 구성·과금 기준만 바꿔도 매출과 마진이 바로 커진다. 참이어야 할 것: 고객이 더 낼 만큼 가치를 느끼는 지점이 있다.",
    fits: "가격을 오래 안 바꿨을 때, 사용량 차이가 큰 고객이 섞여 있을 때",
  },
  retention: {
    name: { ko: "남는 고객이 커지게", en: "Grow the customers you keep" },
    track: "customer",
    theory: "새 고객보다 기존 고객이 오래 남고 점점 더 쓰게 만들면 매출이 복리로 쌓인다. 참이어야 할 것: 남는 고객과 떠나는 고객을 가르는 이유를 찾을 수 있다.",
    fits: "구독·충전·재구매 모델, 이탈이 높거나 모를 때",
  },
  paid_engine: {
    name: { ko: "돈 넣으면 고객 나오는 엔진", en: "Build a paid growth engine" },
    track: "growth",
    theory: "고객 1명을 데려오는 비용보다 그 고객이 남기는 이익이 충분히 크면, 광고비를 늘리는 만큼 성장한다. 참이어야 할 것: 고객 생애 이익과 획득 비용을 알고, 그 차이가 크다.",
    fits: "온라인 판매, 숫자를 재기 쉬운 사업, 마진이 높은 사업",
  },
  new_market: {
    name: { ko: "새 시장으로 넓히기", en: "Expand to a new market" },
    track: "growth",
    theory: "지금 시장이 목표에 비해 작다면 같은 제품을 더 큰 시장(해외, 다른 업종, 다른 연령)에 낸다. 참이어야 할 것: 지금 시장에서 이미 통하는 이유가 다른 시장에서도 통한다.",
    fits: "목표 배수가 크고 지금 시장 규모가 목표보다 작을 때",
  },
  platform: {
    name: { ko: "남이 우리 위에서 팔게", en: "Become the platform" },
    track: "systems",
    theory: "직접 다 만들고 팔지 않고, 다른 사업자·개발자·크리에이터가 우리 위에서 돈을 벌게 해 그들의 성장을 우리 매출로 만든다. 참이어야 할 것: 우리에게 남이 쓰고 싶은 핵심 기능이나 고객이 있다.",
    fits: "기술·데이터·고객 기반이 있고 목표 배수가 아주 클 때",
  },
  second_product: {
    name: { ko: "두 번째 제품 붙이기", en: "Add a second product" },
    track: "customer",
    theory: "이미 믿어주는 고객에게 그들이 다음으로 돈 쓰는 곳을 함께 팔아 1명당 매출을 키운다. 참이어야 할 것: 고객이 우리 다음에 어디에 돈을 쓰는지 안다.",
    fits: "충성 고객이 있고 첫 제품 시장이 좁을 때",
  },
  replicate: {
    name: { ko: "성공 공식 복제", en: "Replicate what works" },
    track: "systems",
    theory: "이미 돈이 되는 한 단위(매장, 지점, 팀, 프로그램)를 그대로 복제해 단위 수만큼 매출을 늘린다(직영 확장, 프랜차이즈, 라이선스). 참이어야 할 것: 성과가 장소·대표 개인이 아니라 옮길 수 있는 공식에서 나온다.",
    fits: "오프라인 매장·교육·서비스업, 한 단위가 이미 흑자일 때",
  },
  margin: {
    name: { ko: "원가 구조 뒤집기", en: "Rewire the unit cost" },
    track: "profit",
    theory: "팔수록 남는 구조를 만들지 않으면 매출이 커져도 회사가 버티지 못한다. 원가·공급·운영 방식을 바꿔 1건당 이익을 키운다. 참이어야 할 것: 원가에서 가장 큰 덩어리를 바꿀 수 있다.",
    fits: "마진이 낮거나 모를 때, 매출이 늘수록 바빠지기만 할 때",
  },
  founder_os: {
    name: { ko: "대표 없이 도는 회사", en: "A company that runs without you" },
    track: "systems",
    theory: "대표가 모든 일의 병목이면 매출은 대표의 시간을 넘지 못한다. 반복 일을 시스템·사람에게 넘겨 대표가 성장 일에만 쓰게 한다. 참이어야 할 것: 대표만 할 수 있는 일과 아닌 일을 가를 수 있다.",
    fits: "1인·소규모 팀, 대표가 실무에 묶여 있을 때",
  },
  category: {
    name: { ko: "새 카테고리의 이름이 되기", en: "Name a new category" },
    track: "customer",
    theory: "비슷한 경쟁사 사이에서 싸우지 않고, 고객이 문제를 보는 방식을 새로 정의해 그 이름의 대표가 된다. 참이어야 할 것: 기존 대안이 놓친 진짜 다른 관점이 있다.",
    fits: "경쟁사가 많고 차별점이 기능 비교로 묻힐 때",
  },
  acquisition: {
    name: { ko: "사서 키우기", en: "Grow by acquiring" },
    track: "systems",
    theory: "직접 키우는 속도로 목표에 못 닿으면, 고객·팀·제품을 가진 작은 회사를 인수하거나 합쳐 한 번에 규모를 키운다. 참이어야 할 것: 살 돈이나 지분, 그리고 합친 뒤 더 잘 굴릴 이유가 있다.",
    fits: "목표 배수가 매우 크고 시장에 비슷한 소규모 업체가 많을 때",
  },
};

export function methodName(id: MethodId, locale: Locale) {
  return METHODS[id].name[locale];
}

/** 모델에 줄 방법론 목록 */
export function methodCatalog() {
  return METHOD_IDS.map((id) => `- ${id} (${METHODS[id].name.ko}): ${METHODS[id].theory} 잘 맞는 때: ${METHODS[id].fits}`).join("\n");
}
