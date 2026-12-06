# AegisGrid — Decoupled Incident Telemetry & Alert System

IT 307 / 307L • Event-Driven Programming • Module IV Laboratory

## Overview

AegisGrid is a sample incident telemetry and alert subsystem. It demonstrates a
client-side `EventTarget` domain model, a server-side Node.js `EventEmitter`
broker, listener cleanup, accessible and XSS-safe DOM rendering, native
`node:test` tests, and GitHub Actions CI.

## Architecture

```text
Sensor packet
    |
    v
TelemetryBroker (Node.js EventEmitter)
    |-- telemetry:normal
    |-- telemetry:critical
    `-- error (TypeError for invalid packet)

AlertStateModel (EventTarget)
    |-- alert:triggered (CustomEvent + detail)
    `-- alert:resolved (CustomEvent + detail)
             |
             v
      IncidentWidget
      |-- textContent rendering
      |-- ARIA alert/status roles
      `-- destroy() listener cleanup
```

## Event topic contract

| Layer | Event | Payload |
|---|---|---|
| Client | `alert:triggered` | `{ incidentId, severity, message, timestamp }` |
| Client | `alert:resolved` | `{ incidentId, timestamp }` |
| Server | `telemetry:critical` | `{ sensorId, reading, unit, timestamp }` |
| Server | `telemetry:normal` | `{ sensorId, reading, unit, timestamp }` |
| Server | `error` | `TypeError` describing an invalid packet |

The broker treats readings greater than or equal to its configured critical
threshold (default: `80`) as critical.

## Requirements

- Node.js 18 or newer
- npm (included with Node.js)

## Local setup

```bash
git clone <your-github-repository-url>
cd aegisgrid-edp-lab
npm test
```

To run the sample dashboard, open `src/client/index.html` using a local static
web server (for example, the VS Code Live Server extension). The dashboard
uses ES modules and should not be opened directly with a `file://` URL.

## Project structure

```text
aegisgrid-edp-lab/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── client/
│   │   ├── AlertStateModel.js
│   │   ├── IncidentWidget.js
│   │   └── index.html
│   └── server/
│       └── TelemetryBroker.js
├── tests/
│   ├── telemetry.test.js
│   └── client-events.test.js
├── README.md
└── package.json
```

## Git workflow suggested by the laboratory

Create short-lived feature branches and merge them into `main` through pull
requests:

```bash
git switch -c feat/custom-events
# implement and commit the client domain model
git add .
git commit -m "feat: add alert custom event model"

git switch main
git switch -c feat/telemetry-broker
# implement and commit the telemetry broker
git add .
git commit -m "feat: add telemetry ingestion broker"

git switch main
git switch -c feat/async-tests
# add tests and CI workflow
git add .
git commit -m "test: add telemetry tests and CI workflow"
```

Open a pull request for each feature branch, merge it into `main`, and confirm
that the GitHub Actions workflow passes. Protect `main` in repository settings
if required by your instructor.

## Safety and accessibility notes

- Dynamic sensor content is inserted with `textContent`, never `innerHTML`.
- The dashboard uses semantic buttons for keyboard operation.
- The widget uses cached listener references and removes them in `destroy()`.
- The broker's runner should register an `error` listener before ingesting
  packets because an unhandled EventEmitter `error` event terminates Node.js.
