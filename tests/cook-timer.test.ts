import test from "node:test";
import assert from "node:assert/strict";
import { restoreCookTimerState } from "../src/utils/cookTimer.ts";

test("a timer whose deadline passed while the app was closed restores as finished", () => {
  assert.deepEqual(restoreCookTimerState(true, 9_000, null, 10_000), {
    running: false,
    deadline: null,
    seconds: 0,
  });
});

test("an active timer restores its remaining time from the deadline", () => {
  assert.deepEqual(restoreCookTimerState(true, 11_500, null, 10_000), {
    running: true,
    deadline: 11_500,
    seconds: 2,
  });
});

test("a paused timer restores its stored time without starting", () => {
  assert.deepEqual(restoreCookTimerState(false, null, 75, 10_000), {
    running: false,
    deadline: null,
    seconds: 75,
  });
});
