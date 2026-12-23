# Design Candidate Workflow (SWYNEX Task 01)

Simulated recruitment portal. All data is **synthetic**.

## Workflow

```mermaid
stateDiagram-v2
    [*] --> pending : candidate submits
    pending --> open : recruiter starts review
    open --> closed : recruiter closes
    closed --> [*]
```

## Permissions

| Actor | View | Allowed moves |
|---|---|---|
| Candidate | Own application only | new to pending |
| Recruiter | All applications | pending to open, open to closed |
| Viewer | All applications | None |

## Schema

Defined in `src/schema.json`.

| Field | Rule |
|---|---|
| application_id | Required, `APPLICATION-` and 4 digits |
| role | owner, agent or requester |
| status | pending, open or closed |
| submitted_date | Required, kept as text |
| reviewer_role | recruiter or viewer |

## Original-to-output workflow

```mermaid
flowchart LR
    A[data/practice-data.csv] --> B[Validate with schema]
    B --> C[output/validated-data.csv]
    D[Test cases] --> E[output/validation-results.csv]
```

The original input is not changed. Valid rows are copied to the output without edits.

## Run

Needs Node.js 18 or newer. No packages to install.

    node tests/run-tests.js

## Assumptions

1. A candidate submits an application, which starts as `pending`.
2. Only a recruiter can move `pending` to `open` and `open` to `closed`.
3. `closed` is final.
4. A candidate sees only their own application.
5. A viewer is read-only.
6. `role` does not control permissions, because its meaning is unclear.
7. `reviewer_role` is a value on the record; the actor of a move is a separate input.

## Synthetic test inputs

Defined inside `tests/run-tests.js`: a row with a blank `status`, and users with a `candidateId`.

## Limitations

- `submitted_date` holds placeholder text although the dictionary says ISO date, so dates are not checked.
- Duplicate IDs are not checked by the code.
- The CSV reader does not handle quoted values or commas inside a value.
- This is a rules module only: there is no login, server or database.
