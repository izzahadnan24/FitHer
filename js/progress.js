const streakValue = document.getElementById("streak-value");
const weekValue = document.getElementById("week-value");
const weekList = document.getElementById("week-list");
const weekEmptyState = document.getElementById("week-empty-state");
const activityChart = document.getElementById("activity-chart");

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

function currentStreak(workouts) {
  const dates = new Set(workouts.map((w) => w.date));
  const cursor = new Date();
  // Today not logged yet doesn't break the streak until the day is over.
  if (!dates.has(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dates.has(todayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function formatDate(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

const CHART_DAYS = 14;
const CHART_WIDTH = 364;
const BAR_AREA_HEIGHT = 100;
const CHART_HEIGHT = 130;

function renderActivityChart(workouts) {
  const countsByDate = {};
  workouts.forEach((w) => {
    countsByDate[w.date] = (countsByDate[w.date] || 0) + 1;
  });

  const days = [];
  for (let i = CHART_DAYS - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = todayKey(date);
    days.push({ key, count: countsByDate[key] || 0, dayNum: date.getDate(), isToday: i === 0 });
  }

  const maxCount = Math.max(1, ...days.map((d) => d.count));
  const barSlot = CHART_WIDTH / CHART_DAYS;
  const barWidth = barSlot * 0.6;

  const bars = days
    .map((d, i) => {
      const x = i * barSlot + (barSlot - barWidth) / 2;
      const barHeight = d.count === 0 ? 3 : (d.count / maxCount) * BAR_AREA_HEIGHT;
      const y = BAR_AREA_HEIGHT - barHeight;
      const fill = d.isToday ? "var(--pink-600)" : "var(--pink-300)";
      return `
        <g>
          <title>${d.key}: ${d.count} workout${d.count === 1 ? "" : "s"}</title>
          <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="3" fill="${fill}" />
          <text x="${x + barWidth / 2}" y="${BAR_AREA_HEIGHT + 18}" text-anchor="middle" class="chart-label">${d.dayNum}</text>
        </g>
      `;
    })
    .join("");

  activityChart.innerHTML = `
    <svg viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}" class="activity-svg" role="img" aria-label="Workouts logged per day over the last 14 days">
      ${bars}
    </svg>
  `;
}

function render() {
  const workouts = Storage.getWorkouts();
  const weekStart = startOfWeek(new Date());
  const weekStartKey = todayKey(weekStart);

  const thisWeek = workouts
    .filter((w) => w.date >= weekStartKey)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  streakValue.textContent = currentStreak(workouts);
  weekValue.textContent = new Set(thisWeek.map((w) => w.date)).size;
  renderActivityChart(workouts);

  weekList.innerHTML = "";
  weekEmptyState.classList.toggle("hidden", thisWeek.length > 0);

  thisWeek.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "exercise-item logged-item";
    item.innerHTML = `
      <span>
        <span class="exercise-name">${EXERCISES[entry.exerciseId].name}</span>
        <span class="exercise-meta">${formatDate(entry.date)} · ${describeEntry(entry)}</span>
      </span>
      <span class="logged-item-right">
        <span class="calorie-badge">${entry.calories} kcal (est.)</span>
      </span>
    `;
    weekList.appendChild(item);
  });
}

render();
