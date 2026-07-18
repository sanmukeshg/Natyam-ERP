# Natyam ERP — what was fixed

The app started and rendered, but the core workflow was broken: an approved
applicant could never appear on an attendance sheet, and saving a roll call
twice created duplicate records. Nothing new could be created from the UI at
all. These are the changes.

## Broken workflow

**Students were never assigned a batch.** `StudentService.convertFromAdmission`
built the student record without a `batchId`, while `AttendanceService.getContext`
filtered students by exactly that field. Every attendance sheet was therefore
empty. Provisioning now places the student in an active batch matching their
course level, the Students page has a batch dropdown, and the Dashboard,
Students and Attendance pages all flag students who still have no batch.

**Saving a roll call twice duplicated every row.** The view rebuilt records with
no id, so `saveMany` minted a new one each time. Existing record ids are now
carried through the DOM and reused, making a re-save an update. Records are also
written in a single transaction instead of one `put` per student.

**Ids collided.** `ATT-${Date.now()}-${random(100..900)}` repeats inside a loop —
two students marked in the same millisecond could overwrite each other. Replaced
with `uid()` in `js/utils/helpers.js`, which combines a timestamp, a sequence
counter and randomness. Verified unique across 5,000 generations.

**Attendance defaulted to the wrong date in India.** `new Date().toISOString()`
is UTC, so before 05:30 IST the roll call was filed under the previous day.
Now uses a local-timezone date.

**Nothing could be created.** `UI.modal` and `FormValidator` existed but were
never called, so the app could only ever show its seed data. Admissions, Batches
and Fee structures now have working create forms built on both.

## Data integrity

- Payments now write the ledger update, the receipt and the ledger entry in one
  transaction. Previously a failure between them left the books unbalanced.
- Amounts are rounded to paise before being stored, so repeated part-payments
  don't drift.
- `prompt()` for fee collection is replaced by a validated modal with a payment
  mode selector — the button said "Collect Cash" but always recorded UPI.
- Rejected: zero, negative, non-numeric and over-balance amounts.
- Fee ledgers are opened from the matching fee structure's amount rather than a
  hard-coded ₹15,000. Fee structures now carry a `totalAmount`.
- Approving an already-approved application is blocked; it previously created a
  second student and a second ledger.
- Seeding checks each store independently. It previously only checked
  `admissions`, so an emptied `batches` or `finance` store stayed empty.
- Admission status strings were compared inconsistently (`Pending Approval`
  vs `Pending approval`), which zeroed the Dashboard count. Normalised.

## Database layer

- `AppConfig.db.version` raised 3 → 4, and `onupgradeneeded` now adds missing
  indices to stores that already exist. On the old code, an install already at
  version 3 never received new stores and every read against them threw.
- Concurrent `init()` calls share one open request instead of racing.
- Added `delete`, `count`, `putMany`, `onblocked` handling and a clear error when
  a store is missing.
- Transactions handle `onabort`, so a rolled-back write rejects rather than hangs.

## Security and correctness

- Every template interpolated raw values into `innerHTML`. All output is now
  escaped, and toast messages use `textContent`.
- The router rendered each route twice on boot: setting the initial hash fired
  `hashchange` and `bootstrap` also called `resolve()`. Now resolves once.
- Controllers are torn down before the next route renders, and duplicate
  listeners are gone (`addEventListener` throughout instead of reassigning
  `onclick` on re-render).

## Interface

- Added the CSS classes templates referenced but that were never defined:
  `.kpi-body`, `.kpi-trend.neutral`, `.kpi-icon-box.warning`, plus disabled and
  hover states for buttons.
- Modals close on Escape and on backdrop click, trap nothing, and stay open when
  validation fails.
- The layout was fixed-width; below ~900px the sidebar sat on top of the content.
  Now collapses to a horizontal nav bar.
- Added visible focus rings, a skip link, `aria-current` on the active nav item,
  and reduced-motion support.
- Empty states explain what to do next instead of saying "No records found".
- Copy rewritten from system jargon ("Intake Registries", "Target ledger
  unresolvable", "Purge") into plain language.
- `manifest.json` had an empty icons array and a `start_url` that broke in
  subdirectories. Both fixed, with SVG icons added.

## Verified

50 automated checks covering boot, seeding, admission → student → batch →
attendance → fee → ledger, id uniqueness, validation, escaping and every modal
flow. All passing.

## Known limitations

- Fee structures can be created but not edited; delete and recreate.
- Expenses can't be entered, so the ledger only ever shows income.
- There's no way to add a student directly — every student comes via an
  application.
- Audit logs are written but there is no page to view them.
