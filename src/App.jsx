import { useState, useCallback } from "react";

const ACCENT = "#0EA5E9";
const BG = "#0F172A";
const CARD = "#1E293B";
const BORDER = "#334155";
const TEXT = "#E2E8F0";
const MUTED = "#94A3B8";
const SUCCESS = "#10B981";
const WARNING = "#F59E0B";

function parseFeedHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const items = doc.querySelectorAll("li");
  const entries = [];

  items.forEach((li) => {
    const entry = {};

    // Check if it's a text post (has body content)
    const isTextPost = li.querySelector("section[data-text-post='true']");
    const isPublic = li.querySelector("[data-public='true']");
    const isAgentPost = li.querySelector("[data-agent-post='true']");

    // Get metadata from small tags in header
    const smalls = li.querySelectorAll("header .details small");
    if (smalls.length > 0) {
      entry.timestamp = smalls[0]?.textContent?.trim() || "";
      entry.eventType = smalls[1]?.textContent?.replace("|", "").trim() || "";
      entry.actor = smalls[2]?.textContent?.replace("|", "").trim() || "";
    }

    // Get rich text body
    const richText = li.querySelector(
      "lightning-formatted-rich-text span[part='formatted-rich-text']",
    );
    if (richText) {
      entry.body = richText.textContent?.trim() || "";
      entry.isMessage = true;
    } else {
      entry.isMessage = false;
    }

    entry.isPublic = !!isPublic;
    entry.isAgent = !!isAgentPost;

    if (entry.timestamp || entry.body) {
      entries.push(entry);
    }
  });

  return entries;
}

function EventIcon({ type }) {
  const t = (type || "").toLowerCase();
  if (t.includes("outbound") || t.includes("email"))
    return <span style={{ color: ACCENT }}>📧</span>;
  if (t.includes("created")) return <span style={{ color: SUCCESS }}>✨</span>;
  if (t.includes("owner")) return <span style={{ color: WARNING }}>👤</span>;
  if (t.includes("status")) return <span style={{ color: "#A78BFA" }}>🔄</span>;
  if (t.includes("routed")) return <span style={{ color: "#FB923C" }}>🔀</span>;
  if (t.includes("response")) return <span style={{ color: SUCCESS }}>💬</span>;
  return <span>📌</span>;
}

function TimelineEntry({ entry, index }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        marginBottom: "4px",
        animation: `fadeIn 0.3s ease ${index * 0.05}s both`,
      }}
    >
      {/* Timeline line */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          minWidth: "32px",
        }}
      >
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            background: entry.isMessage
              ? entry.isAgent
                ? "#1D4ED8"
                : "#164E63"
              : CARD,
            border: `2px solid ${entry.isMessage ? (entry.isAgent ? ACCENT : SUCCESS) : BORDER}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            flexShrink: 0,
            zIndex: 1,
          }}
        >
          <EventIcon type={entry.eventType} />
        </div>
        <div
          style={{
            width: "2px",
            flex: 1,
            background: BORDER,
            minHeight: "16px",
          }}
        />
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          background: CARD,
          borderRadius: "10px",
          border: `1px solid ${entry.isMessage ? (entry.isAgent ? "#1E3A5F" : "#14423A") : BORDER}`,
          padding: "10px 14px",
          marginBottom: "8px",
          boxShadow: entry.isMessage ? "0 2px 8px rgba(0,0,0,0.3)" : "none",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "8px",
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  color: MUTED,
                  fontFamily: "monospace",
                }}
              >
                {entry.timestamp}
              </span>
              {entry.eventType && (
                <span
                  style={{
                    fontSize: "10px",
                    padding: "1px 6px",
                    borderRadius: "4px",
                    background: entry.isMessage
                      ? entry.isAgent
                        ? "#1E3A5F"
                        : "#0D3321"
                      : "#1E293B",
                    color: entry.isMessage
                      ? entry.isAgent
                        ? "#93C5FD"
                        : "#6EE7B7"
                      : MUTED,
                    border: `1px solid ${entry.isMessage ? (entry.isAgent ? "#2563EB" : "#059669") : BORDER}`,
                  }}
                >
                  {entry.eventType.replace("| ", "")}
                </span>
              )}
              {entry.isPublic && (
                <span style={{ fontSize: "10px", color: "#FCD34D" }}>
                  🌐 Public
                </span>
              )}
            </div>
            {entry.actor && (
              <div
                style={{
                  fontSize: "12px",
                  color: TEXT,
                  fontWeight: 500,
                  marginTop: "3px",
                }}
              >
                {entry.actor.replace("| ", "").replace("|", "").trim()}
              </div>
            )}
          </div>
          {entry.body && (
            <button
              onClick={() => setExpanded((v) => !v)}
              style={{
                background: "none",
                border: "none",
                color: MUTED,
                cursor: "pointer",
                fontSize: "16px",
                padding: "0",
              }}
            >
              {expanded ? "▲" : "▼"}
            </button>
          )}
        </div>

        {entry.body && expanded && (
          <div
            style={{
              marginTop: "8px",
              paddingTop: "8px",
              borderTop: `1px solid ${BORDER}`,
              fontSize: "13px",
              color: TEXT,
              lineHeight: "1.6",
              whiteSpace: "pre-wrap",
            }}
          >
            {entry.body}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [htmlInput, setHtmlInput] = useState("");
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");
  const [step, setStep] = useState("input"); // input | parsed
  const [copied, setCopied] = useState(false);

  const handleParse = useCallback(() => {
    if (!htmlInput.trim()) return;
    try {
      const parsed = parseFeedHTML(htmlInput);
      if (parsed.length === 0) {
        setError(
          "No feed entries found. Make sure you're pasting the full <ul>...</ul> HTML.",
        );
        return;
      }
      setEntries(parsed);
      setStep("parsed");
      setError("");
    } catch (e) {
      setError("Failed to parse HTML: " + e.message);
    }
  }, [htmlInput]);

  const handleReset = () => {
    setHtmlInput("");
    setEntries([]);
    setError("");
    setStep("input");
  };

  const downloadTxt = useCallback(() => {
    const lines = ["SALESFORCE CASE FEED", "=".repeat(40), ""];
    entries.forEach((e, i) => {
      lines.push(`[${String(i + 1).padStart(3, "0")}]`);
      lines.push(`TIMESTAMP : ${e.timestamp}`);
      if (e.eventType)
        lines.push(`EVENT     : ${e.eventType.replace(/^\|?\s*/, "")}`);
      if (e.actor)
        lines.push(
          `ACTOR     : ${e.actor
            .replace(/^\|?\s*/, "")
            .replace(/\|/g, "")
            .trim()}`,
        );
      if (e.isMessage)
        lines.push(
          `TYPE      : ${e.isAgent ? "Agent Message" : "Customer Message"} | ${e.isPublic ? "Public" : "Internal"}`,
        );
      if (e.body) {
        lines.push(`MESSAGE   :`);
        e.body.split("\n").forEach((l) => lines.push(`  ${l}`));
      }
      lines.push("-".repeat(40));
      lines.push("");
    });
    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sf-feed.txt";
    a.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  const copyResume = useCallback(() => {
    const messages = entries.filter((e) => e.isMessage && e.body);
    const lines = messages.map((e) => {
      const actor = e.actor?.replace(/^\|?\s*/, "").replace(/\|/g, "").trim() || "Unknown";
      const label = e.isAgent ? `[Support] ${actor}` : `[Customer] ${actor}`;
      return `${label} — ${e.timestamp}\n${e.body}`;
    });
    navigator.clipboard.writeText(lines.join("\n\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [entries]);

  const downloadJson = useCallback(() => {
    const payload = {
      exported_at: new Date().toISOString(),
      total_entries: entries.length,
      entries: entries.map((e, i) => ({
        index: i + 1,
        timestamp: e.timestamp,
        event_type: e.eventType?.replace(/^\|?\s*/, "") || null,
        actor:
          e.actor
            ?.replace(/^\|?\s*/, "")
            .replace(/\|/g, "")
            .trim() || null,
        is_message: e.isMessage,
        is_agent: e.isAgent,
        is_public: e.isPublic,
        body: e.body || null,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sf-feed.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  return (
    <div
      style={{
        minWidth: "100vw",
        minHeight: "100vh",
        background: BG,
        color: TEXT,
        fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif",
        padding: "24px 16px",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        textarea:focus { outline: none; border-color: ${ACCENT} !important; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: ${BG}; } ::-webkit-scrollbar-thumb { background: ${BORDER}; border-radius: 3px; }
      `}</style>

      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "28px", animation: "fadeIn 0.4s ease" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "6px",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #0EA5E9, #6366F1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
              }}
            >
              ⚡
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: "22px",
                fontWeight: 600,
                letterSpacing: "-0.3px",
              }}
            >
              Salesforce Feed Analyzer
            </h1>
          </div>
          <p style={{ margin: 0, color: MUTED, fontSize: "13px" }}>
            Paste a Salesforce case feed HTML → parse and visualize the timeline
          </p>
        </div>

        {/* Progress steps */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "24px" }}>
          {[
            ["input", "1. Paste HTML"],
            ["parsed", "2. Review Timeline"],
          ].map(([s, label]) => (
            <div
              key={s}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "8px",
                textAlign: "center",
                fontSize: "12px",
                fontWeight: 500,
                background:
                  step === s
                    ? ACCENT
                    : step === "parsed" && s === "input"
                      ? "#1E3A5F"
                      : CARD,
                color: step === s ? "white" : MUTED,
                border: `1px solid ${step === s ? ACCENT : BORDER}`,
                transition: "all 0.3s",
              }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Step 1: Input */}
        {step === "input" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  fontSize: "13px",
                  color: MUTED,
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Paste the Salesforce feed HTML (the{" "}
                <code style={{ color: ACCENT }}>&lt;ul&gt;...&lt;/ul&gt;</code>{" "}
                element)
              </label>
              <textarea
                value={htmlInput}
                onChange={(e) => setHtmlInput(e.target.value)}
                placeholder={"<ul lwc-...>\n  <li ...>...</li>\n  ...\n</ul>"}
                style={{
                  width: "100%",
                  minHeight: "220px",
                  background: CARD,
                  color: TEXT,
                  border: `1px solid ${BORDER}`,
                  borderRadius: "10px",
                  padding: "14px",
                  fontSize: "12px",
                  fontFamily: "'IBM Plex Mono', monospace",
                  resize: "vertical",
                  boxSizing: "border-box",
                  lineHeight: "1.5",
                  transition: "border-color 0.2s",
                }}
              />
            </div>
            {error && (
              <div
                style={{
                  color: "#F87171",
                  fontSize: "13px",
                  marginBottom: "12px",
                }}
              >
                ⚠ {error}
              </div>
            )}
            <button
              onClick={handleParse}
              disabled={!htmlInput.trim()}
              style={{
                background: htmlInput.trim()
                  ? `linear-gradient(135deg, ${ACCENT}, #6366F1)`
                  : BORDER,
                color: "white",
                border: "none",
                borderRadius: "8px",
                padding: "10px 24px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: htmlInput.trim() ? "pointer" : "not-allowed",
                transition: "all 0.2s",
              }}
            >
              Parse Feed →
            </button>
          </div>
        )}

        {/* Step 2: Timeline */}
        {step === "parsed" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <div>
                <span style={{ fontSize: "14px", fontWeight: 600 }}>
                  Timeline
                </span>
                <span
                  style={{ fontSize: "12px", color: MUTED, marginLeft: "8px" }}
                >
                  {entries.length} entries
                </span>
              </div>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <button
                  onClick={copyResume}
                  style={{
                    background: copied ? "#064E3B" : "none",
                    border: `1px solid ${copied ? SUCCESS : BORDER}`,
                    color: copied ? SUCCESS : MUTED,
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    transition: "all 0.2s",
                  }}
                >
                  {copied ? "✓ Copied" : "⎘ Copy Resume"}
                </button>
                <button
                  onClick={downloadTxt}
                  style={{
                    background: "none",
                    border: `1px solid ${BORDER}`,
                    color: MUTED,
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  ⬇ TXT
                </button>
                <button
                  onClick={downloadJson}
                  style={{
                    background: "none",
                    border: `1px solid ${BORDER}`,
                    color: MUTED,
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  ⬇ JSON
                </button>
                <button
                  onClick={handleReset}
                  style={{
                    background: "none",
                    border: `1px solid ${BORDER}`,
                    color: MUTED,
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  ← Reset
                </button>
              </div>
            </div>

            <div
              style={{
                maxHeight: "500px",
                overflowY: "auto",
                paddingRight: "4px",
              }}
            >
              {entries.map((entry, i) => (
                <TimelineEntry key={i} entry={entry} index={i} />
              ))}
              <div style={{ display: "flex", gap: "12px" }}>
                <div
                  style={{
                    minWidth: "32px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: BORDER,
                    }}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div
                style={{
                  color: "#F87171",
                  fontSize: "13px",
                  marginTop: "12px",
                }}
              >
                ⚠ {error}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
