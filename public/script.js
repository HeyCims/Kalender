const API = "http://localhost:3000";
// ---- Variables ----
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
let calc = "";
let modalCalc = "";
let currentModalDate = null;
let selectedDay = null;
let dayData = {}; // data per tanggal

// ---- Calendar ----
function renderCalendar() {
  const calendar = document.getElementById("calendar");
  calendar.innerHTML = "";

  const monthYear = document.getElementById("monthYear");
  monthYear.textContent = currentDate.toLocaleString("default", { month: "long" }) + " " + currentDate.getFullYear();

  const firstDay = new Date(currentYear, currentMonth, 1);
  const startDay = (firstDay.getDay() + 6) % 7; // Senin=0
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  for (let i = 0; i < startDay; i++) {
    calendar.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(currentYear, currentMonth, d);
    const iso = date.toISOString().split("T")[0];
    const dayEl = document.createElement("div");
    dayEl.className = "calendar-day";
    dayEl.onclick = () => openModal(d);

    const dayName = document.createElement("div");
    dayName.className = "day-name";
    dayName.textContent = date.toLocaleDateString("default", { weekday: "short" });

    const number = document.createElement("div");
    number.className = "day-number";
    number.textContent = d;

    const value = document.createElement("div");
    value.className = "day-value";
    const total = (dayData[iso] || []).reduce((a, b) => a + b, 0);
    value.textContent = total ? total : "";

    dayEl.appendChild(dayName);
    dayEl.appendChild(number);
    dayEl.appendChild(value);
    calendar.appendChild(dayEl);
  }

  updateGlobalTotal();
}

// ---- Month navigation ----
function prevMonth() {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  currentDate = new Date(currentYear, currentMonth, 1);
  renderCalendar();
}

function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  currentDate = new Date(currentYear, currentMonth, 1);
  renderCalendar();
}

// ---- Main Calculator ----
function press(ch) {
  calc += ch;
  document.getElementById("calcDisplay").value = calc;
}

function calculate() {
  try {
    calc = eval(calc).toString();
    document.getElementById("calcDisplay").value = calc;
  } catch {
    calc = "";
    document.getElementById("calcDisplay").value = "";
  }
}

function clearCalc() {
  calc = "";
  document.getElementById("calcDisplay").value = "";
}

function assignToDate() {
  const todayIso = new Date().toISOString().split("T")[0];
  if (!dayData[todayIso]) dayData[todayIso] = [];
  dayData[todayIso].push(parseFloat(calc));
  clearCalc();
  renderCalendar();
  saveData();
}

function repeatAssign() {
  const days = parseInt(prompt("Repeat how many days?"), 10);
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    if (!dayData[iso]) dayData[iso] = [];
    dayData[iso].push(parseFloat(calc));
  }
  clearCalc();
  renderCalendar();
  saveData();
}

// ---- Modal ----
function openModal(day) {
  selectedDay = day;
  currentModalDate = new Date(currentYear, currentMonth, day).toISOString().split("T")[0];
  document.getElementById("modalDate").textContent = new Date(currentYear, currentMonth, day).toDateString();
  modalCalc = "";
  document.getElementById("dayCalcDisplay").value = "";
  updateDayValues();
  document.getElementById("modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}

// Modal calculator
function pressModal(ch) {
  modalCalc += ch;
  document.getElementById("dayCalcDisplay").value = modalCalc;
}

function calculateModal() {
  try {
    modalCalc = eval(modalCalc).toString();
    document.getElementById("dayCalcDisplay").value = modalCalc;
  } catch {
    modalCalc = "";
    document.getElementById("dayCalcDisplay").value = "";
  }
}

function clearModalCalc() {
  modalCalc = "";
  document.getElementById("dayCalcDisplay").value = "";
}

function assignModalToDay() {
  if (!dayData[currentModalDate]) dayData[currentModalDate] = [];
  dayData[currentModalDate].push(parseFloat(modalCalc));
  modalCalc = "";
  document.getElementById("dayCalcDisplay").value = "";
  updateDayValues();
  renderCalendar();
  saveData();
}

function repeatAssignModal() {
  const days = parseInt(prompt("Repeat how many days?"), 10);
  const start = new Date(currentModalDate);
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    if (!dayData[iso]) dayData[iso] = [];
    dayData[iso].push(parseFloat(modalCalc));
  }
  modalCalc = "";
  document.getElementById("dayCalcDisplay").value = "";
  updateDayValues();
  renderCalendar();
  saveData();
}

function updateDayValues() {
  const entries = dayData[currentModalDate] || [];
  const container = document.getElementById("dayValues");
  container.innerHTML = "";
  entries.forEach((v, i) => {
    const row = document.createElement("div");
    row.textContent = `${i + 1}. ${v}`;
    container.appendChild(row);
  });
  document.getElementById("dayTotal").textContent = entries.reduce((a, b) => a + b, 0);
}

function clearDay() {
  if (dayData[currentModalDate]) delete dayData[currentModalDate];
  updateDayValues();
  renderCalendar();
  saveData();
}

// ---- Global Clear ----
function clearRange() {
  const from = prompt("Clear from (YYYY-MM-DD):");
  const to = prompt("Clear to (YYYY-MM-DD):");
  const fromDate = new Date(from);
  const toDate = new Date(to);
  for (let d = new Date(fromDate); d <= toDate; d.setDate(d.getDate() + 1)) {
    delete dayData[d.toISOString().split("T")[0]];
  }
  renderCalendar();
  saveData();
}

function clearMonth() {
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = new Date(currentYear, currentMonth, d).toISOString().split("T")[0];
    delete dayData[iso];
  }
  renderCalendar();
  saveData();
}

function clearAll() {
  dayData = {};
  renderCalendar();
  saveData();
}

// ---- Totals ----
function updateGlobalTotal() {
  let total = 0;
  for (const key in dayData) {
    total += dayData[key].reduce((a, b) => a + b, 0);
  }
  document.getElementById("globalTotal").textContent = total;
}

// ---- Keyboard Support + Arrow Keys ----
document.addEventListener("keydown", (e) => {
  const modal = document.getElementById("modal");
  const modalVisible = modal.style.display === "flex";

  let display, pressFn, calcFn, clearFn;
  if (modalVisible) {
    display = document.getElementById("dayCalcDisplay");
    pressFn = pressModal;
    calcFn = calculateModal;
    clearFn = clearModalCalc;
  } else {
    display = document.getElementById("calcDisplay");
    pressFn = press;
    calcFn = calculate;
    clearFn = clearCalc;
  }

  if (e.key >= "0" && e.key <= "9") pressFn(e.key);
  else if (["+", "-", "*", "/", "."].includes(e.key)) pressFn(e.key);
  else if (e.key === "Enter") { e.preventDefault(); calcFn(); }
  else if (e.key === "Backspace") { e.preventDefault(); if(modalVisible){modalCalc=modalCalc.slice(0,-1);display.value=modalCalc}else{calc=calc.slice(0,-1);display.value=calc} }
  else if (e.key === "Escape") clearFn();

  if (e.key === "ArrowLeft") {
    e.preventDefault();
    if (modalVisible && selectedDay>1) openModal(selectedDay-1);
    else { currentMonth--; if(currentMonth<0){currentMonth=11;currentYear--} currentDate=new Date(currentYear,currentMonth,1); renderCalendar();}
  }
  else if (e.key === "ArrowRight") {
    e.preventDefault();
    const daysInMonth = new Date(currentYear,currentMonth+1,0).getDate();
    if(modalVisible && selectedDay<daysInMonth) openModal(selectedDay+1);
    else { currentMonth++; if(currentMonth>11){currentMonth=0;currentYear++} currentDate=new Date(currentYear,currentMonth,1); renderCalendar();}
  }
  else if (e.key === "ArrowUp" && modalVisible) {
    e.preventDefault(); if(selectedDay>7) openModal(selectedDay-7);
  }
  else if (e.key === "ArrowDown" && modalVisible) {
    e.preventDefault(); if(selectedDay+7<=new Date(currentYear,currentMonth+1,0).getDate()) openModal(selectedDay+7);
  }
});

// Load data dari server
async function loadData() {
  try {
    const res = await fetch(`${API}/load`);
    if (!res.ok) throw new Error("Gagal load JSON");
    const data = await res.json();
    dayData = data || {};
    renderCalendar(); // fungsi kalender tetap seperti sebelumnya
    updateDayValues(); // update value tiap tanggal
  } catch (err) {
    console.error("Load error:", err);
    alert("Gagal load data. Pastikan server jalan.");
  }
}

// Save data ke server
async function saveData() {
  try {
    const res = await fetch(`${API}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dayData),
    });
    if (!res.ok) throw new Error("Gagal save JSON");
    console.log("✅ Data berhasil disimpan");
  } catch (err) {
    console.error("Save error:", err);
  }
}

// Contoh: assign value ke tanggal tertentu
function assignValueToDate(dateStr, value) {
  if (!dayData[dateStr]) dayData[dateStr] = [];
  dayData[dateStr].push(value);
  updateDayValues();
  saveData(); // auto save setiap perubahan
}

// Panggil loadData saat halaman dibuka
window.onload = () => {
  loadData();
};
