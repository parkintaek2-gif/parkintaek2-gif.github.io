# Information Security Policy

KLifeDesign InC. (SeoulMarkets, https://seoulmarkets.com)
Version 1.0, 29 December 2026. Contact: admin@klifedesign.net

This document describes the controls we actually operate. Where we do not have a control, section 10 says so.
We hold no SOC 2, ISO 27001 or other security certification.

## 1. Scope

The SeoulMarkets website, API, MCP server, dataset files and the customer records behind them.
We are a micro-company with fewer than 10 people. We license data to customers; we do not receive or host customer portfolios, holdings or trading data.

## 2. Responsibility

| Role | Responsibility |
|---|---|
| Management of KLifeDesign InC. | Owns this policy, approves changes to payment handling, decides on customer and regulator notices |
| SeoulMarkets operating team | Runs the controls below, reviews access, handles incidents, answers security questions |

## 3. Data we hold

| Class | Examples | Rule |
|---|---|---|
| Public | Company filings, official statistics, published datasets | May be published |
| Customer | Account email, purchase record, API key hash, enquiries | Used only to provide the service. Not sold |
| Secret | Service credentials, signing secrets, API tokens of our suppliers | Kept in the hosting provider's secret store or in local environment files excluded from source control |

We do not store card numbers. PayPal handles payments. We do not collect names, phone numbers or postal addresses when an account is created.
Retention periods are in the privacy notice: https://seoulmarkets.com/privacy

## 4. Access control

- Access to production, source code, storage and payment systems is limited to the operating team.
- Access is given for a task and removed when the task or the role ends. The access register is reviewed every quarter.
- Administrative paths are not open to the public.
- We use AI coding and operations tools (Anthropic Claude) under the direction of the operating team. They are treated as operators in the access register. Changes to payment handling need management approval.

## 5. Customer authentication

| Control | Setting |
|---|---|
| Password storage | scrypt with a random 16-byte salt per account, constant-time comparison. The password itself is never stored |
| Failed sign-ins | Five failures lock the account for 15 minutes. The response does not reveal that it is locked |
| Request limits | Sign-in, sign-up and key requests: 10 per minute per address. Other API paths: 60 per minute |
| Session | Signed token (HMAC-SHA256), valid for 30 days |
| API keys | 24 random bytes, stored only as a SHA-256 hash, can be revoked |

## 6. Network and application

- HTTPS on all pages and API calls, with HTTP Strict Transport Security.
- Cloudflare in front of the site. Our own filter blocks known attack patterns and repeated probing.
- Security headers: Content-Security-Policy (base-uri, object-src, frame-ancestors), X-Frame-Options, X-Content-Type-Options, Referrer-Policy and Permissions-Policy.
- Visitor IP addresses are not stored in our database. When an address is blocked, a partly masked form is written to the server log.

## 7. Change management and vulnerabilities

- Source code is under version control. Automated checks run before each commit.
- Each release carries a stamp that shows which version is live, so a release can be confirmed and reversed.
- Third-party packages are checked against the public advisory database every month. Critical and high findings that affect the running service are fixed within 7 days, others within 30 days.
- Security problems can be reported to admin@klifedesign.net. We reply within one business day.

## 8. Backup and continuity

- Dataset archives and customer records are held in object storage separate from the hosting provider.
- Archives not held there are copied every day to a second cloud location.
- Earlier dataset releases are kept, so a past version can be delivered again.
- Sign-in, payment and download paths are checked automatically around the clock.

## 9. Suppliers

| Supplier | Use | Location |
|---|---|---|
| Cloudtype | Hosting | Republic of Korea |
| Cloudflare | Network protection, object storage | United States |
| PayPal | Payments | United States |
| Google Workspace | Email | United States |
| GitHub | Source code | United States |
| Anthropic | AI coding and operations tools | United States |

## 10. What we do not have

- No SOC 2, ISO 27001 or Cyber Essentials certificate.
- No penetration test by an outside firm. Checks are done by our own team.
- No dedicated security officer and no 24-hour staffed security desk.
- No single sign-on for customers, and no function to end all sessions of an account at once.
- No contractual uptime commitment.

## 11. Review

This policy is reviewed once a year, and after any incident or major change to the service.
