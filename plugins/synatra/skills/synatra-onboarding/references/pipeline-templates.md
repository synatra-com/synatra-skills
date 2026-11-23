# Pipeline starting points

Starting shapes to adapt, not to apply verbatim. Rename stages to the company's own words
and drop any they don't use. Deal pipelines always end in one won and one lost closed
stage; probabilities are defaults for forecasting that the admin can tune.

## Deals

**B2B services / agency / consultancy**

| Stage | Probability | Closed |
| --- | --- | --- |
| Qualified | 10 | |
| Discovery | 25 | |
| Proposal sent | 50 | |
| Negotiation | 75 | |
| Won | 100 | won |
| Lost | 0 | lost |

**SaaS / subscription**: Qualified (10) → Demo (25) → Trial (40) → Proposal (60) →
Contract (80) → Won / Lost.

**Product sales / wholesale**: Enquiry (10) → Quote sent (40) → Order confirmed (80) →
Won / Lost. Consider `reservesStock` on the confirmed stage if stock is tracked: it counts the stage's deal lines into each product's reserved quantity. Holding stock in Unleashed is a workflow step, not a stage setting.

**Project / tender work**: Opportunity (10) → Bid preparation (25) → Bid submitted (50) →
Shortlisted (70) → Won / Lost.

Use a second deal pipeline only for a genuinely different motion (e.g. new business vs
renewals), not for each salesperson or product.

## Leads

New → Contacted → Qualified (closed, converts) / Disqualified (closed).
Skip heavy lead stages if they qualify on the first call; many small teams create deals
directly.

## Companies (relationship status)

Prospect → Active customer → Former customer. Add Partner or Supplier only if they
manage those relationships in Synatra.

## Contacts

Usually leave the seeded pipeline alone. Add stages only if contact status drives work
(e.g. candidate stages for recruitment: Sourced → Screened → Interview → Placed).

## Tasks and projects

The seeded task pipeline (Backlog → Todo → In Progress → In Review → Complete /
Cancelled) suits most teams. For delivery, adapt the seeded `project` pipeline to
their real stages (e.g. Kick-off → Build → Review → Handover).
