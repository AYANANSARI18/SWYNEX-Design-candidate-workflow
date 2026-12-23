const fs = require("fs");
const path = require("path");
const { validate, canMove, canView, parseCsv } = require("../src/workflow");

const file = (p) => path.join(__dirname, "..", p);
const records = parseCsv(fs.readFileSync(file("data/practice-data.csv"), "utf8"));
const valid = records.filter((r) => validate(r).length === 0);

const results = [];
function test(id, name, expected, observed) {
  results.push([id, name, expected, observed, expected === observed ? "PASS" : "FAIL", "evidence/test-log.txt"]);
}

test("T01", "Normal input", "24 of 24 valid", `${valid.length} of ${records.length} valid`);

// Synthetic test input: a copy of row 1 with status left blank
const missing = { ...records[0], status: "" };
test("T02", "Missing or empty input", "status is missing", validate(missing).join("; ") || "accepted");

const verdict = (ok) => (ok ? "allowed" : "rejected");
test("T03", "Constraint violation: viewer moves pending to open", "rejected", verdict(canMove("pending", "open", "viewer")));
test("T04", "Recruiter skips from pending to closed", "rejected", verdict(canMove("pending", "closed", "recruiter")));
test("T05", "Candidate submits a new application", "allowed", verdict(canMove("new", "pending", "candidate")));

// Synthetic users: candidateId is not part of the supplied data
const app = { candidateId: "C1" };
test("T06", "Candidate reads another candidate's application", "rejected", verdict(canView({ role: "candidate", id: "C2" }, app)));

const header = "test_id,test_case,expected,observed,pass_fail,evidence";
const csv = [header, ...results.map((r) => r.join(","))].join("\n") + "\n";
fs.mkdirSync(file("output"), { recursive: true });
fs.writeFileSync(file("output/validation-results.csv"), csv);

const columns = Object.keys(records[0]);
const out = [columns.join(","), ...valid.map((r) => columns.map((c) => r[c]).join(","))].join("\n") + "\n";
fs.writeFileSync(file("output/validated-data.csv"), out);

for (const r of results) console.log(`${r[4]}  ${r[0]}  ${r[1]} | expected: ${r[2]} | observed: ${r[3]}`);
const failed = results.filter((r) => r[4] === "FAIL").length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
