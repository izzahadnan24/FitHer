const goalGrid = document.getElementById("goal-grid");
const goalPickerSection = document.getElementById("goal-picker");
const routinePreviewSection = document.getElementById("routine-preview");
const routineTitle = document.getElementById("routine-title");
const routineDescription = document.getElementById("routine-description");
const exerciseList = document.getElementById("exercise-list");
const changeGoalBtn = document.getElementById("change-goal-btn");
const weightInput = document.getElementById("weight-input");
const phaseNoteEl = document.getElementById("phase-note");

const cycleSetupForm = document.getElementById("cycle-setup-form");
const periodStartInput = document.getElementById("period-start-input");
const cycleLengthInput = document.getElementById("cycle-length-input");
const skipCycleBtn = document.getElementById("skip-cycle-btn");
const cyclePhaseDisplay = document.getElementById("cycle-phase-display");
const phaseNameEl = document.getElementById("phase-name");
const phaseEnergyLineEl = document.getElementById("phase-energy-line");
const editCycleBtn = document.getElementById("edit-cycle-btn");
const turnOffCycleBtn = document.getElementById("turn-off-cycle-btn");
const cycleSkippedNote = document.getElementById("cycle-skipped-note");
const reopenCycleLink = document.getElementById("reopen-cycle-link");

function renderGoalCards(selectedGoalId) {
  goalGrid.innerHTML = "";
  GOALS.forEach((goal) => {
    const card = document.createElement("div");
    card.className = "goal-card" + (goal.id === selectedGoalId ? " selected" : "");
    card.innerHTML = `
      <span class="goal-icon">${goal.icon}</span>
      <div class="goal-name">${goal.name}</div>
      <div class="goal-tagline">${goal.tagline}</div>
    `;
    card.addEventListener("click", () => selectGoal(goal.id));
    goalGrid.appendChild(card);
  });
}

function renderRoutine(goalId) {
  const routine = ROUTINES[goalId];
  routineTitle.textContent = routine.title;
  routineDescription.textContent = routine.description;

  const cycleSetup = Storage.getCycleSetup();
  const phase = cycleSetup ? getCyclePhase(cycleSetup) : null;
  const items = phase ? getPhaseAdjustedExercises(goalId, phase.phaseKey) : routine.exercises;

  if (phase) {
    const info = PHASE_INFO[phase.phaseKey];
    phaseNoteEl.textContent = `${info.emoji} You're likely in your ${info.label.toLowerCase()} phase — ${info.routineNote}.`;
    phaseNoteEl.classList.remove("hidden");
  } else {
    phaseNoteEl.classList.add("hidden");
  }

  exerciseList.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "exercise-item";
    li.innerHTML = `
      <span class="exercise-name">${EXERCISES[item.exerciseId].name}</span>
      <span class="exercise-meta">${formatSuggestion(item)}</span>
    `;
    exerciseList.appendChild(li);
  });
}

function renderCycleSection() {
  const setup = Storage.getCycleSetup();
  const skipped = Storage.getCycleSkipped();

  cycleSetupForm.classList.add("hidden");
  cyclePhaseDisplay.classList.add("hidden");
  cycleSkippedNote.classList.add("hidden");

  if (setup) {
    const phase = getCyclePhase(setup);
    if (phase) {
      const info = PHASE_INFO[phase.phaseKey];
      phaseNameEl.textContent = `${info.emoji} ${info.label} phase — day ${phase.dayInCycle} of ~${phase.cycleLength}`;
      phaseEnergyLineEl.textContent = info.energyLine;
    }
    cyclePhaseDisplay.classList.remove("hidden");
  } else if (skipped) {
    cycleSkippedNote.classList.remove("hidden");
  } else {
    cycleSetupForm.classList.remove("hidden");
  }
}

function refreshRoutineIfGoalSet() {
  const goal = Storage.getGoal();
  if (goal) renderRoutine(goal);
}

function selectGoal(goalId) {
  Storage.setGoal(goalId);
  renderGoalCards(goalId);
  renderRoutine(goalId);
  routinePreviewSection.classList.remove("hidden");
}

changeGoalBtn.addEventListener("click", () => {
  routinePreviewSection.classList.add("hidden");
  goalPickerSection.scrollIntoView({ behavior: "smooth" });
});

weightInput.addEventListener("change", () => {
  const kg = Number(weightInput.value);
  if (kg > 0) {
    Storage.setWeightKg(kg);
  }
});

cycleSetupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const lastPeriodStart = periodStartInput.value;
  const cycleLength = Number(cycleLengthInput.value);
  if (!lastPeriodStart || !cycleLength || cycleLength < 10) return;

  Storage.setCycleSetup({ lastPeriodStart, cycleLength });
  Storage.setCycleSkipped(false);
  renderCycleSection();
  refreshRoutineIfGoalSet();
});

skipCycleBtn.addEventListener("click", () => {
  Storage.setCycleSkipped(true);
  renderCycleSection();
});

editCycleBtn.addEventListener("click", () => {
  const setup = Storage.getCycleSetup();
  if (setup) {
    periodStartInput.value = setup.lastPeriodStart;
    cycleLengthInput.value = setup.cycleLength;
  }
  cyclePhaseDisplay.classList.add("hidden");
  cycleSetupForm.classList.remove("hidden");
});

turnOffCycleBtn.addEventListener("click", () => {
  Storage.clearCycleSetup();
  Storage.setCycleSkipped(true);
  renderCycleSection();
  refreshRoutineIfGoalSet();
});

reopenCycleLink.addEventListener("click", (e) => {
  e.preventDefault();
  Storage.setCycleSkipped(false);
  renderCycleSection();
});

function init() {
  const savedGoal = Storage.getGoal();
  renderGoalCards(savedGoal);
  if (savedGoal && ROUTINES[savedGoal]) {
    renderRoutine(savedGoal);
    routinePreviewSection.classList.remove("hidden");
  }

  const savedWeight = Storage.getWeightKg();
  if (savedWeight) {
    weightInput.value = savedWeight;
  }

  renderCycleSection();
}

init();
