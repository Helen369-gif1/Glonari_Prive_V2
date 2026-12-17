# QA: Individual Estate (/collection/estate)

Date: 2026-12-17. Tool: 06_WEBSITE/tools/qa_estate_individual.mjs (Edge/Chrome over CDP).

| Status | Check | Detail |
|---|---|---|
| PASS | Sections order | ESTATE-01,ESTATE-02,ESTATE-03,ESTATE-04 |
| PASS | Exactly one H1 |  |
| PASS | ESTATE-01 headline |  |
| PASS | ESTATE-01 body (verbatim, concatenated) |  |
| PASS | ESTATE-02 headline |  |
| PASS | ESTATE-02 body (verbatim, concatenated) |  |
| PASS | ESTATE-03 headline |  |
| PASS | ESTATE-03 body (verbatim, concatenated) |  |
| PASS | ESTATE-04 headline |  |
| PASS | ESTATE-04 body (verbatim, concatenated) |  |
| PASS | CTA "Request a Private Viewing" -> consultation.html?interest=estate (ESTATE-01, ESTATE-04) |  |
| PASS | <title> |  |
| PASS | Gia panel question |  |
| PASS | Fonts only Georgia/Arial | Arial, Georgia |
| PASS | No horizontal overflow @320 | scrollWidth 320 / client 320 |
| PASS | No horizontal overflow @375 | scrollWidth 375 / client 375 |
| PASS | No horizontal overflow @768 | scrollWidth 768 / client 768 |
| PASS | No horizontal overflow @1024 | scrollWidth 1024 / client 1024 |
| PASS | No horizontal overflow @1440 | scrollWidth 1440 / client 1440 |
| PASS | No horizontal overflow @1920 | scrollWidth 1920 / client 1920 |
| PASS | Reveal on scroll, reset above, replay | {"before":false,"shown":true,"hidden":true,"again":true} |
| PASS | Views switcher (click) | 1000 / 0010 / false,false,true,false / 0001 / 1000 |
| PASS | Views switcher (keyboard Enter / Space) | 0100 0001 |
| PASS | Gia button opens panel with the question | {"open":true,"txt":true} |
| PASS | Console / network errors |  |

Total: 25 PASS / 0 FAIL.
