import { useState } from "react";

const NODES = [
  {
    id: "trigger",
    emoji: "⏰",
    label: "Schedule Trigger",
    sub: "Every 6 Hours",
    color: "#a78bfa",
    bg: "#1e1030",
    x: 0,
  },
  {
    id: "health",
    emoji: "🔍",
    label: "Check Backend",
    sub: "Health ping",
    color: "#60a5fa",
    bg: "#0f1e30",
    x: 1,
  },
  {
    id: "trends",
    emoji: "📈",
    label: "Scrape Trends",
    sub: "HN · Reddit · GitHub",
    color: "#34d399",
    bg: "#0f2820",
    x: 2,
  },
  {
    id: "topic",
    emoji: "🤖",
    label: "AI Pick Topic",
    sub: "Gemini selects best",
    color: "#00ff88",
    bg: "#0a2518",
    x: 3,
  },
  {
    id: "thread",
    emoji: "✍️",
    label: "Generate Thread",
    sub: "8–10 tweets",
    color: "#f59e0b",
    bg: "#201808",
    x: 4,
  },
  {
    id: "hashtags",
    emoji: "#️⃣",
    label: "Hashtags",
    sub: "Niche · Medium · Viral",
    color: "#fb923c",
    bg: "#201208",
    x: 5,
    branch: "top",
  },
  {
    id: "image",
    emoji: "🖼️",
    label: "Generate Image",
    sub: "Pollinations AI",
    color: "#f472b6",
    bg: "#200818",
    x: 5,
    branch: "bottom",
  },
  {
    id: "merge",
    emoji: "🔗",
    label: "Merge Results",
    sub: "Combine outputs",
    color: "#818cf8",
    bg: "#101028",
    x: 6,
  },
  {
    id: "format",
    emoji: "📋",
    label: "Format Data",
    sub: "Build sheet row",
    color: "#38bdf8",
    bg: "#081828",
    x: 7,
  },
  {
    id: "sheets",
    emoji: "📊",
    label: "Google Sheets",
    sub: "Add to queue",
    color: "#4ade80",
    bg: "#082018",
    x: 8,
  },
  {
    id: "dashboard",
    emoji: "💾",
    label: "Save to Dashboard",
    sub: "Local JSON store",
    color: "#a3e635",
    bg: "#101808",
    x: 9,
  },
  {
    id: "done",
    emoji: "🎉",
    label: "Done",
    sub: "Awaiting next run",
    color: "#facc15",
    bg: "#201800",
    x: 10,
  },
];

const DETAILS = {
  trigger:   { title: "Schedule Trigger",   desc: "Fires automatically every 6 hours using n8n's built-in scheduler. No manual input needed.", badge: "CRON" },
  health:    { title: "Health Check",        desc: "Pings GET /api/webhook/status to confirm the backend is online before proceeding.", badge: "HTTP GET" },
  trends:    { title: "Scrape Trends",       desc: "Calls POST /api/trends/refresh — scrapes Hacker News, Reddit, GitHub Trending, Product Hunt and scores each topic.", badge: "HTTP POST" },
  topic:     { title: "AI Topic Selector",   desc: "Sends top 20 trends to Gemini AI which picks the best topic based on viral score, recency, and engagement potential.", badge: "GEMINI AI" },
  thread:    { title: "Thread Generator",    desc: "Generates a full 8–10 tweet thread with hook, content, tips, and an engagement question at the end.", badge: "GEMINI AI" },
  hashtags:  { title: "Hashtag Strategy",    desc: "Generates 5 niche + 3 medium + 2 viral hashtags tailored to the topic and category.", badge: "GEMINI AI" },
  image:     { title: "Image Generator",     desc: "Generates a 1200×675 Twitter header image via Pollinations AI (free, no key needed).", badge: "POLLINATIONS" },
  merge:     { title: "Merge Results",       desc: "Combines hashtag and image outputs back into a single data stream using n8n's Merge node.", badge: "n8n NODE" },
  format:    { title: "Format for Sheets",   desc: "JavaScript code node that builds a clean row: Date, Topic, Hook, Full Thread, Hashtags, Image URL, Status = ⏳ Review.", badge: "JS CODE" },
  sheets:    { title: "Google Sheets",       desc: "Appends a new row to your 'Content Queue' sheet. Change Status column from ⏳ Review → ✅ Posted after publishing.", badge: "GOOGLE API" },
  dashboard: { title: "Save to Dashboard",   desc: "Also saves to local JSON via POST /api/webhook/save-content so you can review in your app's Content History page.", badge: "HTTP POST" },
  done:      { title: "Complete",            desc: "Workflow ends. All content is in Google Sheets and your dashboard, ready for review and posting.", badge: "COMPLETE" },
};

const SHEET_COLUMNS = [
  { col: "Date",        color: "#818cf8" },
  { col: "Time",        color: "#818cf8" },
  { col: "Topic",       color: "#34d399" },
  { col: "Category",    color: "#34d399" },
  { col: "Viral Score", color: "#f59e0b" },
  { col: "Hook Tweet",  color: "#f59e0b" },
  { col: "Full Thread", color: "#60a5fa" },
  { col: "Tweet Count", color: "#60a5fa" },
  { col: "Hashtags",    color: "#fb923c" },
  { col: "Image URL",   color: "#f472b6" },
  { col: "Status",      color: "#4ade80" },
  { col: "Notes",       color: "#a78bfa" },
  { col: "Posted At",   color: "#a78bfa" },
];

export default function WorkflowDiagram() {
  const [active, setActive] = useState(null);

  const mainFlow = NODES.filter(n => !n.branch);
  const topBranch = NODES.find(n => n.branch === "top");
  const botBranch = NODES.find(n => n.branch === "bottom");

  return (
    <div style={{
      background: "#07070f",
      minHeight: "100vh",
      fontFamily: "'Exo 2', 'Segoe UI', sans-serif",
      color: "#e2e8f0",
      padding: "32px 24px",
    }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{
          display: "inline-block",
          fontSize: 11,
          letterSpacing: 4,
          color: "#00ff88",
          fontFamily: "monospace",
          marginBottom: 8,
          padding: "4px 16px",
          border: "1px solid rgba(0,255,136,0.3)",
          borderRadius: 4,
        }}>
          n8n AUTOMATION PIPELINE
        </div>
        <h1 style={{
          fontSize: 28,
          fontWeight: 800,
          margin: "12px 0 6px",
          background: "linear-gradient(135deg, #00ff88, #00b4ff)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          Twitter AI Agent — Workflow
        </h1>
        <p style={{ color: "#64748b", fontSize: 14 }}>
          Runs every 6 hours · Scrape → AI Generate → Review in Google Sheets → Post
        </p>
      </div>

      {/* Main flow */}
      <div style={{ overflowX: "auto", paddingBottom: 16 }}>
        <div style={{ minWidth: 960, position: "relative" }}>

          {/* Top row: nodes before branch (x 0–4) */}
          <div style={{ display: "flex", alignItems: "center", marginBottom: 0 }}>
            {mainFlow.filter(n => n.x <= 4).map((node, i, arr) => (
              <div key={node.id} style={{ display: "flex", alignItems: "center" }}>
                <NodeCard node={node} active={active} setActive={setActive} />
                {i < arr.length - 1 && <Arrow color={node.color} />}
              </div>
            ))}
            {/* Branch fork arrow going down-right */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "0 4px" }}>
              <Arrow color="#f59e0b" label="↗" />
            </div>
          </div>

          {/* Branch rows */}
          <div style={{ display: "flex", marginLeft: 580 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Top branch */}
              <div style={{ display: "flex", alignItems: "center" }}>
                <BranchLine color={topBranch.color} direction="up" />
                <NodeCard node={topBranch} active={active} setActive={setActive} />
                <BranchLine color={topBranch.color} direction="right" />
              </div>
              {/* Bottom branch */}
              <div style={{ display: "flex", alignItems: "center" }}>
                <BranchLine color={botBranch.color} direction="down" />
                <NodeCard node={botBranch} active={active} setActive={setActive} />
                <BranchLine color={botBranch.color} direction="right" />
              </div>
            </div>

            {/* Merge + rest of flow */}
            <div style={{ display: "flex", alignItems: "center", marginLeft: 8 }}>
              {mainFlow.filter(n => n.x >= 6).map((node, i, arr) => (
                <div key={node.id} style={{ display: "flex", alignItems: "center" }}>
                  <NodeCard node={node} active={active} setActive={setActive} />
                  {i < arr.length - 1 && <Arrow color={node.color} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {active && (
        <div style={{
          margin: "32px auto",
          maxWidth: 600,
          background: `${NODES.find(n => n.id === active)?.bg}cc`,
          border: `1px solid ${NODES.find(n => n.id === active)?.color}40`,
          borderRadius: 16,
          padding: 24,
          animation: "fadeIn 0.2s ease",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <span style={{ fontSize: 28 }}>{NODES.find(n => n.id === active)?.emoji}</span>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: NODES.find(n => n.id === active)?.color }}>
                  {DETAILS[active]?.title}
                </h3>
                <span style={{
                  fontSize: 9,
                  fontFamily: "monospace",
                  letterSpacing: 1,
                  padding: "2px 8px",
                  borderRadius: 4,
                  background: `${NODES.find(n => n.id === active)?.color}20`,
                  color: NODES.find(n => n.id === active)?.color,
                  border: `1px solid ${NODES.find(n => n.id === active)?.color}40`,
                }}>
                  {DETAILS[active]?.badge}
                </span>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>
                {DETAILS[active]?.desc}
              </p>
            </div>
          </div>
        </div>
      )}
      {!active && (
        <p style={{ textAlign: "center", color: "#334155", fontSize: 13, marginTop: 24 }}>
          Click any node to see details
        </p>
      )}

      {/* Google Sheets preview */}
      <div style={{ maxWidth: 1100, margin: "40px auto 0" }}>
        <div style={{
          fontSize: 11, letterSpacing: 3, color: "#4ade80",
          fontFamily: "monospace", marginBottom: 14, textAlign: "center",
        }}>
          📊 GOOGLE SHEETS — CONTENT QUEUE
        </div>
        <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid rgba(74,222,128,0.2)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
            <thead>
              <tr style={{ background: "rgba(74,222,128,0.08)" }}>
                {SHEET_COLUMNS.map(c => (
                  <th key={c.col} style={{
                    padding: "10px 12px",
                    textAlign: "left",
                    fontFamily: "monospace",
                    letterSpacing: 1,
                    fontSize: 10,
                    color: c.color,
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    whiteSpace: "nowrap",
                  }}>{c.col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["3/6/26", "06:00", "Future of AI Coding Tools", "tech", "87", "🧵 AI coding tools are about to change everything...", "1/ AI coding...", "9", "#AITools #DevLife", "https://pollinations...", "⏳ Review", "", ""],
                ["3/6/26", "12:00", "Best Gaming GPUs 2026",    "gaming","74", "🧵 The GPU wars just got interesting...",               "1/ GPU prices...", "8", "#Gaming #GPU",   "https://pollinations...", "✅ Posted",  "Great engagement", "3/6/26 2pm"],
              ].map((row, ri) => (
                <tr key={ri} style={{ background: ri % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{
                      padding: "8px 12px",
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      color: ci === 10
                        ? cell === "✅ Posted" ? "#4ade80" : "#f59e0b"
                        : "#94a3b8",
                      fontFamily: ci <= 1 || ci === 4 ? "monospace" : "inherit",
                      maxWidth: 140,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      fontWeight: ci === 10 ? 700 : 400,
                    }}>{cell || "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ textAlign: "center", color: "#334155", fontSize: 12, marginTop: 10 }}>
          Change <span style={{ color: "#f59e0b" }}>⏳ Review</span> → <span style={{ color: "#4ade80" }}>✅ Posted</span> after publishing to Twitter
        </p>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse  { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
      `}</style>
    </div>
  );
}

function NodeCard({ node, active, setActive }) {
  const isActive = active === node.id;
  return (
    <div
      onClick={() => setActive(isActive ? null : node.id)}
      style={{
        cursor: "pointer",
        background: isActive ? node.bg : "#0d0d1a",
        border: `1.5px solid ${isActive ? node.color : "rgba(255,255,255,0.07)"}`,
        borderRadius: 14,
        padding: "12px 14px",
        minWidth: 110,
        maxWidth: 120,
        textAlign: "center",
        transition: "all 0.2s",
        boxShadow: isActive ? `0 0 20px ${node.color}30` : "none",
        transform: isActive ? "translateY(-3px)" : "none",
        position: "relative",
      }}
    >
      {/* Pulse dot */}
      <div style={{
        position: "absolute",
        top: 8, right: 8,
        width: 6, height: 6,
        borderRadius: "50%",
        background: node.color,
        animation: "pulse 2s infinite",
      }} />
      <div style={{ fontSize: 22, marginBottom: 5 }}>{node.emoji}</div>
      <div style={{
        fontSize: 11,
        fontWeight: 700,
        color: isActive ? node.color : "#e2e8f0",
        lineHeight: 1.3,
        marginBottom: 3,
      }}>{node.label}</div>
      <div style={{
        fontSize: 9,
        color: "#475569",
        lineHeight: 1.4,
        fontFamily: "monospace",
      }}>{node.sub}</div>
    </div>
  );
}

function Arrow({ color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", margin: "0 2px" }}>
      <div style={{ width: 20, height: 1.5, background: `linear-gradient(90deg, ${color}60, ${color})` }} />
      <div style={{
        width: 0, height: 0,
        borderTop: "4px solid transparent",
        borderBottom: "4px solid transparent",
        borderLeft: `6px solid ${color}`,
      }} />
    </div>
  );
}

function BranchLine({ color, direction }) {
  const styles = {
    up:    { width: 24, height: 1.5, background: `linear-gradient(90deg, ${color}60, ${color})`, marginRight: 2 },
    down:  { width: 24, height: 1.5, background: `linear-gradient(90deg, ${color}60, ${color})`, marginRight: 2 },
    right: { width: 24, height: 1.5, background: `linear-gradient(90deg, ${color}, ${color}60)`, marginLeft: 2 },
  };
  return <div style={styles[direction]} />;
}
