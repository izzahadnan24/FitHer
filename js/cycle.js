// Cycle phase estimation. This is a simplified 4-phase model based on cycle averages —
// not a medical prediction. Luteal phase length is relatively consistent (~14 days)
// across different cycle lengths, so ovulation is estimated backward from the next
// expected period rather than fixed at "day 14".
const MENSTRUAL_LENGTH = 5;
const LUTEAL_LENGTH = 14;

const PHASE_INFO = {
  menstrual: {
    label: "Menstrual",
    emoji: "🌙",
    energyLine: "Your energy may be running lower right now, and that's completely normal — rest counts as progress too.",
    routineNote: "we've kept today's routine gentle and low-impact",
    intensity: "light",
  },
  follicular: {
    label: "Follicular",
    emoji: "🌱",
    energyLine: "Energy tends to build during this phase — a great window to feel strong and push a little.",
    routineNote: "we've nudged today's routine up a notch to match your rising energy",
    intensity: "high",
  },
  ovulatory: {
    label: "Ovulatory",
    emoji: "☀️",
    energyLine: "This is often a natural energy peak — many feel their strongest and most motivated right now.",
    routineNote: "today's routine leans into that extra energy",
    intensity: "high",
  },
  luteal: {
    label: "Luteal",
    emoji: "🍂",
    energyLine: "Energy can start to dip as this phase goes on — a good time to ease off and listen to your body.",
    routineNote: "we've lightened today's routine to match",
    intensity: "light",
  },
};

// setup: { lastPeriodStart: "YYYY-MM-DD", cycleLength: number }
function getCyclePhase(setup, referenceDate = new Date()) {
  if (!setup || !setup.lastPeriodStart || !setup.cycleLength) return null;

  const start = new Date(setup.lastPeriodStart + "T00:00:00");
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  if (today < start) return null; // last period date is in the future; ignore

  const msPerDay = 86400000;
  const daysSince = Math.floor((today - start) / msPerDay);
  const cycleLength = setup.cycleLength;
  const dayInCycle = (daysSince % cycleLength) + 1; // 1-indexed

  const ovulationDay = Math.max(MENSTRUAL_LENGTH + 2, cycleLength - LUTEAL_LENGTH);
  const ovulatoryStart = Math.max(MENSTRUAL_LENGTH + 1, ovulationDay - 1);
  const ovulatoryEnd = Math.min(cycleLength, ovulationDay + 1);

  let phaseKey;
  if (dayInCycle <= MENSTRUAL_LENGTH) {
    phaseKey = "menstrual";
  } else if (dayInCycle < ovulatoryStart) {
    phaseKey = "follicular";
  } else if (dayInCycle <= ovulatoryEnd) {
    phaseKey = "ovulatory";
  } else {
    phaseKey = "luteal";
  }

  return { phaseKey, dayInCycle, cycleLength };
}

// Swaps in a gentler alternative exercise entirely, rather than just scaling volume down.
const LIGHT_SUBSTITUTES = {
  jumpingJacks: { exerciseId: "standingMarch", rounds: 3, durationSec: 30 },
  mountainClimbers: { exerciseId: "gentleStretch", rounds: 2, durationSec: 40 },
  jumpRope: { exerciseId: "stepTouch", rounds: 3, durationSec: 30 },
  pushups: { exerciseId: "inclinePushups", sets: 2, reps: 8 },
};

function scaleItem(item, ex, factor) {
  if (ex.logType === "reps") {
    return { ...item, reps: Math.max(6, Math.round(item.reps * factor)) };
  }
  return { ...item, durationSec: Math.max(10, Math.round(item.durationSec * factor)) };
}

function getPhaseAdjustedExercises(goalId, phaseKey) {
  const base = ROUTINES[goalId].exercises;
  const phase = PHASE_INFO[phaseKey];
  if (!phase) return base;

  return base.map((item) => {
    const ex = EXERCISES[item.exerciseId];
    if (phase.intensity === "light" && LIGHT_SUBSTITUTES[item.exerciseId]) {
      return { ...LIGHT_SUBSTITUTES[item.exerciseId] };
    }
    if (phase.intensity === "light" && ex.impact !== "low") {
      return scaleItem(item, ex, 0.75);
    }
    if (phase.intensity === "high" && ex.impact !== "low") {
      return scaleItem(item, ex, 1.2);
    }
    return item;
  });
}
