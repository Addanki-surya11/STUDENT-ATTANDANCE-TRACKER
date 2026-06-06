const STORAGE_KEY = "student-attendance-basic";

const demoStudents = [
  { id: 1, name: "Aarav Patel", status: "present" },
  { id: 2, name: "Meera Shah", status: "absent" },
  { id: 3, name: "Rohan Das", status: "" },
];

let students = loadStudents();

const studentForm = document.getElementById("studentForm");
const studentNameInput = document.getElementById("studentName");
const studentTable = document.getElementById("studentTable");
const resetBtn = document.getElementById("resetBtn");
const totalCount = document.getElementById("totalCount");
const presentCount = document.getElementById("presentCount");
const absentCount = document.getElementById("absentCount");
const attendanceRate = document.getElementById("attendanceRate");

function loadStudents() {
  const savedStudents = localStorage.getItem(STORAGE_KEY);
  if (!savedStudents) {
    return demoStudents;
  }

  try {
    const parsedStudents = JSON.parse(savedStudents);
    return Array.isArray(parsedStudents) ? parsedStudents : demoStudents;
  } catch {
    return demoStudents;
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function updateSummary() {
  const total = students.length;
  const present = students.filter((student) => student.status === "present").length;
  const absent = students.filter((student) => student.status === "absent").length;
  const rate = total ? Math.round((present / total) * 100) : 0;

  totalCount.textContent = total;
  presentCount.textContent = present;
  absentCount.textContent = absent;
  attendanceRate.textContent = `${rate}%`;
}

function renderStudents() {
  studentTable.innerHTML = "";

  if (students.length === 0) {
    studentTable.innerHTML = `
      <tr>
        <td colspan="5">No students added yet.</td>
      </tr>
    `;
    updateSummary();
    return;
  }

  students.forEach((student) => {
    const row = document.createElement("tr");
    const statusClass = student.status === "present"
      ? "status-present"
      : student.status === "absent"
        ? "status-absent"
        : "status-none";
    const statusLabel = student.status ? student.status : "Not marked";

    row.innerHTML = `
      <td>${student.name}</td>
      <td><button class="mark-btn" type="button" data-action="present" data-id="${student.id}">Present</button></td>
      <td><button class="mark-btn" type="button" data-action="absent" data-id="${student.id}">Absent</button></td>
      <td><span class="status-pill ${statusClass}">${statusLabel}</span></td>
      <td>
        <button class="remove-btn" type="button" data-action="remove" data-id="${student.id}">Remove</button>
      </td>
    `;

    studentTable.appendChild(row);
  });

  updateSummary();
}

function addStudent(name) {
  const newStudent = {
    id: Date.now(),
    name,
    status: "",
  };

  students = [...students, newStudent];
  saveStudents();
  renderStudents();
}

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const studentName = studentNameInput.value.trim();

  if (!studentName) {
    return;
  }

  addStudent(studentName);
  studentNameInput.value = "";
  studentNameInput.focus();
});

studentTable.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const studentId = Number(button.dataset.id);
  const action = button.dataset.action;

  students = students
    .map((student) => {
      if (student.id !== studentId) {
        return student;
      }

      if (action === "remove") {
        return null;
      }

      return {
        ...student,
        status: action,
      };
    })
    .filter(Boolean);

  saveStudents();
  renderStudents();
});

resetBtn.addEventListener("click", () => {
  students = demoStudents;
  saveStudents();
  renderStudents();
});

renderStudents();
