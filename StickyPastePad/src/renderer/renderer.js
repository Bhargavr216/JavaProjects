const els = {
  pinBtn: document.getElementById("pinBtn"),
  rows: document.getElementById("rows")
};

const data = [
  { name: "Bhargav", number: "325700069048" },
  { name: "Akash", number: "847673224049" },
  { name: "Kalyan", number: "725689504402" },
  { name: "Priyatham", number: "989601425145" },
  { name: "Gopi", number: "239915711573" },
  { name: "Hemanth", number: "640559523683" },
  { name: "Tejesh", number: "739581691868" }
];

let pinned = true;

async function pasteNumber(number) {
  if (!pinned) {
    return;
  }
  try {
    await window.stickyApi.paste(number);
  } catch {
    // ignore (minimal UI)
  }
}

function setPinnedUi(nextPinned) {
  pinned = !!nextPinned;
  els.pinBtn.setAttribute("aria-pressed", pinned ? "true" : "false");
  els.pinBtn.textContent = pinned ? "Pinned" : "Unpinned";
}

async function togglePinned() {
  try {
    const next = await window.stickyApi.setPinned(!pinned);
    setPinnedUi(next.pinned);
  } catch {
    // ignore (minimal UI)
  }
}

function renderTable() {
  els.rows.innerHTML = "";
  for (const row of data) {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.className = "nameCell clickable";
    tdName.tabIndex = 0;
    tdName.textContent = row.name;
    tdName.title = "Click to paste";
    tdName.addEventListener("click", () => pasteNumber(row.number));
    tdName.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pasteNumber(row.number);
      }
    });

    const tdNum = document.createElement("td");
    tdNum.className = "numCell clickable";
    tdNum.tabIndex = 0;
    tdNum.textContent = row.number;
    tdNum.title = "Click to paste";
    tdNum.addEventListener("click", () => pasteNumber(row.number));
    tdNum.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pasteNumber(row.number);
      }
    });

    const tdAct = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "actBtn";
    btn.type = "button";
    btn.textContent = "Paste";
    btn.addEventListener("click", () => pasteNumber(row.number));
    tdAct.appendChild(btn);

    tr.appendChild(tdName);
    tr.appendChild(tdNum);
    tr.appendChild(tdAct);
    els.rows.appendChild(tr);
  }
}

function wireEvents() {
  els.pinBtn.addEventListener("click", togglePinned);
}

async function boot() {
  wireEvents();
  try {
    const data = await window.stickyApi.load();
    setPinnedUi(data?.settings?.pinned ?? true);
    renderTable();
  } catch {
    // ignore (minimal UI)
  }
}

boot();
