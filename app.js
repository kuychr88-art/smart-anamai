const state = {
  page: "dashboard",
  studentQuery: "",
  studentGrade: "ทั้งหมด",
  selectedStudentId: students[0]?.id || "",
  vaccineFilter: "ทั้งหมด",
  showClinicForm: false,
};

const content = document.getElementById("content");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

document.getElementById("school-name").textContent = schoolInfo.name;
document.getElementById("school-term").textContent =
  `ปีการศึกษา ${schoolInfo.academicYear} · ${schoolInfo.term}`;

document.getElementById("open-menu").addEventListener("click", () => {
  sidebar.classList.add("open");
  overlay.hidden = false;
});

document.getElementById("close-menu").addEventListener("click", closeMenu);
overlay.addEventListener("click", closeMenu);

function closeMenu() {
  sidebar.classList.remove("open");
  overlay.hidden = true;
}

document.getElementById("nav").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-page]");
  if (!btn) return;
  state.page = btn.dataset.page;
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.toggle("active", el === btn);
  });
  closeMenu();
  render();
});

document.getElementById("global-search").addEventListener("input", (e) => {
  const q = e.target.value.trim();
  if (!q) return;
  state.page = "students";
  state.studentQuery = q;
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.toggle("active", el.dataset.page === "students");
  });
  render();
});

function pill(label, tone = "neutral") {
  return `<span class="pill pill-${tone}">${label}</span>`;
}

function statusTone(status) {
  if (status === "ปกติ" || status === "ครบแล้ว" || status === "เสร็จสิ้น" || status === "กลับห้องเรียน") {
    return "ok";
  }
  if (
    status === "เฝ้าระวัง" ||
    status === "รอดose" ||
    status === "กำลังดูแล" ||
    status === "กำลังดำเนินการ" ||
    status === "เจ็บป่วย"
  ) {
    return "warn";
  }
  if (
    status === "ต้องติดตาม" ||
    status === "เลยกำหนด" ||
    status === "ส่งต่อ" ||
    status === "อุบัติเหตุ"
  ) {
    return "danger";
  }
  return "info";
}

function pageHeader(title, desc, actionHtml = "") {
  return `
    <div class="page-header">
      <div>
        <h1>${title}</h1>
        <p>${desc}</p>
      </div>
      ${actionHtml}
    </div>
  `;
}

function renderDashboard() {
  const watch = students.filter((s) => s.healthStatus !== "ปกติ");
  const active = screenings.find((s) => s.status === "กำลังดำเนินการ");
  const pct = active
    ? Math.round((active.completed / active.totalStudents) * 100)
    : 0;

  const today = new Date().toLocaleDateString("th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  content.innerHTML = `
    ${pageHeader(
      "ภาพรวมอนามัยโรงเรียน",
      `${schoolInfo.name} · ติดตามสุขภาพนักเรียนแบบเรียลไทม์ วันนี้ ${today}`,
      `<button class="btn btn-primary" data-go="clinic">บันทึกการเข้าห้องพยาบาล →</button>`,
    )}
    <div class="grid grid-4">
      ${statCard("นักเรียนทั้งหมด", dashboardStats.totalStudents, "คน", "👥", "#e8f6f4")}
      ${statCard("เข้าห้องพยาบาลวันนี้", dashboardStats.visitsToday, "ครั้ง", "❤️", "#fff1ea")}
      ${statCard("กลุ่มเฝ้าระวัง", dashboardStats.watchlist, "คน", "⚠️", "#fff6e8")}
      ${statCard("วัคซีนค้างรับ", dashboardStats.pendingVaccines, "รายการ", "💉", "#eaf4f8")}
    </div>

    <div class="grid layout-split" style="margin-top:1.25rem">
      <section class="panel">
        <div class="row-between" style="margin-bottom:1rem">
          <div>
            <h2 style="margin:0;font-family:Prompt,sans-serif;font-size:1.15rem">การเข้าใช้บริการวันนี้</h2>
            <p class="muted" style="margin:0.25rem 0 0">รายการล่าสุดจากห้องพยาบาล</p>
          </div>
          <button class="btn btn-ghost" data-go="clinic" style="padding:0.4rem 0.8rem;font-size:0.85rem">ดูทั้งหมด</button>
        </div>
        ${clinicVisits
          .slice(0, 4)
          .map(
            (v) => `
          <div class="list-item">
            <div>
              <div class="row-between" style="justify-content:flex-start;gap:0.5rem">
                <strong>${v.studentName}</strong>
                <span class="muted small">${v.grade}</span>
              </div>
              <p style="margin:0.35rem 0 0;color:var(--ink-soft);font-size:0.9rem">${v.symptom}</p>
            </div>
            <div class="actions">
              ${pill(v.type, statusTone(v.type))}
              ${pill(v.status, statusTone(v.status))}
              <span class="muted small">${v.time}</span>
            </div>
          </div>
        `,
          )
          .join("")}
      </section>

      <div class="grid">
        <section class="panel">
          <h2 style="margin:0;font-family:Prompt,sans-serif;font-size:1.15rem">ความคืบหน้าการตรวจ</h2>
          ${
            active
              ? `
            <p style="color:var(--ink-soft);font-size:0.9rem">${active.title}</p>
            <div class="row-between" style="margin:0.75rem 0 0.35rem;font-size:0.9rem">
              <span class="muted">เสร็จแล้ว</span>
              <strong>${active.completed}/${active.totalStudents}</strong>
            </div>
            <div class="progress"><span style="width:${pct}%"></span></div>
            <p style="margin-top:0.75rem;font-size:0.9rem;color:var(--ink-soft)">
              พบผลผิดปกติ <strong style="color:var(--coral)">${active.abnormal}</strong> คน
            </p>
          `
              : `<p class="muted">ไม่มีการตรวจที่กำลังดำเนินการ</p>`
          }
        </section>
        <section class="panel">
          <h2 style="margin:0 0 1rem;font-family:Prompt,sans-serif;font-size:1.15rem">นักเรียนที่ต้องติดตาม</h2>
          ${watch
            .map(
              (s) => `
            <div class="list-item">
              <div>
                <strong>${s.firstName} ${s.lastName}</strong>
                <p class="muted small" style="margin:0.2rem 0 0">
                  ${s.grade}/${s.room}
                  ${
                    s.chronicConditions.length
                      ? ` · ${s.chronicConditions.join(", ")}`
                      : s.allergies.length
                        ? ` · แพ้ ${s.allergies.join(", ")}`
                        : ""
                  }
                </p>
              </div>
              ${pill(s.healthStatus, statusTone(s.healthStatus))}
            </div>
          `,
            )
            .join("")}
        </section>
      </div>
    </div>
  `;
}

function statCard(label, value, unit, icon, bg) {
  return `
    <section class="panel">
      <div class="stat-top">
        <div>
          <p class="stat-label">${label}</p>
          <p class="stat-value">${value}<span class="stat-unit">${unit}</span></p>
        </div>
        <div class="stat-icon" style="background:${bg}">${icon}</div>
      </div>
    </section>
  `;
}

function renderStudents() {
  const grades = ["ทั้งหมด", ...new Set(students.map((s) => s.grade))];
  const filtered = students.filter((s) => {
    const q = state.studentQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q) ||
      s.studentId.includes(q);
    const matchG =
      state.studentGrade === "ทั้งหมด" || s.grade === state.studentGrade;
    return matchQ && matchG;
  });

  const selected =
    filtered.find((s) => s.id === state.selectedStudentId) || filtered[0] || null;

  content.innerHTML = `
    ${pageHeader(
      "ทะเบียนสุขภาพนักเรียน",
      "ค้นหาและดูประวัติสุขภาพ ภูมิแพ้ โรคประจำตัว และค่า BMI ของนักเรียน",
    )}
    <div class="filters">
      <input class="field" id="student-query" value="${state.studentQuery}" placeholder="ค้นหาชื่อ หรือรหัสนักเรียน" />
      <select class="select" id="student-grade" style="max-width:12rem">
        ${grades
          .map(
            (g) =>
              `<option value="${g}" ${state.studentGrade === g ? "selected" : ""}>${
                g === "ทั้งหมด" ? "ทุกชั้นเรียน" : g
              }</option>`,
          )
          .join("")}
      </select>
    </div>
    <div class="grid layout-split">
      <section class="panel" style="padding:0;overflow:hidden">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัส</th>
                <th>ชื่อ-นามสกุล</th>
                <th>ชั้น</th>
                <th>BMI</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((s) => {
                  const bmi = calcBmi(s.heightCm, s.weightKg);
                  const active = selected && selected.id === s.id;
                  return `
                    <tr class="clickable ${active ? "active" : ""}" data-student="${s.id}">
                      <td>${s.studentId}</td>
                      <td><strong>${s.firstName} ${s.lastName}</strong></td>
                      <td>${s.grade}/${s.room}</td>
                      <td>${bmi} <span class="muted small">(${bmiLabel(bmi)})</span></td>
                      <td>${pill(s.healthStatus, statusTone(s.healthStatus))}</td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
      <section class="panel">
        ${
          selected
            ? `
          <h2 style="margin:0;font-family:Prompt,sans-serif">${selected.firstName} ${selected.lastName}</h2>
          <p class="muted">รหัส ${selected.studentId} · ${selected.grade}/${selected.room} · ${selected.gender}</p>
          <div class="info-grid">
            <div class="info-box"><span class="muted small">กรุ๊ปเลือด</span><p>${selected.bloodType}</p></div>
            <div class="info-box"><span class="muted small">BMI</span><p>${calcBmi(selected.heightCm, selected.weightKg)} (${bmiLabel(calcBmi(selected.heightCm, selected.weightKg))})</p></div>
            <div class="info-box"><span class="muted small">ส่วนสูง</span><p>${selected.heightCm} ซม.</p></div>
            <div class="info-box"><span class="muted small">น้ำหนัก</span><p>${selected.weightKg} กก.</p></div>
          </div>
          <div class="info-box" style="margin-top:0.75rem"><span class="muted small">ภูมิแพ้</span><p>${selected.allergies.length ? selected.allergies.join(", ") : "ไม่มีข้อมูล"}</p></div>
          <div class="info-box" style="margin-top:0.75rem"><span class="muted small">โรคประจำตัว</span><p>${selected.chronicConditions.length ? selected.chronicConditions.join(", ") : "ไม่มี"}</p></div>
          <div class="info-box" style="margin-top:0.75rem;background:var(--bg)">
            <span class="muted small">ผู้ปกครอง</span>
            <p>${selected.guardianName}</p>
            <a href="tel:${selected.guardianPhone}" style="color:var(--teal);font-size:0.9rem">${selected.guardianPhone}</a>
          </div>
        `
            : `<p class="muted">ไม่พบข้อมูลนักเรียน</p>`
        }
      </section>
    </div>
  `;

  document.getElementById("student-query").addEventListener("input", (e) => {
    state.studentQuery = e.target.value;
    render();
  });
  document.getElementById("student-grade").addEventListener("change", (e) => {
    state.studentGrade = e.target.value;
    render();
  });
  content.querySelectorAll("[data-student]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedStudentId = row.dataset.student;
      render();
    });
  });
}

function renderClinic() {
  const active = clinicVisits.filter((v) => v.status === "กำลังดูแล").length;
  const referred = clinicVisits.filter((v) => v.status === "ส่งต่อ").length;

  content.innerHTML = `
    ${pageHeader(
      "ห้องพยาบาล",
      "บันทึกและติดตามการเข้าใช้บริการห้องพยาบาลประจำวัน",
      `<button class="btn btn-primary" id="toggle-clinic-form">${state.showClinicForm ? "ปิดฟอร์ม" : "+ บันทึกรายการใหม่"}</button>`,
    )}
    <div class="grid grid-3" style="margin-bottom:1.25rem">
      ${statCard("รายการวันนี้", clinicVisits.length, "รายการ", "📋", "#e8f6f4")}
      ${statCard("กำลังดูแล", active, "คน", "🩺", "#fff6e8")}
      ${statCard("ส่งต่อ", referred, "คน", "🚑", "#fff1ea")}
    </div>
    ${
      state.showClinicForm
        ? `
      <section class="panel" style="margin-bottom:1.25rem">
        <h2 style="margin:0;font-family:Prompt,sans-serif;font-size:1.15rem">บันทึกการเข้าห้องพยาบาล</h2>
        <form id="clinic-form" class="form-grid">
          <label><span>ชื่อนักเรียน</span><input class="field" name="studentName" required placeholder="เช่น ณัฐชา สุขใจ" /></label>
          <label><span>ชั้น/ห้อง</span><input class="field" name="grade" placeholder="เช่น ป.4/1" /></label>
          <label><span>ประเภท</span>
            <select class="select" name="type">
              <option>เจ็บป่วย</option><option>อุบัติเหตุ</option><option>ให้ยา</option><option>ปรึกษา</option><option>อื่นๆ</option>
            </select>
          </label>
          <label><span>อาการ</span><input class="field" name="symptom" required placeholder="อาการหลัก" /></label>
          <label class="full"><span>การดูแลเบื้องต้น</span><input class="field" name="treatment" placeholder="เช่น ให้พัก วัดไข้" /></label>
          <div class="actions full">
            <button class="btn btn-primary" type="submit">บันทึก</button>
            <button class="btn btn-ghost" type="button" id="cancel-clinic">ยกเลิก</button>
          </div>
        </form>
      </section>
    `
        : ""
    }
    ${clinicVisits
      .map(
        (v) => `
      <section class="panel" style="margin-bottom:0.75rem">
        <div class="row-between">
          <div>
            <div class="actions" style="margin-bottom:0.35rem">
              <h3 style="margin:0;font-family:Prompt,sans-serif">${v.studentName}</h3>
              <span class="muted small">${v.grade}</span>
              ${pill(v.type, statusTone(v.type))}
            </div>
            <p style="margin:0.25rem 0;font-size:0.9rem"><strong>อาการ:</strong> ${v.symptom}</p>
            <p style="margin:0.25rem 0;font-size:0.9rem"><strong>การดูแล:</strong> ${v.treatment}</p>
            <p class="muted small">${v.time} · พยาบาล ${v.nurse}</p>
          </div>
          <div class="actions">
            ${pill(v.status, statusTone(v.status))}
            ${
              v.status === "กำลังดูแล"
                ? `
              <button class="btn btn-ghost" style="padding:0.35rem 0.7rem;font-size:0.8rem" data-status="${v.id}|กลับห้องเรียน">กลับห้องเรียน</button>
              <button class="btn btn-ghost" style="padding:0.35rem 0.7rem;font-size:0.8rem;color:var(--coral);border-color:#f3c4bc;background:#fff5f3" data-status="${v.id}|ส่งต่อ">ส่งต่อ</button>
            `
                : ""
            }
          </div>
        </div>
      </section>
    `,
      )
      .join("")}
  `;

  document.getElementById("toggle-clinic-form")?.addEventListener("click", () => {
    state.showClinicForm = !state.showClinicForm;
    render();
  });

  document.getElementById("cancel-clinic")?.addEventListener("click", () => {
    state.showClinicForm = false;
    render();
  });

  document.getElementById("clinic-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const now = new Date();
    clinicVisits = [
      {
        id: `v${Date.now()}`,
        studentName: String(fd.get("studentName")).trim(),
        grade: String(fd.get("grade")).trim() || "-",
        type: String(fd.get("type")),
        symptom: String(fd.get("symptom")).trim(),
        treatment: String(fd.get("treatment")).trim() || "รอประเมิน",
        time: now.toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        nurse: "สมใจ ใจดี",
        status: "กำลังดูแล",
      },
      ...clinicVisits,
    ];
    state.showClinicForm = false;
    render();
  });

  content.querySelectorAll("[data-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [id, status] = btn.dataset.status.split("|");
      clinicVisits = clinicVisits.map((v) =>
        v.id === id ? { ...v, status } : v,
      );
      render();
    });
  });
}

function renderScreening() {
  content.innerHTML = `
    ${pageHeader(
      "ตรวจสุขภาพ",
      "วางแผนและติดตามความคืบหน้าการตรวจสุขภาพประจำปี เช่น สายตา ฟัน หู และ BMI",
    )}
    <div class="grid grid-2">
      ${screenings
        .map((item) => {
          const pct = Math.round((item.completed / item.totalStudents) * 100);
          return `
          <section class="panel">
            <div class="row-between">
              <div>
                <div class="actions">
                  <h2 style="margin:0;font-family:Prompt,sans-serif;font-size:1.1rem">${item.title}</h2>
                  ${pill(item.type, "info")}
                </div>
                <p class="muted" style="margin-top:0.5rem">${formatThaiDate(item.date)}</p>
              </div>
              ${pill(item.status, statusTone(item.status))}
            </div>
            <div class="row-between" style="margin:1rem 0 0.35rem;font-size:0.9rem">
              <span class="muted">ความคืบหน้า</span>
              <strong>${item.completed}/${item.totalStudents} (${pct}%)</strong>
            </div>
            <div class="progress"><span style="width:${pct}%"></span></div>
            <div class="grid grid-2" style="margin-top:1rem">
              <div class="info-box" style="background:var(--bg)">
                <span class="muted small">ตรวจแล้ว</span>
                <p style="font-family:Prompt,sans-serif;font-size:1.3rem">${item.completed}</p>
              </div>
              <div class="info-box" style="background:var(--bg)">
                <span class="muted small">ผลผิดปกติ</span>
                <p style="font-family:Prompt,sans-serif;font-size:1.3rem;color:var(--coral)">${item.abnormal}</p>
              </div>
            </div>
          </section>
        `;
        })
        .join("")}
    </div>
  `;
}

function renderVaccines() {
  const filters = ["ทั้งหมด", "ครบแล้ว", "รอดose", "เลยกำหนด"];
  const counts = Object.fromEntries(
    filters.map((f) => [
      f,
      f === "ทั้งหมด"
        ? vaccines.length
        : vaccines.filter((v) => v.status === f).length,
    ]),
  );
  const list =
    state.vaccineFilter === "ทั้งหมด"
      ? vaccines
      : vaccines.filter((v) => v.status === state.vaccineFilter);

  content.innerHTML = `
    ${pageHeader(
      "วัคซีน",
      "ติดตามประวัติการรับวัคซีน กำหนดเข็มถัดไป และรายการที่เลยกำหนด",
    )}
    <div class="chip-row">
      ${filters
        .map(
          (f) =>
            `<button class="chip ${state.vaccineFilter === f ? "active" : ""}" data-vfilter="${f}">${f} (${counts[f]})</button>`,
        )
        .join("")}
    </div>
    ${list
      .map(
        (item) => `
      <section class="panel" style="margin-bottom:0.75rem">
        <div class="row-between">
          <div>
            <div class="actions">
              <h3 style="margin:0;font-family:Prompt,sans-serif">${item.studentName}</h3>
              <span class="muted small">${item.grade}</span>
            </div>
            <p style="margin:0.35rem 0;font-size:0.9rem;color:var(--ink-soft)">${item.vaccine} · ${item.dose}</p>
            <p class="muted small">
              วันที่รับ: ${formatThaiDate(item.date)}
              ${item.nextDue ? ` · นัดถัดไป: ${formatThaiDate(item.nextDue)}` : ""}
            </p>
          </div>
          ${pill(item.status, statusTone(item.status))}
        </div>
      </section>
    `,
      )
      .join("")}
  `;

  content.querySelectorAll("[data-vfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vaccineFilter = btn.dataset.vfilter;
      render();
    });
  });
}

function renderReports() {
  const watchCount = students.filter((s) => s.healthStatus !== "ปกติ").length;
  const doneScreenings = screenings.filter((s) => s.status === "เสร็จสิ้น").length;
  const pendingVaccines = vaccines.filter((v) => v.status !== "ครบแล้ว").length;

  const reports = [
    {
      title: "สรุปการเข้าห้องพยาบาลรายวัน",
      desc: "จำนวนครั้ง อาการ และการดูแลเบื้องต้น",
      meta: `${clinicVisits.length} รายการวันนี้`,
    },
    {
      title: "รายงานกลุ่มเฝ้าระวังสุขภาพ",
      desc: "นักเรียนที่มีโรคประจำตัว ภูมิแพ้ หรือสถานะต้องติดตาม",
      meta: `${watchCount} คน`,
    },
    {
      title: "ความคืบหน้าการตรวจสุขภาพ",
      desc: "สรุปผลการตรวจสายตา ฟัน หู และ BMI",
      meta: `${doneScreenings}/${screenings.length} กิจกรรมเสร็จ`,
    },
    {
      title: "สถานะวัคซีน",
      desc: "ครบกำหนด / รอดose / เลยกำหนด",
      meta: `${pendingVaccines} รายการค้าง`,
    },
  ];

  content.innerHTML = `
    ${pageHeader(
      "รายงาน",
      `ส่งออกรายงานอนามัยสำหรับ ${schoolInfo.name} ปีการศึกษา ${schoolInfo.academicYear}`,
    )}
    <div class="grid grid-3" style="margin-bottom:1.25rem">
      ${statCard("อัตรา BMI สมส่วน", dashboardStats.bmiNormalPct, "%", "📊", "#e8f6f4")}
      ${statCard("ความคืบหน้าการตรวจรวม", dashboardStats.screeningProgress, "%", "✅", "#eaf4f8")}
      ${statCard("วัคซีนค้างรับ", dashboardStats.pendingVaccines, "รายการ", "💉", "#fff6e8")}
    </div>
    <div class="grid grid-2">
      ${reports
        .map(
          (r) => `
        <section class="panel">
          <h2 style="margin:0;font-family:Prompt,sans-serif;font-size:1.1rem">${r.title}</h2>
          <p style="color:var(--ink-soft);font-size:0.9rem">${r.desc}</p>
          <p class="muted small">${r.meta}</p>
          <div class="actions" style="margin-top:1rem">
            <button class="btn btn-primary" style="font-size:0.8rem;padding:0.5rem 0.8rem" onclick="alert('โหมดสาธิต: ยังไม่เชื่อมต่อระบบดาวน์โหลดจริง')">ดาวน์โหลด PDF</button>
            <button class="btn btn-ghost" style="font-size:0.8rem;padding:0.5rem 0.8rem" onclick="window.print()">พิมพ์</button>
          </div>
        </section>
      `,
        )
        .join("")}
    </div>
  `;
}

function bindGoButtons() {
  content.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.page = btn.dataset.go;
      document.querySelectorAll(".nav-item").forEach((el) => {
        el.classList.toggle("active", el.dataset.page === state.page);
      });
      render();
    });
  });
}

function render() {
  content.classList.remove("content");
  void content.offsetWidth;
  content.classList.add("content");

  if (state.page === "dashboard") renderDashboard();
  else if (state.page === "students") renderStudents();
  else if (state.page === "clinic") renderClinic();
  else if (state.page === "screening") renderScreening();
  else if (state.page === "vaccines") renderVaccines();
  else if (state.page === "reports") renderReports();

  bindGoButtons();
}

render();
