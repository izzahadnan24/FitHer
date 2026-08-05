const GOALS = [
  { id: "strength", name: "Strength", icon: "💪", tagline: "Build power" },
  { id: "endurance", name: "Endurance", icon: "🏃‍♀️", tagline: "Boost stamina" },
  { id: "balanced", name: "Balanced", icon: "⚖️", tagline: "A bit of both" },
];

// met = METs (metabolic equivalents), used to estimate calories burned.
// logType "reps" = logged as sets x reps (+ optional weight). "duration" = logged as rounds x seconds.
// impact = roughly how jarring/high-intensity the move is, used to lighten routines during low-energy cycle phases.
const EXERCISES = {
  squats: { name: "Bodyweight Squats", met: 5.0, logType: "reps", impact: "moderate" },
  pushups: { name: "Push-Ups (knees ok)", met: 6.0, logType: "reps", impact: "moderate" },
  rows: { name: "Dumbbell Rows", met: 5.0, logType: "reps", impact: "low" },
  gluteBridges: { name: "Glute Bridges", met: 4.0, logType: "reps", impact: "low" },
  plank: { name: "Plank", met: 4.0, logType: "duration", impact: "low" },
  jumpingJacks: { name: "Jumping Jacks", met: 8.0, logType: "duration", impact: "high" },
  walkJog: { name: "Brisk Walk / Jog", met: 6.0, logType: "duration", impact: "moderate" },
  mountainClimbers: { name: "Mountain Climbers", met: 8.0, logType: "duration", impact: "high" },
  jumpRope: { name: "Jump Rope", met: 10.0, logType: "duration", impact: "high" },
  standingMarch: { name: "Standing March in Place", met: 3.0, logType: "duration", impact: "low" },
  gentleStretch: { name: "Gentle Full-Body Stretch", met: 2.5, logType: "duration", impact: "low" },
  inclinePushups: { name: "Incline Push-Ups (hands elevated)", met: 4.0, logType: "reps", impact: "low" },
  stepTouch: { name: "Slow Step Touch", met: 3.2, logType: "duration", impact: "low" },
};

function formatSeconds(sec) {
  if (sec >= 60) {
    const minutes = Number((sec / 60).toFixed(1));
    return `${minutes % 1 === 0 ? minutes : minutes.toFixed(1)} min`;
  }
  return `${sec} sec`;
}

// item: { exerciseId, sets, reps } for "reps" exercises, or { exerciseId, rounds, durationSec } for "duration" ones.
function formatSuggestion(item) {
  const ex = EXERCISES[item.exerciseId];
  if (ex.logType === "reps") {
    return `${item.sets} sets x ${item.reps} reps`;
  }
  if (item.rounds > 1) {
    return `${item.rounds} rounds x ${formatSeconds(item.durationSec)}`;
  }
  return formatSeconds(item.durationSec);
}

function describeEntry(entry) {
  if (entry.logType === "reps") {
    const weightPart = entry.weightKg ? ` @ ${entry.weightKg}kg` : "";
    return `${entry.sets} sets x ${entry.reps} reps${weightPart}`;
  }
  return `${entry.rounds} rounds x ${entry.durationSec} sec`;
}

const ROUTINES = {
  strength: {
    title: "Beginner Strength Routine",
    description: "3 sets, focus on controlled form over heavy weight.",
    exercises: [
      { exerciseId: "squats", sets: 3, reps: 10 },
      { exerciseId: "pushups", sets: 3, reps: 8 },
      { exerciseId: "rows", sets: 3, reps: 10 },
      { exerciseId: "gluteBridges", sets: 3, reps: 12 },
      { exerciseId: "plank", rounds: 3, durationSec: 20 },
    ],
  },
  endurance: {
    title: "Beginner Endurance Routine",
    description: "Keep your heart rate up with short rest between rounds.",
    exercises: [
      { exerciseId: "jumpingJacks", rounds: 3, durationSec: 30 },
      { exerciseId: "walkJog", rounds: 1, durationSec: 900 },
      { exerciseId: "squats", sets: 3, reps: 15 },
      { exerciseId: "mountainClimbers", rounds: 3, durationSec: 20 },
      { exerciseId: "jumpRope", rounds: 3, durationSec: 30 },
    ],
  },
  balanced: {
    title: "Beginner Balanced Routine",
    description: "A mix of strength and cardio to build a solid base.",
    exercises: [
      { exerciseId: "squats", sets: 3, reps: 10 },
      { exerciseId: "pushups", sets: 2, reps: 8 },
      { exerciseId: "jumpingJacks", rounds: 2, durationSec: 30 },
      { exerciseId: "gluteBridges", sets: 3, reps: 12 },
      { exerciseId: "plank", rounds: 2, durationSec: 20 },
    ],
  },
};
