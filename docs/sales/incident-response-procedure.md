# Incident Response Procedure

KLifeDesign InC. (SeoulMarkets, https://seoulmarkets.com)
Version 1.0, 29 December 2026. Contact: admin@klifedesign.net

## 1. What counts as an incident

| Level | Meaning | Examples | First action |
|---|---|---|---|
| 1. Critical | Customer data or a secret has been, or may have been, exposed | Account records read by a third party, leaked credential | At once on detection |
| 2. High | A service customers rely on is down, or data is wrong in a way that affects its use | Sign-in, payment or download fails; wrong figures released | Within 4 hours |
| 3. Low | Attempt blocked, no effect on customers | Automated scanning | Recorded, reviewed in the routine check |

## 2. Steps

1. **Record.** Note the time, how it was found and what is affected.
2. **Contain.** Block the source, revoke the affected key or credential, or take the affected function offline.
3. **Preserve.** Keep logs and copies of affected records before changing them.
4. **Assess.** Establish which data, which customers and what period are affected.
5. **Fix and restore.** Correct the cause, or return to the last version known to work, then test sign-in, payment and download.
6. **Notify.** See section 3.
7. **Review.** Within 10 business days, write down the cause, the effect and the change that prevents a repeat.

## 3. Notification

| Who | When | How |
|---|---|---|
| Affected customers, personal data | Within 72 hours of our becoming aware | Email to the account address |
| Institutional licensees, data error that affects use | Within 2 business days of confirmation | Email, and an entry in the corrections file |
| Authorities | Where the law requires it, within the legal time limit | As the authority prescribes |

A notice says what happened, which data is affected, what we have done, what the customer can do and whom to contact.
If facts are still missing, we send what is known and follow up.

## 4. Data errors

A wrong figure is treated as an incident at level 2. We correct the file, list the change in the corrections file and keep the earlier release so that a customer can compare them.

## 5. Practice

The procedure is walked through once a year. The incident register records each level 1 and level 2 event.
