import { EventEmitter } from "node:events";

/**
 * Validates incoming telemetry packets and emits normalized telemetry events.
 */
export class TelemetryBroker extends EventEmitter {
  /**
   * @param {{criticalThreshold?: number}} options Broker configuration.
   */
  constructor({ criticalThreshold = 80 } = {}) {
    super();
    this.criticalThreshold = criticalThreshold;
  }

  /**
   * Validate and route one sensor packet.
   * Invalid packets emit an explicit TypeError on the error channel.
   * @param {{sensorId:string, reading:number, unit:string}} packet Sensor data.
   * @returns {boolean} True when the packet was accepted.
   */
  ingestPacket(packet) {
    const valid = packet
      && typeof packet.sensorId === "string" && packet.sensorId.trim() !== ""
      && typeof packet.reading === "number" && Number.isFinite(packet.reading)
      && typeof packet.unit === "string" && packet.unit.trim() !== "";

    if (!valid) {
      this.emit("error", new TypeError(
        "Invalid telemetry packet: sensorId, numeric reading, and unit are required."
      ));
      return false;
    }

    const telemetry = {
      sensorId: packet.sensorId,
      reading: packet.reading,
      unit: packet.unit,
      timestamp: new Date().toISOString()
    };

    this.emit(
      packet.reading >= this.criticalThreshold ? "telemetry:critical" : "telemetry:normal",
      telemetry
    );
    return true;
  }

  /**
   * Remove registered listeners during worker shutdown.
   */
  shutdown() {
    this.removeAllListeners();
  }
}
