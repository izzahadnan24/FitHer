const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFileInput = document.getElementById("import-file-input");
const backupStatus = document.getElementById("backup-status");

function showBackupStatus(message) {
  backupStatus.textContent = message;
  backupStatus.classList.remove("hidden");
}

exportBtn.addEventListener("click", () => {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    goal: Storage.getGoal(),
    weightKg: Storage.getWeightKg(),
    workouts: Storage.getWorkouts(),
    cycleSetup: Storage.getCycleSetup(),
    cycleSkipped: Storage.getCycleSkipped(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fither-backup-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);

  showBackupStatus("Exported.");
});

importBtn.addEventListener("click", () => {
  importFileInput.click();
});

importFileInput.addEventListener("change", () => {
  const file = importFileInput.files[0];
  importFileInput.value = ""; // allow re-selecting the same file later
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(reader.result);
    } catch (err) {
      showBackupStatus("Couldn't read that file — is it a FitHer export?");
      return;
    }

    if (!data || typeof data !== "object" || !Array.isArray(data.workouts)) {
      showBackupStatus("That file doesn't look like a FitHer export.");
      return;
    }

    const confirmed = confirm("This replaces your current data with the imported file. Continue?");
    if (!confirmed) return;

    if (data.goal) {
      Storage.setGoal(data.goal);
    }
    if (data.weightKg) {
      Storage.setWeightKg(data.weightKg);
    }
    localStorage.setItem(Storage.WORKOUTS_KEY, JSON.stringify(data.workouts));
    if (data.cycleSetup) {
      Storage.setCycleSetup(data.cycleSetup);
    } else {
      Storage.clearCycleSetup();
    }
    Storage.setCycleSkipped(!!data.cycleSkipped);

    showBackupStatus(`Imported ${data.workouts.length} workout${data.workouts.length === 1 ? "" : "s"}.`);
    render();
  };
  reader.readAsText(file);
});
