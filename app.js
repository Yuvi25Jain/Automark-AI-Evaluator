// ==================== APPLICATION STATE ====================
const state = {
  teacher: null,
  blindGrading: true,
  filterMode: "enhanced",
  uploadedImage: null,
  rubric: [
    { id: 1, title: "Identify given initial velocity (u), acceleration (a), and time (t)", model: "u = 0 m/s, a = 4 m/s², t = 5 s", max: 2 },
    { id: 2, title: "State correct equation of motion", model: "s = ut + ½at²", max: 3 },
    { id: 3, title: "Substitute values accurately", model: "s = (0)(5) + ½(4)(5)²", max: 2 },
    { id: 4, title: "Compute final distance with proper SI unit", model: "s = 50 m", max: 3 }
  ],
  records: [
    {
      id: "REC-103",
      rollNo: "2027-PHY-108",
      studentName: "Riya Kulkarni",
      subject: "Physics — Kinematics & Motion",
      evaluatedAt: "Dec 1, 2026 • 09:15 AM",
      isLatest: false,
      flagged: true,
      steps: [
        { title: "Identify given values (u, a, t)", model: "u = 0 m/s, a = 4 m/s², t = 5 s", student: "u = 0, a = 4 m/s², t = 5s", awarded: 2, max: 2, note: "All given values correctly identified." },
        { title: "State correct equation of motion", model: "s = ut + ½at²", student: "s = ut + 1/2 at²", awarded: 3, max: 3, note: "Exact formula stated." },
        { title: "Substitute values accurately", model: "s = (0)(5) + ½(4)(5)²", student: "s = 0 + 0.5 × 4 × 25", awarded: 2, max: 2, note: "Substitution is accurate." },
        { title: "Compute final distance with unit", model: "s = 50 m", student: "s = 50 (unit unclear)", awarded: 2, max: 3, note: "Numerical answer is right, 1 mark deducted for missing SI unit 'm'." }
      ]
    },
    {
      id: "REC-102",
      rollNo: "2027-PHY-042",
      studentName: "Kabir Malhotra",
      subject: "Physics — Kinematics & Motion",
      evaluatedAt: "Nov 30, 2026 • 04:40 PM",
      isLatest: false,
      flagged: false,
      steps: [
        { title: "Identify given values (u, a, t)", model: "u = 0 m/s, a = 4 m/s², t = 5 s", student: "u = 0 m/s, a = 4 m/s², t = 5 s", awarded: 2, max: 2, note: "Complete and clear." },
        { title: "State correct equation of motion", model: "s = ut + ½at²", student: "s = ut + ½at²", awarded: 3, max: 3, note: "Correct equation." },
        { title: "Substitute values accurately", model: "s = (0)(5) + ½(4)(5)²", student: "s = 0 + ½(4)(25)", awarded: 2, max: 2, note: "Accurate substitution." },
        { title: "Compute final distance with unit", model: "s = 50 m", student: "s = 50 m", awarded: 3, max: 3, note: "Full marks awarded." }
      ]
    }
  ],
  activeRecordId: "REC-103"
};

const PIPELINE_STAGES = [
  { title: "1. Anonymous Script Prep", desc: "Masking student identity & loading answer key" },
  { title: "2. Scan Clarity Enhancement", desc: "Straightening page & sharpening handwriting contrast" },
  { title: "3. Handwriting & Print Reader", desc: "Transcribing written steps by question number" },
  { title: "4. Meaning & Concept Check", desc: "Comparing student explanation with model key" },
  { title: "5. Step-by-Step Math Check", desc: "Verifying algebraic equations & final units" },
  { title: "6. Confidence & Report Sync", desc: "Saving score to Teacher Panel & building PDF" }
];

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  initAuth();
  initNavigation();
  renderRubricEditor();
  drawSampleScan();
  initEvaluationControls();
  renderAdminPanel();
  renderReport(getActiveRecord());
});

// ==================== 1. TEACHER LOGIN SYSTEM ====================
function initAuth() {
  const savedUser = localStorage.getItem("automark_teacher");
  if (savedUser) {
    loginTeacher(JSON.parse(savedUser));
  }

  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("teacher-email").value.trim();
    const pass = document.getElementById("teacher-password").value.trim();
    if (!email || pass.length < 4) {
      document.getElementById("login-error").classList.remove("hidden");
      return;
    }
    document.getElementById("login-error").classList.add("hidden");
    const displayName = email.split("@")[0].replace(".", " ").replace(/\b\w/g, (c) => c.toUpperCase());
    loginTeacher({ name: `Prof. ${displayName}`, email });
  });

  document.getElementById("demo-login-btn").addEventListener("click", () => {
    loginTeacher({ name: "Prof. Meera Sharma", email: "meera.sharma@school.edu" });
  });

  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("automark_teacher");
    state.teacher = null;
    document.getElementById("app-view").classList.add("hidden");
    document.getElementById("login-view").classList.remove("hidden");
  });
}

function loginTeacher(teacher) {
  state.teacher = teacher;
  localStorage.setItem("automark_teacher", JSON.stringify(teacher));
  document.getElementById("teacher-name-display").textContent = teacher.name;
  document.getElementById("login-view").classList.add("hidden");
  document.getElementById("app-view").classList.remove("hidden");
}

// ==================== 2. NAVIGATION ====================
function initNavigation() {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
}

// ==================== 3. RUBRIC & SCAN PREVIEW ====================
function renderRubricEditor() {
  const container = document.getElementById("rubric-list");
  container.innerHTML = "";

  state.rubric.forEach((step, idx) => {
    const row = document.createElement("div");
    row.className = "rubric-item";
    row.innerHTML = `
      <input type="text" value="${step.title}" data-idx="${idx}" class="rubric-title-input" placeholder="Step description" />
      <input type="number" min="0.5" step="0.5" value="${step.max}" data-idx="${idx}" class="rubric-max-input" title="Max Marks" />
      <button type="button" class="btn btn-ghost btn-sm remove-step-btn" data-idx="${idx}" title="Remove step">✕</button>
    `;
    container.appendChild(row);
  });

  updateTotalMaxDisplay();

  container.querySelectorAll(".rubric-title-input").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      state.rubric[e.target.dataset.idx].title = e.target.value;
    });
  });

  container.querySelectorAll(".rubric-max-input").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      state.rubric[e.target.dataset.idx].max = Math.max(0.5, parseFloat(e.target.value) || 1);
      updateTotalMaxDisplay();
    });
  });

  container.querySelectorAll(".remove-step-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (state.rubric.length > 1) {
        state.rubric.splice(Number(e.target.dataset.idx), 1);
        renderRubricEditor();
      }
    });
  });
}

function updateTotalMaxDisplay() {
  const total = state.rubric.reduce((sum, s) => sum + Number(s.max), 0);
  document.getElementById("max-marks-display").value = total;
}

function initEvaluationControls() {
  document.getElementById("blind-grading-toggle").addEventListener("change", (e) => {
    state.blindGrading = e.target.checked;
    drawSampleScan();
    renderReport(getActiveRecord());
  });

  document.getElementById("add-step-btn").addEventListener("click", () => {
    state.rubric.push({
      id: Date.now(),
      title: `Step ${state.rubric.length + 1}: Verification & reasoning`,
      model: "Valid derivation step",
      max: 2
    });
    renderRubricEditor();
  });

  document.getElementById("answer-key-upload").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      document.getElementById("key-file-status").textContent = `Uploaded Key: ${file.name} (Step-wise guide ready)`;
    }
  });

  const dropZone = document.getElementById("drop-zone");
  const sheetInput = document.getElementById("sheet-upload");
  dropZone.addEventListener("click", () => sheetInput.click());
  sheetInput.addEventListener("change", (e) => handleSheetUpload(e.target.files[0]));

  document.getElementById("load-sample-btn").addEventListener("click", () => {
    state.uploadedImage = null;
    document.getElementById("roll-number-input").value = "2027-PHY-119";
    document.getElementById("student-name-input").value = "Ananya Deshmukh";
    drawSampleScan();
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.filterMode = btn.dataset.filter;
      drawSampleScan();
    });
  });

  document.getElementById("run-evaluation-btn").addEventListener("click", runAutomatedEvaluation);
  document.getElementById("download-pdf-btn").addEventListener("click", () => downloadStudentPDF(getActiveRecord()));
  document.getElementById("approve-marks-btn").addEventListener("click", () => {
    const rec = getActiveRecord();
    rec.flagged = false;
    renderReport(rec);
    renderAdminPanel();
  });

  document.getElementById("admin-search").addEventListener("input", renderAdminPanel);
  document.getElementById("export-csv-btn").addEventListener("click", exportGradebookCSV);
}

function handleSheetUpload(file) {
  if (!file) return;
  if (file.type.startsWith("image/")) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        state.uploadedImage = img;
        drawSampleScan();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  } else {
    state.uploadedImage = null;
    drawSampleScan(file.name);
  }
}

function drawSampleScan(customFileName = null) {
  const canvas = document.getElementById("scan-canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.uploadedImage) {
    ctx.filter = state.filterMode === "enhanced" ? "contrast(135%) grayscale(100%)" : "none";
    ctx.drawImage(state.uploadedImage, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";
    return;
  }

  // Simulated handwritten answer sheet preview
  ctx.fillStyle = state.filterMode === "enhanced" ? "#ffffff" : "#f3efe6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ruled notebook lines
  ctx.strokeStyle = state.filterMode === "enhanced" ? "#e2e8f0" : "#cbd5e1";
  for (let y = 38; y < canvas.height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(canvas.width - 20, y);
    ctx.stroke();
  }

  const rollNo = document.getElementById("roll-number-input").value || "2027-PHY-114";
  const studentName = document.getElementById("student-name-input").value || "Student";

  ctx.fillStyle = "#1e293b";
  ctx.font = "600 13px Inter, sans-serif";
  ctx.fillText(`Roll No: ${rollNo}`, 24, 26);

  if (state.blindGrading) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(240, 12, 190, 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("NAME HIDDEN (BLIND MODE)", 252, 26);
  } else {
    ctx.fillText(`Name: ${studentName}`, 240, 26);
  }

  ctx.fillStyle = state.filterMode === "enhanced" ? "#0f172a" : "#475569";
  ctx.font = "italic 14px Georgia, serif";
  const lines = customFileName
    ? [`Uploaded Document: ${customFileName}`, "Q1. Given: u = 0 m/s, a = 4 m/s², t = 5 s", "Formula: s = ut + 1/2 at²", "s = 0 + 0.5 * 4 * 25 = 50 m"]
    : [
        "Q1. Given: initial velocity u = 0 m/s, a = 4 m/s², t = 5 s",
        "Using equation of motion:  s = ut + ½ at²",
        "Substituting values:  s = (0)(5) + ½ (4)(5)² = 2 × 25",
        "Final Answer:  Distance s = 50 m"
      ];

  lines.forEach((line, i) => {
    ctx.fillText(line, 28, 62 + i * 28);
  });
}

// ==================== 4. GUIDED 6-STAGE EVALUATION ====================
async function runAutomatedEvaluation() {
  const btn = document.getElementById("run-evaluation-btn");
  const card = document.getElementById("pipeline-card");
  const grid = document.getElementById("pipeline-steps");
  const badge = document.getElementById("pipeline-status-badge");

  btn.disabled = true;
  card.classList.remove("hidden");
  badge.textContent = "Evaluating...";
  badge.className = "badge badge-info";

  grid.innerHTML = PIPELINE_STAGES.map(
    (st, i) => `
      <div class="step-box" id="stage-box-${i}">
        <div class="step-title">${st.title}</div>
        <div class="step-desc">${st.desc}</div>
      </div>
    `
  ).join("");

  for (let i = 0; i < PIPELINE_STAGES.length; i++) {
    const box = document.getElementById(`stage-box-${i}`);
    box.classList.add("active");
    await new Promise((r) => setTimeout(r, 380));
    box.classList.remove("active");
    box.classList.add("done");
  }

  badge.textContent = "Evaluation Complete";
  badge.className = "badge badge-success";

  // Create new synchronized record and prepend as Latest in Admin Panel
  const rollNo = document.getElementById("roll-number-input").value.trim() || "2027-PHY-120";
  const studentName = document.getElementById("student-name-input").value.trim() || "New Student";
  const subject = document.getElementById("subject-input").value.trim() || "Physics Exam";

  state.records.forEach((r) => (r.isLatest = false));

  const evaluatedSteps = state.rubric.map((r, index) => {
    const isLast = index === state.rubric.length - 1;
    const awarded = isLast && r.max >= 2 ? r.max - 0.5 : r.max;
    return {
      title: r.title,
      model: r.model || "Expected standard derivation",
      student: isLast ? "s = 50 m (minor step skipped)" : r.model || "Matched model step",
      awarded,
      max: Number(r.max),
      note: awarded === Number(r.max)
        ? "Full marks awarded — step matches marking scheme."
        : "0.5 mark deducted for skipping intermediate simplification step."
    };
  });

  const newRecord = {
    id: `REC-${Date.now()}`,
    rollNo,
    studentName,
    subject,
    evaluatedAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    isLatest: true,
    flagged: false,
    steps: evaluatedSteps
  };

  state.records.unshift(newRecord);
  state.activeRecordId = newRecord.id;

  btn.disabled = false;
  renderAdminPanel();
  renderReport(newRecord);
  switchTab("report");
}

// ==================== 5. STUDENT REPORT & MANUAL OVERRIDE ====================
function getActiveRecord() {
  return state.records.find((r) => r.id === state.activeRecordId) || state.records[0];
}

function getRecordTotals(rec) {
  const awarded = rec.steps.reduce((s, st) => s + Number(st.awarded), 0);
  const max = rec.steps.reduce((s, st) => s + Number(st.max), 0);
  const percent = max > 0 ? Math.round((awarded / max) * 100) : 0;
  return { awarded, max, percent };
}

function renderReport(rec) {
  if (!rec) return;
  const { awarded, max, percent } = getRecordTotals(rec);

  document.getElementById("report-subject").textContent = rec.subject;
  document.getElementById("report-student-heading").textContent = state.blindGrading
    ? `Roll No: ${rec.rollNo} (Anonymous Mode)`
    : `Roll No: ${rec.rollNo} — ${rec.studentName}`;
  document.getElementById("report-date").textContent = `Evaluated: ${rec.evaluatedAt}`;
  document.getElementById("report-score").textContent = awarded;
  document.getElementById("report-max").textContent = max;
  document.getElementById("report-percent").textContent = `${percent}% • ${percent >= 75 ? "Distinction" : percent >= 50 ? "Pass" : "Needs Practice"}`;

  const banner = document.getElementById("review-flag-banner");
  banner.classList.toggle("hidden", !rec.flagged);

  const list = document.getElementById("report-breakdown");
  list.innerHTML = "";

  rec.steps.forEach((step, idx) => {
    const item = document.createElement("div");
    item.className = "breakdown-item";
    item.innerHTML = `
      <div class="breakdown-header">
        <strong>Step ${idx + 1}: ${step.title}</strong>
        <div class="mark-controls">
          <button type="button" class="step-btn" data-action="dec" data-idx="${idx}">-</button>
          <span class="badge badge-soft">${step.awarded} / ${step.max} Marks</span>
          <button type="button" class="step-btn" data-action="inc" data-idx="${idx}">+</button>
        </div>
      </div>
      <div class="answer-compare">
        <div><strong>Student Answer:</strong><br/>${step.student}</div>
        <div><strong>Model Key:</strong><br/>${step.model}</div>
      </div>
      <p class="feedback-note"><strong>Feedback:</strong> ${step.note}</p>
    `;
    list.appendChild(item);
  });

  // Teacher mark override buttons synchronized with Admin Panel
  list.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = Number(e.target.dataset.idx);
      const step = rec.steps[idx];
      if (e.target.dataset.action === "inc") {
        step.awarded = Math.min(step.max, Number((step.awarded + 0.5).toFixed(1)));
      } else {
        step.awarded = Math.max(0, Number((step.awarded - 0.5).toFixed(1)));
      }
      step.note = `Verified & updated by ${state.teacher ? state.teacher.name : "Teacher"}.`;
      renderReport(rec);
      renderAdminPanel();
    });
  });
}

// ==================== 6. DOWNLOADABLE PDF REPORT ====================
function downloadStudentPDF(rec) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const { awarded, max, percent } = getRecordTotals(rec);

  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("AutoMark — Student Evaluation Report", 14, 20);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Subject: ${rec.subject}`, 14, 44);
  doc.text(`Roll Number: ${rec.rollNo}`, 14, 52);
  doc.text(`Student Name: ${rec.studentName}`, 14, 60);
  doc.text(`Evaluated On: ${rec.evaluatedAt}`, 14, 68);

  doc.setFillColor(239, 246, 255);
  doc.rect(14, 76, 182, 16, "F");
  doc.setFontSize(13);
  doc.setTextColor(37, 99, 235);
  doc.text(`Total Score: ${awarded} / ${max} (${percent}%)`, 20, 86);

  let y = 104;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text("Step-Wise Marking Breakdown & Feedback", 14, y);
  y += 10;

  rec.steps.forEach((step, i) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(10.5);
    doc.setFont(undefined, "bold");
    doc.text(`Step ${i + 1}: ${step.title}  [${step.awarded}/${step.max} Marks]`, 14, y);
    y += 6;
    doc.setFont(undefined, "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(`Student Response: ${step.student}`, 18, y);
    y += 6;
    doc.text(`Feedback: ${step.note}`, 18, y);
    y += 10;
    doc.setTextColor(15, 23, 42);
  });

  doc.save(`AutoMark_Report_${rec.rollNo}.pdf`);
}

// ==================== 7. SYNCHRONIZED TEACHER ADMIN PANEL ====================
function renderAdminPanel() {
  const query = (document.getElementById("admin-search").value || "").toLowerCase();
  const filtered = state.records.filter(
    (r) =>
      r.rollNo.toLowerCase().includes(query) ||
      r.studentName.toLowerCase().includes(query) ||
      r.subject.toLowerCase().includes(query)
  );

  document.getElementById("admin-count-badge").textContent = state.records.length;
  document.getElementById("stat-total-students").textContent = state.records.length;

  const avgPercent = state.records.length
    ? Math.round(state.records.reduce((sum, r) => sum + getRecordTotals(r).percent, 0) / state.records.length)
    : 0;
  document.getElementById("stat-avg-score").textContent = `${avgPercent}%`;
  document.getElementById("stat-flagged-count").textContent = state.records.filter((r) => r.flagged).length;

  const 