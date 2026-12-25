const $ = selector => document.querySelector(selector);
const save = $("#save");
const statusLine = $("#status");
const warning = $("[role=alert]");
const frame = $("iframe");
const form = $("#fields");
let data, profile, dirty = false, revision = 0, timer;

function tag(name, text) {
  const node = document.createElement(name);
  if (text) node.textContent = text;
  return node;
}

function button(label, action) {
  const node = tag("button", label);
  node.onclick = action;
  return node;
}

async function request(path, body) {
  const response = await fetch(path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "X-Resume-Editor": "1" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not reach the local editor.");
  return result;
}

function notify(error) {
  warning.hidden = !error;
  warning.textContent = error?.message || "";
}

async function preview() {
  const current = revision;
  try {
    const { html } = await request("/preview", { profile });
    if (revision !== current) return;
    frame.srcdoc = html;
    notify();
    save.disabled = !dirty;
    statusLine.textContent = dirty ? "Unsaved changes" : "Saved locally";
  } catch (error) {
    if (revision !== current) return;
    notify(error);
    statusLine.textContent = "Check your details";
    save.disabled = true;
  }
}

function changed() {
  revision++;
  dirty = true;
  $("#gallery").hidden = true;
  save.disabled = true;
  statusLine.textContent = "Updating preview…";
  clearTimeout(timer);
  timer = setTimeout(preview, 300);
}

save.onclick = async () => {
  save.disabled = true;
  $("#panel").inert = true;
  statusLine.textContent = "Saving…";
  try {
    const result = await request("/save", { profile, original: data.source });
    data.source = result.source;
    dirty = false;
    $("#gallery").hidden = false;
    notify();
    statusLine.textContent = "Saved locally";
  } catch (error) {
    notify(error);
    statusLine.textContent = "Save failed";
    save.disabled = false;
  } finally {
    $("#panel").inert = false;
  }
};
window.onbeforeunload = event => {
  if (dirty) event.preventDefault();
};

const names = {
  name: "Full name", role: "Job title", specialty: "Specialty", summary: "Summary",
  description: "Description", locale: "CV language", photo: "Photo file",
  calendar: "Activity file", design: "Template", color: "Palette",
  school: "School and year", tech: "Technologies", url: "Link", headingId: "Heading ID",
  id: "ID", logo: "Logo file", items: "Entries", skills: "Skill groups",
};
const title = key => names[key] || key[0].toUpperCase() + key.slice(1);
const singular = { contacts: "contact", highlights: "highlight", skills: "group", sections: "section", items: "entry" };

function techField(record, options) {
  const group = tag("div");
  group.className = "stack";
  function draw() {
    const list = record.tech || [];
    const select = tag("select");
    select.setAttribute("aria-label", "Add technology");
    select.add(new Option("Add technology…", ""));
    for (const key of options) {
      if (!list.includes(key)) select.add(new Option(key, key));
    }
    const chips = tag("div");
    chips.className = "chips";
    list.forEach((key, index) => {
      const chip = button(key + " ×", () => {
        list.splice(index, 1);
        draw();
        changed();
      });
      chip.setAttribute("aria-label", "Remove " + key);
      chips.append(chip);
    });
    select.onchange = () => {
      if (!select.value) return;
      record.tech = [...list, select.value];
      draw();
      changed();
    };
    group.replaceChildren(tag("h3", "Technologies"), chips, select);
  }
  draw();
  return group;
}

function field(record, rule, key) {
  const spec = rule.properties[key];
  if (key === "tech") return techField(record, spec.items.enum);
  if (spec.items) return collection(record, key, spec.items);
  const required = rule.required.includes(key);
  const label = tag("label", title(key) + (required ? " *" : ""));
  const multiline = key === "summary" || key === "description" || key === "achievements";
  const input = tag(spec.enum ? "select" : multiline ? "textarea" : "input");
  if (spec.enum) {
    const defaults = { locale: "Spanish (default)", design: "Classic (default)", color: "Template default" };
    input.add(new Option(defaults[key] || "None", ""));
    for (const value of spec.enum) {
      const display = key === "design" ? data.designs[value].title.en :
        key === "color" ? data.colorTitles[value].en :
        key === "locale" ? (value === "es" ? "Spanish" : "English") : value;
      input.add(new Option(display, value));
    }
  }
  input.required = required;
  input.name = key;
  input.value = record[key] ?? "";
  input.oninput = () => {
    if (input.value || required) record[key] = input.value;
    else delete record[key];
    changed();
  };
  label.append(input);
  return label;
}

function collection(parent, key, rule) {
  const box = tag("div");
  box.className = "stack";
  const list = parent[key] || [];
  function draw(focus) {
    const head = tag("div");
    head.className = "collection";
    head.append(tag("h2", title(key)), button("+ Add " + singular[key], () => {
      const value = {};
      for (const name of rule.required) value[name] = rule.properties[name].items ? [] : "";
      parent[key] = list;
      list.push(value);
      draw(value);
      changed();
    }));
    box.replaceChildren(head);
    list.forEach((item, index) => {
      const details = tag("details");
      const summary = tag("summary");
      const body = tag("div");
      body.className = "stack";
      const rename = () => {
        summary.textContent = item.company || item.title || item.text || item.label || "New " + singular[key];
      };
      rename();
      body.oninput = rename;
      const keys = Object.keys(rule.properties);
      for (const name of [...rule.required, ...keys.filter(k => !rule.required.includes(k))]) {
        if (name !== "items") body.append(field(item, rule, name));
      }
      if (keys.includes("items")) body.append(field(item, rule, "items"));
      const actions = tag("div");
      actions.className = "actions";
      for (const step of [-1, 1]) {
        const move = button(step === -1 ? "Move up" : "Move down", () => {
          list.splice(index, 1);
          list.splice(index + step, 0, item);
          draw(item);
          changed();
        });
        move.disabled = !list[index + step];
        actions.append(move);
      }
      actions.append(button("Remove", () => {
        if (!confirm("Remove this " + singular[key] + "?")) return;
        list.splice(index, 1);
        draw();
        changed();
      }));
      body.append(actions);
      details.append(summary, body);
      details.open = item === focus;
      box.append(details);
      if (details.open) details.querySelector("input,textarea,select")?.focus();
    });
  }
  draw();
  return box;
}

function show(tab) {
  const fields = (...names) => names.map(key => field(profile, data.schema, key));
  const pair = (...names) => {
    const div = tag("div");
    div.className = "pair";
    div.append(...fields(...names));
    return div;
  };
  const help = text => {
    const p = tag("p", text);
    p.className = "help";
    return p;
  };
  if (tab === "profile") {
    form.replaceChildren(tag("h2", "Personal details"), ...fields("name", "role", "specialty", "summary"),
      tag("h2", "Appearance"), pair("design", "color"), ...fields("locale"),
      tag("h2", "Local files"), help("Use paths relative to your profile. Leave the photo blank for initials."),
      data.markdown ? fields("photo")[0] : pair("photo", "calendar"), ...fields("description"));
  } else if (tab === "sidebar") {
    form.replaceChildren(...fields("contacts", "highlights", "skills"), tag("h2", "Background"),
      ...fields("education", "school", "languages"));
  } else {
    form.replaceChildren(...fields("sections"),
      help("Use a unique lowercase ID for each section. Only sections with entries appear in your CV."));
  }
  $("#panel").scrollTop = 0;
  for (const button of document.querySelectorAll("nav button")) {
    button.setAttribute("aria-pressed", button.dataset.tab === tab);
  }
}

function size() {
  const { width, height } = $("#viewport").getBoundingClientRect();
  const mobile = $("#mode").getAttribute("aria-pressed") === "true";
  const base = mobile ? 390 : 880;
  const scale = Math.min(1, width / base, mobile ? 1 : height / 1190);
  if (!scale) return;
  frame.style.width = base + "px";
  frame.style.height = height / scale + "px";
  frame.style.left = (width - base * scale) / 2 + "px";
  frame.style.transform = "scale(" + scale + ")";
}

async function start() {
  data = await request("/profile");
  profile = data.profile;
  for (const button of document.querySelectorAll("nav button")) button.onclick = () => show(button.dataset.tab);
  $("#mode").onclick = event => {
    const node = event.currentTarget;
    node.setAttribute("aria-pressed", node.getAttribute("aria-pressed") !== "true");
    size();
  };
  new ResizeObserver(size).observe($("#viewport"));
  show("profile");
  await preview();
}
start().catch(error => {
  notify(error);
  statusLine.textContent = "Check your profile";
});
