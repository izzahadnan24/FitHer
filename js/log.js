const exerciseSelect = document.getElementById("exercise-select");
const dynamicFields = document.getElementById("dynamic-fields");
const calorieServing = document.getElementById("calorie-preview");
const logForm = document.getElementById("log-form");
const todayList = document.getElementById("today-list");
const emptyState = document.getElementById("empty-state");
const noWeightNotice = document.getElementById("no-weight-notice");

const SECONDS_PER_SET = 45; // rough estimate: working + rest time per set

function populateExerciseSelect() {
  const sorted = Object.entries(EXERCISES).sort((a, b) => a[1].name.localeCompare(b[1].name));
  exerciseSelect.innerHTML = sorted
    .map(([id, ex]) => `<option value="${id}">${ex.name}</option>`)
    .join("");
}

function renderDynamicFields() {
  const ex = EXERCISES[exerciseSelect.value];
  if (ex.logType === "reps") {
    dynamicFields.innerHTML = `
      <div class="form-row form-row-split">
        <div>
          <label for="field-sets">Sets</label>
          <input type="number" id="field-sets" min="1" value="3" />
        </div>
        <div>
          <label for="field-reps">Reps</label>
          <input type="number" id="field-reps" min="1" value="10" />
        </div>
        <div>
          <label for="field-weight">Weight used (kg, optional)</label>
          <input type="number" id="field-weight" min="0" step="0.5" placeholder="e.g. 5" />
        </div>
      </div>
    `;
  } else {
    dynamicFields.innerHTML = `
      <div class="form-row form-row-split">
        <div>
          <label for="field-rounds">Rounds</label>
          <input type="number" id="field-rounds" min="1" value="3" />
        </div>
        <div>
          <label for="field-duration">Duration per round (sec)</label>
          <input type="number" id="field-duration" min="1" value="30" />
        </div>
      </div>
    `;
  }
  dynamicFields.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", updateCaloriePreview);
  });
  updateCaloriePreview();
}

function readFormValues() {
  const ex = EXERCISES[exerciseSelect.value];
  if (ex.logType === "reps") {
    return {
      logType: "reps",
      sets: Number(document.getElementById("field-sets").value) || 0,
      reps: Number(document.getElementById("field-reps").value) || 0,
      weightKg: Number(document.getElementById("field-weight").value) || null,
    };
  }
  return {
    logType: "duration",
    rounds: Number(document.getElementById("field-rounds").value) || 0,
    durationSec: Number(document.getElementById("field-duration").value) || 0,
  };
}

function estimateCalories(exerciseId, values, bodyWeightKg) {
  const ex = EXERCISES[exerciseId];
  const hours =
    values.logType === "reps"
      ? (values.sets * SECONDS_PER_SET) / 3600
      : (values.rounds * values.durationSec) / 3600;
  return Math.round(ex.met * bodyWeightKg * hours);
}

function updateCaloriePreview() {
  const bodyWeightKg = Storage.getWeightKg();
  if (!bodyWeightKg) {
    calorieServing.textContent = "Set your weight to estimate calories";
    return;
  }
  const values = readFormValues();
  const calories = estimateCalories(exerciseSelect.value, values, bodyWeightKg);
  calorieServing.textContent = `~${calories} kcal estimated`;
}

function renderTodaysWorkouts() {
  const today = todayKey();
  const entries = Storage.getWorkouts().filter((w) => w.date === today);

  todayList.innerHTML = "";
  emptyState.classList.toggle("hidden", entries.length > 0);

  entries.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "exercise-item logged-item";
    item.innerHTML = `
      <span>
        <span class="exercise-name">${EXERCISES[entry.exerciseId].name}</span>
        <span class="exercise-meta">${describeEntry(entry)}</span>
      </span>
      <span class="logged-item-right">
        <span class="calorie-badge">${entry.calories} kcal (est.)</span>
        <button type="button" class="delete-btn" data-id="${entry.id}" aria-label="Delete">×</button>
      </span>
    `;
    todayList.appendChild(item);
  });

  todayList.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      Storage.deleteWorkout(btn.dataset.id);
      renderTodaysWorkouts();
    });
  });
}

exerciseSelect.addEventListener("change", renderDynamicFields);

logForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const bodyWeightKg = Storage.getWeightKg();
  if (!bodyWeightKg) {
    noWeightNotice.classList.remove("hidden");
    return;
  }
  const values = readFormValues();
  const calories = estimateCalories(exerciseSelect.value, values, bodyWeightKg);

  Storage.addWorkout({
    exerciseId: exerciseSelect.value,
    ...values,
    calories,
  });

  renderTodaysWorkouts();
});

function init() {
  populateExerciseSelect();
  renderDynamicFields();
  noWeightNotice.classList.toggle("hidden", !!Storage.getWeightKg());
  renderTodaysWorkouts();
}

init();
