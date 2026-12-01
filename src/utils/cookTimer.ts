export function restoreCookTimerState(
  timerRunning: boolean,
  timerDeadline: number | null,
  storedSeconds: number | null,
  now = Date.now(),
) {
  const running = timerRunning && timerDeadline !== null && timerDeadline > now;
  const seconds = running && timerDeadline !== null
    ? Math.ceil((timerDeadline - now) / 1000)
    : timerRunning && timerDeadline !== null && timerDeadline <= now
      ? 0
      : storedSeconds;
  return { running, deadline: running ? timerDeadline : null, seconds };
}
