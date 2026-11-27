// Hardcode the downtime window here. Set ENABLED to false to switch it off.
// START format: "DD-MM-YYYY HH:MM:SS AM/PM", interpreted as IST (+05:30).
export const MAINTENANCE_CONFIG = {
  ENABLED: true,
  START:  null, //"06-10-2026 12:28:00 PM",
  DURATION_MINUTES:  null, //60,
  TITLE: "Service Under Maintenance",
  // Use \n to start a new line.
  MESSAGE:
    "We are performing scheduled maintenance to improve your experience.\nPlease do not perform any activity until the service is back.",
};

