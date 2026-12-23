const schema = require("./schema.json");

// from -> to -> the only actor who may make this move
const rules = {
  new: { pending: "candidate" },
  pending: { open: "recruiter" },
  open: { closed: "recruiter" },
  closed: {},
};

// Returns a list of problems. An empty list means the record is valid.
function validate(record) {
  const errors = [];
  for (const [field, rule] of Object.entries(schema)) {
    const value = (record[field] ?? "").trim();
    if (rule.required && value === "") errors.push(`${field} is missing`);
    else if (rule.allowed && !rule.allowed.includes(value)) errors.push(`${field} has invalid value "${value}"`);
    else if (rule.pattern && !new RegExp(rule.pattern).test(value)) errors.push(`${field} has wrong format`);
  }
  return errors;
}

function canMove(from, to, actor) {
  return Object.hasOwn(rules, from) && Object.hasOwn(rules[from], to) && rules[from][to] === actor;
}

function canView(user, application) {
  if (user.role === "recruiter" || user.role === "viewer") return true;
  return user.role === "candidate" && Boolean(user.id) && user.id === application.candidateId;
}

// Simple CSV reader: our data has no commas or quotes inside values.
function parseCsv(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const fields = header.split(",");
  return lines.map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(fields.map((f, i) => [f, cells[i] ?? ""]));
  });
}

module.exports = { rules, validate, canMove, canView, parseCsv };
