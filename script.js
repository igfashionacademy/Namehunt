const alphabet = "abcdefghijklmnopqrstuvwxyz";
const numbers = "0123456789";

const lengthInput = document.querySelector("#length");
const charsetInput = document.querySelector("#charset");
const startsInput = document.querySelector("#starts");
const searchInput = document.querySelector("#search");
const list = document.querySelector("#username-list");
const total = document.querySelector("#total");
const shown = document.querySelector("#shown");
const error = document.querySelector("#error");
const copied = document.querySelector("#copied");

let usernames = [];

function getCharacters() {
  if (charsetInput.value === "numbers") return numbers;
  if (charsetInput.value === "lettersnumbers") return alphabet + numbers;
  return alphabet;
}

function generateUsernames() {
  error.textContent = "";
  copied.textContent = "";

  const chars = getCharacters();
  const length = Number(lengthInput.value);
  const starts = [...new Set([...startsInput.value.toLowerCase()].filter(char => chars.includes(char)))];

  if (startsInput.value.trim() && starts.length === 0) {
    error.textContent = "Enter at least one valid starting character for the selected character set.";
    return;
  }

  const firstCharacters = starts.length ? starts : [...chars];
  const remainingLength = length - 1;
  const results = [];

  function build(prefix, remaining) {
    if (remaining === 0) {
      results.push(prefix);
      return;
    }
    for (const char of chars) build(prefix + char, remaining - 1);
  }

  for (const first of firstCharacters) build(first, remainingLength);

  usernames = results;
  searchInput.value = "";
  render();
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = usernames.filter(name => name.includes(query));

  total.textContent = usernames.length.toLocaleString();
  shown.textContent = `Showing ${filtered.length.toLocaleString()} of ${usernames.length.toLocaleString()} usernames`;
  list.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No usernames match that filter.";
    list.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const name of filtered) {
    const item = document.createElement("div");
    item.className = "username";

    const label = document.createElement("span");
    label.textContent = name;

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.textContent = "⧉";
    copyButton.title = `Copy ${name}`;
    copyButton.setAttribute("aria-label", `Copy ${name}`);
    copyButton.addEventListener("click", async () => {
      await copyText(name);
      copied.textContent = `Copied ${name}`;
    });

    item.append(label, copyButton);
    fragment.append(item);
  }
  list.append(fragment);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = value;
    document.body.append(temporary);
    temporary.select();
    document.execCommand("copy");
    temporary.remove();
  }
}

document.querySelector("#generate").addEventListener("click", generateUsernames);
document.querySelector("#reset").addEventListener("click", () => {
  lengthInput.value = "3";
  charsetInput.value = "letters";
  startsInput.value = "";
  searchInput.value = "";
  generateUsernames();
});
searchInput.addEventListener("input", render);

document.querySelector("#copy").addEventListener("click", async () => {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = usernames.filter(name => name.includes(query));
  await copyText(filtered.join("\n"));
  copied.textContent = `Copied ${filtered.length.toLocaleString()} usernames`;
});

document.querySelector("#download").addEventListener("click", () => {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = usernames.filter(name => name.includes(query));
  const blob = new Blob([filtered.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "usernames.txt";
  anchor.click();
  URL.revokeObjectURL(url);
});

generateUsernames();
