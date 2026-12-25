const test = require("node:test");
const assert = require("node:assert/strict");
const { render } = require("../renderer/render");

const profile = {
  name: "Alex </script><script>Test", role: "Engineer", specialty: "Automation",
  contacts: [{ text: "GitHub", url: "https://github.com/example", icon: "github" },
    { text: "Phone", url: "tel:12345", icon: "phone" }],
};
const options = { publicSiteUrl: "https://cv.example.org/", publicMarkdownUrl: "https://example.org/CV.md" };

test("only explicit public releases advertise their directory and selected profiles", () => {
  assert.doesNotMatch(render(profile, options).html, /application\/ld\+json|llms\.txt/);
  const links = { ...options, publishMarkdown: true, publicProfiles: ["https://github.com/example"] };
  const { html } = render(profile, links);
  assert.match(html, /rel="canonical" href="https:\/\/cv.example.org\/"/);
  assert.match(html, /rel="describedby" href="https:\/\/cv.example.org\/llms.txt"/);
  const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(json), {
    "@context": "https://schema.org", "@type": "Person",
    name: profile.name, jobTitle: "Engineer · Automation",
    url: options.publicSiteUrl, sameAs: links.publicProfiles,
  });
  assert.throws(() => render(profile, { ...links, publicProfiles: ["https://example.org/private"] }), /contact/);
  assert.throws(() => render(profile, { ...links, publicProfiles: ["tel:12345"] }), /HTTPS/);
});
