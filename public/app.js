import {
  formatDate,
  formatDateTime,
  getDayOfYear,
  getISOWeekParts,
  getISOWeekString,
  getMoonPhase,
  getNewYearCountdownString,
  getQuarterInfo,
  isLeapYear,
} from "./date-utils.mjs";
import { SOLSTICE_TABLE, SOLSTICE_TABLE_END_YEAR } from "./solstice-data.js";

const DEFAULT_TIMEZONE =
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const DEFAULT_LOCALE = Intl.DateTimeFormat().resolvedOptions().locale || "en-US";

const els = {
  currentYear: document.getElementById("currentYear"),
  currentDate: document.getElementById("currentDate"),
  weekNumber: document.getElementById("weekNumber"),
  isoWeek: document.getElementById("isoWeek"),
  dayOfYear: document.getElementById("dayOfYear"),
  totalDays: document.getElementById("totalDays"),
  yearProgress: document.getElementById("yearProgress"),
  progressFill: document.getElementById("progressFill"),
  quarterMain: document.getElementById("quarterMain"),
  quarterYear: document.getElementById("quarterYear"),
  newYearCountdown: document.getElementById("newYearCountdown"),
  solsticeText: document.getElementById("solsticeText"),
  moonPhaseText: document.getElementById("moonPhaseText"),
  gmtTime: document.getElementById("gmtTime"),
  utcTime: document.getElementById("utcTime"),
  unixTime: document.getElementById("unixTime"),
};

function setTextIfChanged(el, text) {
  if (el && el.textContent !== text) {
    el.textContent = text;
  }
}

function getNextSolstice(now) {
  for (const s of SOLSTICE_TABLE) {
    if (s.date > now) {
      return s;
    }
  }
  return null;
}

function formatSolsticeCountdown(now, targetDate) {
  const diffMs = targetDate - now;
  if (diffMs < 86400000) {
    const hours = Math.max(1, Math.ceil(diffMs / 3600000));
    return `in ${hours} hour${hours !== 1 ? "s" : ""}`;
  }

  const days = Math.ceil(diffMs / 86400000);
  return `${days} day${days !== 1 ? "s" : ""} left`;
}

function updateSolsticeInfo(now) {
  const next = getNextSolstice(now);

  if (!next) {
    setTextIfChanged(els.solsticeText, `No data beyond ${SOLSTICE_TABLE_END_YEAR}`);
    return;
  }

  const dateLabel = next.date.toLocaleDateString(DEFAULT_LOCALE, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: DEFAULT_TIMEZONE,
  });
  const countdownText = formatSolsticeCountdown(now, next.date);
  setTextIfChanged(els.solsticeText, `${next.name} — ${dateLabel} (${countdownText})`);
}

function updateUI(now) {
  const year = now.getFullYear();
  const totalDays = isLeapYear(year) ? 366 : 365;

  setTextIfChanged(els.currentYear, String(year));
  setTextIfChanged(
    els.currentDate,
    `${formatDate(now, {
      locale: DEFAULT_LOCALE,
      timeZone: DEFAULT_TIMEZONE,
    })} · ${DEFAULT_TIMEZONE}`
  );

  const { weekNo } = getISOWeekParts(now);
  setTextIfChanged(els.weekNumber, String(weekNo));
  setTextIfChanged(els.isoWeek, getISOWeekString(now));

  const dayOfYear = getDayOfYear(now);
  setTextIfChanged(els.dayOfYear, String(dayOfYear));
  setTextIfChanged(els.totalDays, String(totalDays));

  const isoNow = now.toISOString();
  setTextIfChanged(
    els.gmtTime,
    `${formatDateTime(now, {
      locale: "en-CA",
      timeZone: DEFAULT_TIMEZONE,
      hour12: false,
    })} (${DEFAULT_TIMEZONE})`
  );
  els.gmtTime.setAttribute("datetime", isoNow);

  setTextIfChanged(
    els.utcTime,
    `${formatDateTime(now, {
      locale: "en-CA",
      timeZone: "UTC",
      hour12: false,
    })} (UTC)`
  );
  els.utcTime.setAttribute("datetime", isoNow);

  setTextIfChanged(els.unixTime, String(Math.floor(now.getTime() / 1000)));

  const progressPercent = ((dayOfYear / totalDays) * 100).toFixed(1);
  setTextIfChanged(els.yearProgress, `${progressPercent}%`);
  els.progressFill.style.width = `${progressPercent}%`;

  setTextIfChanged(els.quarterMain, getQuarterInfo(now));
  setTextIfChanged(els.quarterYear, String(year));

  setTextIfChanged(els.moonPhaseText, getMoonPhase(now));
  setTextIfChanged(els.newYearCountdown, getNewYearCountdownString(now));
}

let clockIntervalId = null;

function tickClock() {
  const now = new Date();
  updateUI(now);
  updateSolsticeInfo(now);
}

function startClock() {
  if (clockIntervalId !== null) return;
  tickClock();
  clockIntervalId = setInterval(tickClock, 1000);
}

function stopClock() {
  if (clockIntervalId === null) return;
  clearInterval(clockIntervalId);
  clockIntervalId = null;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopClock();
  } else {
    startClock();
  }
});

startClock();
