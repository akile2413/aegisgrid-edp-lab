/**
 * Client-side alert domain model.
 * This class has no DOM or view references.
 */

/** Standard event names used by the alert model. */
export const EVENTS = Object.freeze({
  ALERT_TRIGGERED: "alert:triggered",
  ALERT_RESOLVED: "alert:resolved"
});

/**
 * Stores active incidents and publishes domain events.
 */
export class AlertStateModel extends EventTarget {
  constructor() {
    super();
    /** @type {Map<string, object>} */
    this.alerts = new Map();
  }

  /**
   * Add or replace an active alert and synchronously publish its details.
   * @param {string} incidentId Unique incident identifier.
   * @param {string} severity Alert severity (for example, "critical").
   * @param {string} message Human-readable incident message.
   * @returns {object} The created alert.
   */
  triggerAlert(incidentId, severity, message) {
    if (!incidentId || !severity || typeof message !== "string") {
      throw new TypeError("incidentId, severity, and message are required.");
    }

    const detail = {
      incidentId: String(incidentId),
      severity: String(severity),
      message,
      timestamp: new Date().toISOString()
    };

    this.alerts.set(detail.incidentId, detail);
    this.dispatchEvent(new CustomEvent(EVENTS.ALERT_TRIGGERED, {
      bubbles: true,
      detail
    }));
    return detail;
  }

  /**
   * Resolve an active alert and publish its identifier.
   * @param {string} incidentId Identifier of the alert to resolve.
   * @returns {boolean} True when an active alert was removed.
   */
  resolveAlert(incidentId) {
    const id = String(incidentId);
    const existed = this.alerts.delete(id);
    this.dispatchEvent(new CustomEvent(EVENTS.ALERT_RESOLVED, {
      bubbles: true,
      detail: { incidentId: id, timestamp: new Date().toISOString() }
    }));
    return existed;
  }

  /** @returns {object[]} A snapshot of active alerts. */
  getActiveAlerts() {
    return [...this.alerts.values()];
  }
}
