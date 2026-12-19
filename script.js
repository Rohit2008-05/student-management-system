// ---------- 1. Grab elements from the page ----------
const form = document.getElementById("student-form");
const list = document.getElementById("student-list");
const searchBox = document.getElementById("search");
const nameInput = document.getElementById("name");
const ageInput = document.getElementById("age");
const courseInput = document.getElementById("course");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const countEl = document.getElementById("count");

// ---------- 2. App data ----------
let students = [];
try {
  students = JSON.parse(localStorage.getItem("students")) || [];
} catch (error) {
  console.error("Could not read saved students:", error);
  students = [];
}
let editingId = null; // null = add mode, a number = editing that student

// ---------- 3. Save to the browser ----------
function saveStudents() {
  localStorage.setItem("students", JSON.stringify(students));
}

// ---------- 4. Helpers ----------
// Makes a coloured circle with the student's first letter.
// The colour is worked out from the name, so each student keeps the same colour.
function makeAvatar(name) {
  const avatar = document.createElement("span");
  avatar.className = "avatar";
  avatar.textContent = name.charAt(0).toUpperCase();

  let sum = 0;
  for (const letter of name) {
    sum += letter.charCodeAt(0);
  }
  const hue = (sum * 37) % 360;
  avatar.style.background = `hsl(${hue}, 70%, 85%)`;

  return avatar;
}

function updateCount() {
  countEl.textContent =
    students.length === 1 ? "1 student" : `${students.length} students`;
}

// ---------- 5. Show students in the table ----------
function renderStudents(filter = "") {
  list.innerHTML = "";
  updateCount();

  const visible = students.filter((s) =>
    s.name.toLowerCase().includes(filter.toLowerCase())
  );

  if (visible.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty-msg";
    cell.textContent =
      students.length === 0
        ? "No students yet. Add the first one above."
        : "No student matches that name.";
    row.appendChild(cell);
    list.appendChild(row);
    return;
  }

  visible.forEach((student) => {
    const row = document.createElement("tr");
    if (student.id === editingId) {
      row.classList.add("editing");
    }

    // Name cell: avatar + name
    const nameCell = document.createElement("td");
    const person = document.createElement("div");
    person.className = "person";
    const nameText = document.createElement("span");
    nameText.textContent = student.name;
    person.append(makeAvatar(student.name), nameText);
    nameCell.appendChild(person);

    // Age cell
    const ageCell = document.createElement("td");
    ageCell.textContent = student.age;

    // Course cell: a small tag
    const courseCell = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = "course-tag";
    tag.textContent = student.course;
    courseCell.appendChild(tag);

    // Action cell: edit + delete
    const actionCell = document.createElement("td");

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    editBtn.addEventListener("click", () => startEdit(student.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", () => deleteStudent(student.id));

    actionCell.append(editBtn, deleteBtn);
    row.append(nameCell, ageCell, courseCell, actionCell);
    list.appendChild(row);
  });
}

// ---------- 6. Add or update a student ----------
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  const name = nameInput.value.trim();
  const age = ageInput.value;
  const course = courseInput.value.trim();

  if (name === "" || course === "") {
    alert("Name and course cannot be empty.");
    return;
  }

  const ageNumber = Number(age);
  if (!Number.isInteger(ageNumber) || ageNumber < 3 || ageNumber > 100) {
    alert("Please enter a valid age between 3 and 100.");
    return;
  }

  if (editingId === null) {
    // ADD mode
    students.push({ id: Date.now(), name, age: ageNumber, course });
  } else {
    // EDIT mode
    students = students.map((s) =>
      s.id === editingId ? { ...s, name, age: ageNumber, course } : s
    );
    cancelEdit();
  }

  saveStudents();
  renderStudents(searchBox.value);
  form.reset();
});

// ---------- 7. Start editing ----------
function startEdit(id) {
  const student = students.find((s) => s.id === id);

  nameInput.value = student.name;
  ageInput.value = student.age;
  courseInput.value = student.course;

  editingId = id;
  submitBtn.textContent = "Update Student";
  cancelBtn.classList.remove("hidden");
  nameInput.focus();
  renderStudents(searchBox.value); // redraw so the row gets highlighted
}

// ---------- 8. Leave edit mode ----------
function cancelEdit() {
  editingId = null;
  submitBtn.textContent = "Add Student";
  cancelBtn.classList.add("hidden");
  renderStudents(searchBox.value); // redraw to remove the highlight
}

cancelBtn.addEventListener("click", function () {
  cancelEdit();
  form.reset();
});

// ---------- 9. Delete a student ----------
function deleteStudent(id) {
  students = students.filter((s) => s.id !== id);

  if (editingId === id) {
    cancelEdit();
    form.reset();
  }

  saveStudents();
  renderStudents(searchBox.value);
}

// ---------- 10. Search as you type ----------
searchBox.addEventListener("input", function () {
  renderStudents(searchBox.value);
});

// ---------- 11. Show students when the page first loads ----------
renderStudents();