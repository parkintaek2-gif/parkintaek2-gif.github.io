/**
 * `/data/korea-headcount-capital-intensity.csv` — 직원 수 연도별 + 자본집약도, 한 줄이 «회사 × 해».
 *
 * `/data/capital-intensity` 페이지와 **같은 파일**(src/data/korea-headcount-history.json)에서 나온다.
 * 그래서 화면과 숫자가 어긋날 수 없다. 자료는 scripts/collect-headcount-history.mjs 가 짓는다.
 *
 * ⛔ 못 잰 칸은 빈 칸이다. 0 이 아니다 — 까닭을 not_measured_reason 열에 적는다.
 * ⛔ 시가총액 ÷ 인원 열을 productivity 라 부르지 않는다.
 */
import type { APIRoute } from 'astro';
import 자료 from '../../data/korea-headcount-history.json';
import { toCsv, type Column } from '../../lib/csv';

export const prerender = true;

type 줄 = Record<string, unknown>;

export const GET: APIRoute = () => {
  const M = (자료 as any)._meta;
  const 줄들: 줄[] = [];
  for (const c of (자료 as any).rows as any[]) {
    for (const y of c.years as any[]) {
      const 쓴해 = y.employees != null && y.year === c.latestYear;
      줄들.push({
        ticker: c.ticker, company_en: c.nameEn, market: c.market, fiscal_year: y.year,
        employees: y.employees, male: y.male, female: y.female,
        regular: y.regular, fixed_term: y.fixedTerm,
        row_basis: y.rowBasis, period_end: y.periodEnd,
        dart_receipt_no: y.rceptNo,
        dart_url: y.rceptNo ? `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${y.rceptNo}` : null,
        pulled_on: y.pulledOn,
        not_measured_reason: y.employees == null ? y.reason : null,
        market_cap_krw: 쓴해 ? c.marketCapKrw : null,
        price_date: 쓴해 ? c.priceDate : null,
        market_cap_per_employee_krw: 쓴해 ? c.marketCapPerEmployeeKrw : null,
      });
    }
  }
  const 열이름 = Object.keys(줄들[0] ?? {});
  const 열: Column<줄>[] = 열이름.map((k) => ({ key: k, get: (r) => r[k] }));

  const 머리 = [
    '# Korea headcount history and capital intensity — one row per company per fiscal year',
    `# ${M.companies} companies (largest by market capitalisation on ${M.priceDate}), fiscal years ${M.yearFrom}-${M.yearTo}.`,
    `# ${M.cellsMeasured} company-years measured, ${M.cellsNotMeasured} not measured. Built ${M.builtOn} KST.`,
    '# Employees: as filed by each company in the employee table of its annual report, read through the',
    '#   DART Open API (Financial Supervisory Service), endpoint empSttus, report code 11011.',
    '#   The table covers the filing legal entity only. Subsidiaries and overseas units are not included.',
    '# dart_receipt_no: the receipt number of the filing the row was read from. pulled_on: the day we read it.',
    '# market_cap_krw: KRX closing market capitalisation of the listed common share line on price_date.',
    '#   Other share classes (for example preferred shares) are not added.',
    '# market_cap_per_employee_krw = market_cap_krw / employees of the most recent measured fiscal year.',
    '#   Filled on that fiscal-year row only. It is a capital-intensity ratio, not a productivity measure.',
    '#   Earlier years carry no ratio: historical market capitalisation was not measured.',
    '# Empty cell = not measured or not filed. It does not mean zero. See not_measured_reason.',
    '# Not investment advice. https://seoulmarkets.com/data/capital-intensity',
  ].join('\r\n');

  /* toCsv 는 맨 앞에 BOM 을 붙인다 — 설명 줄을 그 뒤에 끼운다 */
  const 본문 = toCsv(열, 줄들);
  const 낼것 = 본문.slice(0, 1) + 머리 + '\r\n' + 본문.slice(1);

  return new Response(낼것, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'inline; filename="korea-headcount-capital-intensity.csv"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
