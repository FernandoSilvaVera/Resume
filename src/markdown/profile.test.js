const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { render } = require("../renderer/render");
const { parseMarkdown } = require("./profile");

test("the example loads identity and work experience", () => {
  const example = fs.readFileSync(path.resolve(__dirname, "../../profiles/example/CV.md"), "utf8");
  const { profile } = parseMarkdown(example);
  assert.equal(profile.name, "Alex Rivera");
  assert.equal(profile.sections[0].items[0].company, "Atlas Example");
  assert.equal(profile.sections.length, 3);
});

test("one document preserves activity, achievements, custom sections and literal prose", () => {
  const profile = { name: "Alex", role: "Designer", description: "Line 1\nLine 2", summary: "# Hello\n\n- example", sections: [
    { id: "events", title: "Events", items: [{ title: "Talk", achievements: "A & B\n<C>" }] },
  ] };
  const activity = { start: "2025-01-05", counts: [1, 0] };
  const markdown = [
    "# Alex", "- role: Designer", '- description: "Line 1\\nLine 2"',
    "\\# Hello", "", "\\- example",
    "## Section", "- id: events", "- title: Events", "### Talk",
    "#### Achievements", "- A & B", "- <C>",
    "## Contributions", "```json", JSON.stringify(activity), "```",
  ].join("\n");
  assert.deepEqual(parseMarkdown(markdown), { profile, activity });
  assert.match(render(profile).html, /<li>A &amp; B<\/li><li>&lt;C&gt;/);
});

test("invalid Markdown fails with a location instead of dropping content", () => {
  const head = "# Sam\n- role: Engineer\n";
  for (const tail of ["## Other", "## Projects\n### Sample", "- role: Other",
    "## Experience\n- title: Work\n### Role\n- invalid: true", "## Contributions\n```json\n{}\n```"]) {
    assert.throws(() => parseMarkdown(head + tail), /CV.md|title/);
  }
  assert.throws(() => parseMarkdown(head + "## Skills\n### Tools\n- tech: fake"), /tech/);
});
