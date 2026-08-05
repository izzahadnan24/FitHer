// localStorage-backed persistence. Swap the internals here later if we move to a real backend.
const Storage = {
  GOAL_KEY: "fither_goal",
  WEIGHT_KEY: "fither_weight_kg",
  WORKOUTS_KEY: "fither_workouts",
  CYCLE_KEY: "fither_cycle_setup",
  CYCLE_SKIPPED_KEY: "fither_cycle_skipped",

  getGoal() {
    return localStorage.getItem(this.GOAL_KEY);
  },

  setGoal(goalId) {
    localStorage.setItem(this.GOAL_KEY, goalId);
  },

  getWeightKg() {
    const raw = localStorage.getItem(this.WEIGHT_KEY);
    return raw ? Number(raw) : null;
  },

  setWeightKg(kg) {
    localStorage.setItem(this.WEIGHT_KEY, String(kg));
  },

  getWorkouts() {
    const raw = localStorage.getItem(this.WORKOUTS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  addWorkout(entry) {
    const workouts = this.getWorkouts();
    const record = {
      id: Date.now().toString(),
      date: todayKey(),
      ...entry,
    };
    workouts.push(record);
    localStorage.setItem(this.WORKOUTS_KEY, JSON.stringify(workouts));
    return record;
  },

  deleteWorkout(id) {
    const workouts = this.getWorkouts().filter((w) => w.id !== id);
    localStorage.setItem(this.WORKOUTS_KEY, JSON.stringify(workouts));
  },

  getCycleSetup() {
    const raw = localStorage.getItem(this.CYCLE_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  setCycleSetup(setup) {
    localStorage.setItem(this.CYCLE_KEY, JSON.stringify(setup));
  },

  clearCycleSetup() {
    localStorage.removeItem(this.CYCLE_KEY);
  },

  getCycleSkipped() {
    return localStorage.getItem(this.CYCLE_SKIPPED_KEY) === "true";
  },

  setCycleSkipped(skipped) {
    if (skipped) {
      localStorage.setItem(this.CYCLE_SKIPPED_KEY, "true");
    } else {
      localStorage.removeItem(this.CYCLE_SKIPPED_KEY);
    }
  },
};

// Local calendar date (not UTC), so logs land on the day the user actually experiences.
function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
