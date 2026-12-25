const assert = require("node:assert/strict");
const test = require("node:test");
const { render } = require("./render");
const data = require("../../examples/profile.json");
const { calendar } = require("./calendar");

test("Render both documents and preserve sections", () => {
  const { html, comparator } = render(data);
  assert.match(html, /Alex Rivera/);
  assert.equal((html.match(/<article/g) || []).length, 4);
  assert.match(comparator, /data-default-design="compacto"/);
  assert.doesNotMatch(html, /calendar-grid|\.pdf\?|<section[^>]*undefined/);
  assert.match(html, /href="#projects"/);
});
test("Allow minimal profiles without a portrait or calendar", () => {
  const { html } = render({ name: "Marc Gil", role: "Diseño" });
  assert.match(html, /<span class="initials">MG<\/span>/);
  assert.doesNotMatch(html, /undefined|class="timeline"|class="group contacts"/);
});
test("Escape text and reject unsafe links or invalid keys", () => {
  assert.match(render({ ...data, name: "A & B <C>" }).html, /A &amp; B &lt;C&gt;/);
  assert.throws(
    () => render({ ...data, contacts: [{ text: "ejemplo", url: "javascript:alert(1)" }] }),
    /Invalid link/,
  );
  assert.throws(() => render({ ...data, color: "inventado" }), /color/);
  assert.throws(() => render({ ...data, sections: [data.sections[0], data.sections[0]] }), /duplicate ID/);
});
test("Render profile counts with palette variables", () => {
  const contributions = { start: "2025-01-05", counts: [0, 1, 3, 7, 9, 10, 41] };
  const { html } = render(data, { contributions });
  assert.equal((html.match(/width="8" height="8" rx="1.8"/g) || []).length, 7);
  assert.match(html, /var\(--scale4\)/);
  assert.throws(() => calendar({ ...contributions, counts: [-1] }, () => ""), /Calendar/);
});
