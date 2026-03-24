studyHours = {};
let subjects = [];

const PRIORITY_WEIGHT = { A: 3, B: 2, C: 1 };
const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const DAY_NAMES = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];


function formatMinutes(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}


function goToStep2() {
  let total = 0;
  DAYS.forEach(d => {
    const v = parseFloat(document.getElementById(d).value) || 0;
    studyHours[d] = v;
    total += v;
  });

  if (total === 0) {
    alert("Enter at least some study hours");
    return;
  }

  document.getElementById("totalHoursDisplay").textContent = total.toFixed(1);
  document.getElementById("step1").style.display = "none";
  document.getElementById("step2").style.display = "block";
}

function goToStep1() {
  document.getElementById("step2").style.display = "none";
  document.getElementById("step1").style.display = "block";
}

function goToStep3() {
  const n = parseInt(document.getElementById("numSubjects").value);
  if (!n || n < 1 || n > 10) {
    alert("Subjects must be between 1 and 10");
    return;
  }

  const box = document.getElementById("subjectsContainer");
  box.innerHTML = "";

  for (let i = 1; i <= n; i++) {
    box.innerHTML += `
      <div class="subject-card">
        <h3>Subject ${i}</h3>
        <div class="form-group">
          <label>Name</label>
          <input id="subjectName${i}">
        </div>
        <div class="form-group">
          <label>Priority</label>
          <select id="subjectPriority${i}">
            <option value="">Select</option>
            <option value="A">🔴 Priority A - Very Important</option>
            <option value="B">🟡 Priority B - Second Priority</option>
            <option value="C">🟢 Priority C - Low Priority</option>
          </select>
        </div>
      </div>`;
  }

  document.getElementById("step2").style.display = "none";
  document.getElementById("step3").style.display = "block";
}


function totalWeight() {
  return subjects.reduce((s,x)=>s+PRIORITY_WEIGHT[x.priority],0);
}

/* 75 / 25 STUDY–BREAK SPLIT */
function allocateDailyPlan(dayHours) {
  const dayMinutes = Math.round(dayHours * 60);
  const w = totalWeight();

  return subjects.map(sub => {
    const share = (PRIORITY_WEIGHT[sub.priority] / w) * dayMinutes;
    const study = Math.round(share * 0.75);
    const brk = share - study;

    return {
      name: sub.name,
      priority: sub.priority,
      studyMinutes: study,
      breakMinutes: brk,
      totalMinutes: share
    };
  });
}

/* ------------------ RESULT ------------------ */
function showResults() {
  subjects = [];
  const n = parseInt(document.getElementById("numSubjects").value);

  for (let i = 1; i <= n; i++) {
    const name = document.getElementById(`subjectName${i}`).value.trim();
    const pr = document.getElementById(`subjectPriority${i}`).value;
    if (!name || !pr) {
      alert("Fill all subjects");
      return;
    }
    subjects.push({ name, priority: pr });
  }

  let html = `
    <h3 style="text-align:center">📅 Weekly Study Plan (ABC + 75/25)</h3>
    <table class="weekly-table">
      <thead>
        <tr>
          <th>Day</th>
          <th>Subject</th>
          <th>Priority</th>
          <th>Study</th>
          <th>Break</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>`;

  DAYS.forEach((d,i)=>{
    if (studyHours[d] > 0) {
      const plan = allocateDailyPlan(studyHours[d]);
      plan.forEach((p,idx)=>{
        html += `
        <tr>
          ${idx===0?`<td rowspan="${plan.length}" class="day-header">${DAY_NAMES[i]}</td>`:""}
          <td>${p.name}</td>
          <td>${p.priority}</td>
          <td>${formatMinutes(p.studyMinutes)}</td>
          <td>${formatMinutes(p.breakMinutes)}</td>
          <td>${formatMinutes(p.totalMinutes)}</td>
        </tr>`;
      });
    }
  });

  html += "</tbody></table>";
  document.getElementById("resultsContent").innerHTML = html;
  document.getElementById("step3").style.display = "none";
  document.getElementById("result").style.display = "block";
}

