let notes = [];
let editingIndex = null;

// Load saved data
chrome.storage.sync.get(["notes", "theme"], (result) => {
  notes = result.notes || [];
  renderList();

  // Load theme
  if (result.theme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  }
});

// DOM references
const notesList = document.getElementById("notesList");
const addNote = document.getElementById("addNote");
const search = document.getElementById("search");
const editorContainer = document.getElementById("editorContainer");
const editor = document.getElementById("editor");
const saveNote = document.getElementById("saveNote");
const back = document.getElementById("back");
const timestampLabel = document.getElementById("timestamp");
const themeToggle = document.getElementById("themeToggle");

// ===== Render Notes List =====
function renderList(filter = "") {
  notesList.innerHTML = "";

  notes
    .filter(n => n.text.toLowerCase().includes(filter.toLowerCase()))
    .forEach((note, i) => {
      const div = document.createElement("div");
      div.textContent = note.text.substring(0, 30) || "New note";
      div.addEventListener("click", () => openEditor(i));
      notesList.appendChild(div);
    });
}

// ===== Add New Note =====
addNote.addEventListener("click", () => {
  openEditor(null);
});

// ===== Open Editor =====
function openEditor(index) {
  editingIndex = index;

  if (index !== null) {
    editor.value = notes[index].text;
    timestampLabel.textContent = "Last edited: " + notes[index].updated;
  } else {
    editor.value = "";
    timestampLabel.textContent = "";
  }

  editorContainer.classList.remove("hidden");
  notesList.style.display = "none";
  addNote.style.display = "none";
  search.style.display = "none";
}

// ===== Save Note =====
saveNote.addEventListener("click", () => {
  const text = editor.value;
  const updated = new Date().toLocaleString();

  if (editingIndex === null) {
    notes.push({ text, updated });
  } else {
    notes[editingIndex] = { text, updated };
  }

  chrome.storage.sync.set({ notes });
  renderList();
  backToList();
});

// ===== Go Back to list =====
back.addEventListener("click", backToList);

function backToList() {
  editorContainer.classList.add("hidden");
  notesList.style.display = "block";
  addNote.style.display = "block";
  search.style.display = "block";
}

// ===== Search Notes =====
search.addEventListener("input", () => renderList(search.value));

// ===== Theme Toggle =====
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");

  themeToggle.textContent = isDark ? "☀️" : "🌙";

  chrome.storage.sync.set({ theme: isDark ? "dark" : "light" });
});