/**
 * Accessible, memory-safe DOM view for one incident alert.
 */
export class IncidentWidget {
  /**
   * @param {EventTarget} model AlertStateModel or compatible event target.
   * @param {HTMLElement} container Parent element for the widget.
   */
  constructor(model, container) {
    this.model = model;
    this.container = container;
    this.element = document.createElement("section");
    this.element.className = "incident-widget";
    this.element.setAttribute("aria-label", "Incident alert");

    this.messageElement = document.createElement("p");
    this.messageElement.className = "incident-message";
    this.element.append(this.messageElement);

    this.dismissButton = document.createElement("button");
    this.dismissButton.type = "button";
    this.dismissButton.textContent = "Acknowledge / Dismiss";
    this.element.append(this.dismissButton);

    // Cache the bound reference so destroy() can remove exactly this listener.
    this._onAlert = this.renderAlert.bind(this);
    this._onResolved = this.renderResolved.bind(this);
    this._onDismiss = this.destroy.bind(this);

    this.model.addEventListener("alert:triggered", this._onAlert);
    this.model.addEventListener("alert:resolved", this._onResolved);
    this.dismissButton.addEventListener("click", this._onDismiss, { once: true });
    this.container.append(this.element);
  }

  /**
   * Render alert content using textContent to prevent HTML injection.
   * @param {CustomEvent} event Alert event.
   */
  renderAlert(event) {
    const { incidentId, severity, message } = event.detail;
    this.element.dataset.incidentId = incidentId;
    this.element.setAttribute("role", severity === "critical" ? "alert" : "status");
    this.messageElement.textContent = `${severity.toUpperCase()}: ${message} (ID: ${incidentId})`;
  }

  /**
   * Announce that an incident has been resolved.
   * @param {CustomEvent} event Resolution event.
   */
  renderResolved(event) {
    this.element.setAttribute("role", "status");
    this.messageElement.textContent = `Incident ${event.detail.incidentId} resolved.`;
  }

  /**
   * Detach listeners, remove the widget, and release references.
   */
  destroy() {
    if (!this.model) return;
    this.model.removeEventListener("alert:triggered", this._onAlert);
    this.model.removeEventListener("alert:resolved", this._onResolved);
    this.dismissButton?.removeEventListener("click", this._onDismiss);
    this.element?.remove();
    this.model = null;
    this.container = null;
    this.element = null;
    this.messageElement = null;
    this.dismissButton = null;
    this._onAlert = null;
    this._onResolved = null;
    this._onDismiss = null;
  }
}
