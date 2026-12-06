import test from "node:test";
import assert from "node:assert/strict";
import { AlertStateModel, EVENTS } from "../src/client/AlertStateModel.js";

test("triggerAlert dispatches a structured synchronous CustomEvent", () => {
  const model = new AlertStateModel();
  let received;
  model.addEventListener(EVENTS.ALERT_TRIGGERED, (event) => { received = event; });

  const alert = model.triggerAlert("INC-1", "critical", "High water level");
  assert.ok(received instanceof Event);
  assert.equal(received.detail.incidentId, "INC-1");
  assert.equal(received.detail.severity, "critical");
  assert.equal(received.detail.message, "High water level");
  assert.ok(received.detail.timestamp);
  assert.equal(model.getActiveAlerts().length, 1);
  assert.equal(alert.incidentId, "INC-1");
});

test("resolveAlert dispatches the resolved ID and removes active state", () => {
  const model = new AlertStateModel();
  model.triggerAlert("INC-2", "normal", "Routine reading");
  let resolvedId;
  model.addEventListener(EVENTS.ALERT_RESOLVED, (event) => {
    resolvedId = event.detail.incidentId;
  });

  assert.equal(model.resolveAlert("INC-2"), true);
  assert.equal(resolvedId, "INC-2");
  assert.equal(model.getActiveAlerts().length, 0);
});

test("synthetic event spy can prevent default and listener cleanup works", () => {
  const target = new EventTarget();
  let calls = 0;
  const handler = (event) => {
    calls += 1;
    event.preventDefault();
  };
  target.addEventListener("sample", handler);
  const first = new Event("sample", { cancelable: true });
  target.dispatchEvent(first);
  assert.equal(first.defaultPrevented, true);
  assert.equal(calls, 1);

  target.removeEventListener("sample", handler);
  target.dispatchEvent(new Event("sample", { cancelable: true }));
  assert.equal(calls, 1);
});
