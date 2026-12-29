# Neudata provider profile — SeoulMarkets (draft, 25 December 2026)

Text to paste into the Neudata provider platform. Every figure was read from the published data files on 25 December 2026.
Detailed answers for buyers: `docs/sales/ddq-answers-20261128.md`.

## Short description (one line)

Korean, Japanese, Taiwanese and UAE company filings in English, under one schema, collected directly from the regulators.

## Company description

SeoulMarkets is operated by KLifeDesign InC., a company in Sejong, Republic of Korea. We collect disclosures from the
financial regulators and exchanges of Korea, Japan, Taiwan and the United Arab Emirates and publish them as structured
English-language data. Company names, account names and filing types are translated and mapped to one schema, so a
Korean income statement can be read next to a Japanese one. All data comes from official systems: DART in Korea, EDINET
in Japan, the TWSE OpenAPI in Taiwan, and the disclosure pages of ADX and DFM in the UAE.

## Why investors use it

- **Korean small and mid caps in English.** 2,709 listed companies, most of which publish filings only in Korean.
- **Convertible bonds and warrants.** 5,218 Korean CB, BW and EB filings, with refixing floors where the filing states them.
- **Ownership changes.** 25,004 substantial-shareholding filings and 36,672 officer and major-shareholder filings.
- **Workforce.** Headcount, tenure and pay by gender for 2,924 Korean companies.

## Data products

| Product | Coverage | History | Update | Personal data |
|---|---|---|---|---|
| Korea Financials | 2,709 companies, 13,545 company-years | Fiscal 2021 to 2025 | After each annual filing season | None |
| Korea Valuation | 2,709 companies (PER 1,574, PBR 2,534, ROE 2,562) | Latest snapshot, dated releases kept | Trading-day prices, annual accounts | None |
| Korea Mezzanine | 5,218 CB, BW and EB filings | As filed in DART | Periodic rebuild | None |
| Korea Ownership Ledger | 25,004 filings of 5% or more, 36,672 insider filings | As filed in DART | Periodic rebuild | Names as publicly filed |
| Korea People Panel | 2,924 companies | Latest annual report | Annual | Officer names in one table |
| Japan Financials | 3,718 companies | Latest annual period | After EDINET filings | None |
| Taiwan Financials | 1,102 companies | Latest quarter | Quarterly | None |
| UAE Financials | 94 ADX and 49 DFM companies | Collected since 2026 | Periodic | None |

## Delivery

REST API (JSON, OpenAPI 3.0), CSV and Parquet files, and an MCP server. Free samples and a data dictionary are on the site.

## Trial

Free API tier and free dated samples. Full-file trials: https://seoulmarkets.com/trial

## Limits stated up front

- Japan and Taiwan hold one reporting period, not a multi-year panel.
- There is no contractual update SLA. The build date is in every file and API response.
- Statement data carries the fiscal year and collection date, not the exact publication time of each figure.
- ISIN, FIGI and LEI are not included. Korean records carry the six-digit KRX ticker and the DART filing ID.
- We have no institutional client references and no SOC 2 or ISO 27001 certification.

## Contact

admin@klifedesign.net. We work in writing and answer within one business day (Korea Standard Time).

## Submitted on 25 December 2026

Company profile published. Four listings are pending review by Neudata: Asian company financial statement data,
Korean convertible bond filing data, Korean share ownership filing data, Korean company workforce data.
UAE data is not listed. Risk Check and DDQ are not submitted.

## Status, 29 December 2026

Korean company workforce data is published. The other three listings are pending review.
