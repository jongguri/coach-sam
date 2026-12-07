// API 를 부르지 않는 평가 준비 스크립트. Claude 가 자기 세션 안에서 코치·채점자 역할로 평가할 때 써요.
//   npx tsx scripts/eval-cases.ts            → 전체 케이스
//   npx tsx scripts/eval-cases.ts english    → 일부만 (쉼표로 여러 개)
import { writeFileSync } from "node:fs";
import { evalCases } from "../src/lib/coach/eval";

const only = process.argv[2]?.split(",").filter(Boolean);
const cases = evalCases(only);
const out = "/tmp/coach-sam-eval-cases.json";
writeFileSync(out, JSON.stringify(cases, null, 2));
console.log(`${cases.length}개 케이스 → ${out}`);
