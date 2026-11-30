const VIETNAM_TIME_ZONE = 7;
const SYNODIC_MONTH = 29.530588853;

export type VietnameseLunarDate = {
  day: number;
  month: number;
  year: number;
  leapMonth: boolean;
};

function julianDay(day: number, month: number, year: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const gregorian = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  if (gregorian >= 2299161) return gregorian;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

function newMoon(k: number): number {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const dr = Math.PI / 180;
  let jd = 2415020.75933 + SYNODIC_MONTH * k + 0.0001178 * t2 - 0.000000155 * t3;
  jd += 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * dr);
  const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const moonM = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  let correction = (0.1734 - 0.000393 * t) * Math.sin(m * dr) + 0.0021 * Math.sin(2 * m * dr);
  correction -= 0.4068 * Math.sin(moonM * dr) + 0.0161 * Math.sin(2 * moonM * dr);
  correction -= 0.0004 * Math.sin(3 * moonM * dr);
  correction += 0.0104 * Math.sin(2 * f * dr) - 0.0051 * Math.sin((m + moonM) * dr);
  correction -= 0.0074 * Math.sin((m - moonM) * dr) + 0.0004 * Math.sin((2 * f + m) * dr);
  correction -= 0.0004 * Math.sin((2 * f - m) * dr) - 0.0006 * Math.sin((2 * f + moonM) * dr);
  correction += 0.001 * Math.sin((2 * f - moonM) * dr) + 0.0005 * Math.sin((2 * moonM + m) * dr);
  const deltaT = t < -11
    ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
    : -0.000278 + 0.000265 * t + 0.000262 * t2;
  return jd + correction - deltaT;
}

function newMoonDay(k: number): number {
  return Math.floor(newMoon(k) + 0.5 + VIETNAM_TIME_ZONE / 24);
}

function sunLongitudeSector(dayNumber: number): number {
  const t = (dayNumber - 2451545.5 - VIETNAM_TIME_ZONE / 24) / 36525;
  const t2 = t * t;
  const dr = Math.PI / 180;
  const m = 357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
  const l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
  let delta = (1.9146 - 0.004817 * t - 0.000014 * t2) * Math.sin(dr * m);
  delta += (0.019993 - 0.000101 * t) * Math.sin(2 * dr * m) + 0.00029 * Math.sin(3 * dr * m);
  let longitude = (l0 + delta) * dr;
  longitude -= Math.PI * 2 * Math.floor(longitude / (Math.PI * 2));
  return Math.floor(longitude / Math.PI * 6);
}

function lunarMonth11(year: number): number {
  const off = julianDay(31, 12, year) - 2415021;
  const k = Math.floor(off / SYNODIC_MONTH);
  let monthStart = newMoonDay(k);
  if (sunLongitudeSector(monthStart) >= 9) monthStart = newMoonDay(k - 1);
  return monthStart;
}

function leapMonthOffset(month11: number): number {
  const k = Math.floor((month11 - 2415021.076998695) / SYNODIC_MONTH + 0.5);
  let last = 0;
  let offset = 1;
  let arc = sunLongitudeSector(newMoonDay(k + offset));
  do {
    last = arc;
    offset += 1;
    arc = sunLongitudeSector(newMoonDay(k + offset));
  } while (arc !== last && offset < 14);
  return offset - 1;
}

/** Convert a local Gregorian date to the Vietnamese lunisolar calendar (UTC+7). */
export function solarToVietnameseLunar(date: Date): VietnameseLunarDate {
  const dayNumber = julianDay(date.getDate(), date.getMonth() + 1, date.getFullYear());
  const k = Math.floor((dayNumber - 2415021) / SYNODIC_MONTH);
  let monthStart = newMoonDay(k + 1);
  if (monthStart > dayNumber) monthStart = newMoonDay(k);

  let month11 = lunarMonth11(date.getFullYear());
  let nextMonth11 = month11;
  let lunarYear = date.getFullYear();
  if (month11 >= monthStart) {
    month11 = lunarMonth11(lunarYear - 1);
  } else {
    nextMonth11 = lunarMonth11(lunarYear + 1);
  }

  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - month11) / 29);
  let lunarMonth = diff + 11;
  let leapMonth = false;
  if (nextMonth11 - month11 > 365) {
    const leapDiff = leapMonthOffset(month11);
    if (diff >= leapDiff) {
      lunarMonth = diff + 10;
      if (diff === leapDiff) leapMonth = true;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: lunarDay, month: lunarMonth, year: lunarYear, leapMonth };
}

export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function dateFromLocalKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}
