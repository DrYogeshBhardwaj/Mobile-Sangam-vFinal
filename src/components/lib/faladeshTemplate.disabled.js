// src/lib/faladeshTemplate.js
// Utility to fetch narrative (hi/en) dynamically with cache-buster

export async function getNarrative(lang = "hi") {
  try {
    const filePath = "/public/i18n/" + (lang === "en" ? "en" : "hi") + ".json?v=" + Date.now();
    const res = await fetch(filePath);
    if (!res.ok) throw new Error("i18n fetch failed: " + res.status);
    const j = await res.json();
    return j.report && j.report.narrative ? j.report.narrative : "";
  } catch (e) {
    console.error("Narrative load error:", e);
    return "";
  }
}
