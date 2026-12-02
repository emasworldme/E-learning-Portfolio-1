/* Walled Garden · Konfiguration
   apiUrl: Adresse des institutionell betriebenen Backends (server.mjs), z. B. "https://walledgarden.uni-jena.de/api/chat".
   WICHTIG: Niemals API-Keys hier eintragen – der Schlüssel liegt nur auf dem Server. */
window.WG_CONFIG = {
  apiUrl: "",
  requestTimeoutMs: 45000,
  showSourceHint: false,   // true = dezentes „Woher weiß ich das?“ (nur Titel) unter Antworten
  showSourcePanel: false,  // true = alte Quellenliste unter dem Chat wieder einblenden
  showModeNote: false
};
