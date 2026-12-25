const { text } = require("./html");

function group(label, body, cls = "", id = "") {
  if (!body) return "";
  return `<div class="group${cls ? " " + cls : ""}"${id ? ' id="' + id + '"' : ""}>
  <div class="cap">${text(label)}</div>
  ${body}
</div>`;
}

module.exports = { group };
