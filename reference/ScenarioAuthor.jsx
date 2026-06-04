import React, { useState, useEffect, useCallback } from "react";

/* ------------------------------------------------------------------ *
 * 시나리오 저작 도구 — TD 지식 → 게임 콘텐츠
 * 워크플로: 폼 입력 → (AI 디스트랙터 초안 → TD 검수) → 라이브 미리보기 → 저장 → JSON 내보내기
 * 저장은 window.storage(세션 간 유지). 출력 JSON 을 레포 content 에 붙여넣는다.
 * ------------------------------------------------------------------ */

const C = {
  bg: "#0d1117", panel: "#161b22", panel2: "#1c2330",
  gold: "#d9b56b", goldHi: "#f0cf8a", text: "#e8e6df", sub: "#8b9099",
  red: "#e0524a", green: "#4caf7d", line: "#2a313c",
};
const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@600&display=swap');
@keyframes spin { to { transform: rotate(360deg) } }
`;

const CATEGORIES = [
  { v: "tda", l: "TDA 상황" }, { v: "dealing", l: "딜링 중" },
  { v: "exception", l: "예외" }, { v: "floor", l: "플로어" },
];
const ENGINES = [
  { v: "procedure", l: "절차" }, { v: "drill", l: "계산" }, { v: "quiz", l: "룰 판정" },
];
const TYPES = [
  { v: "seat", l: "좌석 선택" }, { v: "action", l: "동작/룰" }, { v: "num", l: "금액 계산" },
];
const GAMES = ["all", "holdem", "omaha", "stud", "draw"];
const STRUCTS = ["all", "nl", "pl", "fl"];

const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((p) => p[1]);
const blank = () => ({
  id: "scn_" + Date.now().toString(36),
  category: "tda", engine: "quiz", type: "seat", difficulty: 2,
  games: ["all"], structs: ["all"],
  prompt: "", correct: "", distractors: [{ value: "", note: "" }, { value: "", note: "" }, { value: "", note: "" }],
  why: "", ref: "",
});

const STORE_KEY = "scenarios";

export default function ScenarioAuthor() {
  const [view, setView] = useState("editor");
  const [f, setF] = useState(blank());
  const [lib, setLib] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiErr, setAiErr] = useState("");
  const [pick, setPick] = useState(null);
  const [saved, setSaved] = useState(false);
  const [exportText, setExportText] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await window.storage.get(STORE_KEY);
      if (r && r.value) setLib(JSON.parse(r.value));
    } catch { setLib([]); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const persist = async (arr) => {
    setLib(arr);
    try { await window.storage.set(STORE_KEY, JSON.stringify(arr)); } catch (e) { console.error(e); }
  };

  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setSaved(false); };
  const toggle = (k, v) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v]);
  const setDist = (i, key, v) => {
    const d = [...f.distractors]; d[i] = { ...d[i], [key]: v }; set("distractors", d);
  };

  const valid = f.prompt.trim() && String(f.correct).trim() && f.distractors.some((d) => String(d.value).trim());

  const save = async () => {
    if (!valid) return;
    const clean = { ...f, distractors: f.distractors.filter((d) => String(d.value).trim()) };
    const exists = lib.findIndex((x) => x.id === clean.id);
    const arr = exists >= 0 ? lib.map((x, i) => (i === exists ? clean : x)) : [...lib, clean];
    await persist(arr); setSaved(true);
  };
  const edit = (s) => { setF({ ...blank(), ...s }); setView("editor"); setPick(null); setSaved(false); };
  const del = async (id) => { await persist(lib.filter((x) => x.id !== id)); };
  const fresh = () => { setF(blank()); setPick(null); setSaved(false); };

  async function suggestDistractors() {
    setAiErr(""); setAiLoading(true);
    try {
      const typeHint = f.type === "seat"
        ? "오답은 좌석 번호(정수 문자열)."
        : f.type === "num" ? "오답은 금액(숫자)." : "오답은 짧은 한국어 동작/처리 설명.";
      const msg =
        `당신은 라이브 포커 토너먼트 룰 전문가(TDA 2024)입니다.\n` +
        `아래 딜러 시나리오에 대해, 실제 딜러가 현장에서 자주 범하는 '그럴듯한 오답' 3개를 만드세요.\n` +
        `무작위 오답 금지 — 각 오답은 실제로 나오는 실수여야 하고, 왜 그럴듯한지 한 줄 note 를 답니다.\n\n` +
        `유형: ${f.type}\n카테고리: ${f.category}\n질문: ${f.prompt}\n정답: ${f.correct}\n\n${typeHint}\n\n` +
        `반드시 JSON 배열만 출력(설명·마크다운 금지):\n[{"value":"...","note":"..."}]`;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: msg }] }),
      });
      const data = await res.json();
      const text = data.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").replace(/```json|```/g, "").trim();
      const arr = JSON.parse(text);
      if (Array.isArray(arr) && arr.length) {
        set("distractors", arr.slice(0, 4).map((d) => ({ value: String(d.value ?? ""), note: String(d.note ?? "") })));
      } else setAiErr("형식 오류 — 다시 시도");
    } catch {
      setAiErr("AI 제안 실패 — 직접 입력하거나 다시 시도");
    }
    setAiLoading(false);
  }

  const previewOpts = shuffle([
    { v: String(f.correct), correct: true },
    ...f.distractors.filter((d) => String(d.value).trim()).map((d) => ({ v: String(d.value), correct: false })),
  ]);
  const fmt = (v) => (f.type === "seat" ? `#${v}` : f.type === "num" ? Number(v).toLocaleString() : v);

  const doExport = () => setExportText(JSON.stringify(lib, null, 2));

  /* ---------- styles ---------- */
  const wrap = { minHeight: "100%", background: C.bg, color: C.text, fontFamily: "'DM Sans',sans-serif", maxWidth: 640, margin: "0 auto", padding: 16, boxSizing: "border-box" };
  const card = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: 14, marginBottom: 12 };
  const label = { fontSize: 11, color: C.sub, fontWeight: 700, letterSpacing: .5, marginBottom: 5, display: "block" };
  const input = { width: "100%", boxSizing: "border-box", background: C.panel2, border: `1px solid ${C.line}`, color: C.text, borderRadius: 7, padding: "9px 10px", fontSize: 14, fontFamily: "'DM Sans'" };
  const chip = (on) => ({ padding: "5px 11px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", border: `1px solid ${on ? C.gold : C.line}`, background: on ? "rgba(217,181,107,.15)" : C.panel2, color: on ? C.goldHi : C.sub });
  const btn = (kind) => ({ padding: "10px 14px", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans'", border: `1px solid ${kind === "p" ? C.gold : C.line}`, background: kind === "p" ? C.gold : kind === "danger" ? "transparent" : C.panel2, color: kind === "p" ? "#1a1205" : kind === "danger" ? C.red : C.text });

  return (
    <div style={wrap}>
      <style>{FONTS}</style>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontFamily: "'Bebas Neue'", fontSize: 28, letterSpacing: 1 }}>
          시나리오 <span style={{ color: C.gold }}>저작 도구</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setView("editor")} style={{ ...btn(view === "editor" ? "p" : ""), padding: "7px 12px" }}>에디터</button>
          <button onClick={() => { setView("library"); doExport(); }} style={{ ...btn(view === "library" ? "p" : ""), padding: "7px 12px" }}>라이브러리 {lib.length}</button>
        </div>
      </div>

      {view === "editor" ? (
        <>
          {/* 메타 */}
          <div style={card}>
            <span style={label}>분류</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {CATEGORIES.map((o) => <span key={o.v} onClick={() => set("category", o.v)} style={chip(f.category === o.v)}>{o.l}</span>)}
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <div>
                <span style={label}>엔진</span>
                <div style={{ display: "flex", gap: 6 }}>{ENGINES.map((o) => <span key={o.v} onClick={() => set("engine", o.v)} style={chip(f.engine === o.v)}>{o.l}</span>)}</div>
              </div>
              <div>
                <span style={label}>입력 형태</span>
                <div style={{ display: "flex", gap: 6 }}>{TYPES.map((o) => <span key={o.v} onClick={() => { set("type", o.v); setPick(null); }} style={chip(f.type === o.v)}>{o.l}</span>)}</div>
              </div>
              <div>
                <span style={label}>난이도</span>
                <div style={{ display: "flex", gap: 6 }}>{[1, 2, 3].map((d) => <span key={d} onClick={() => set("difficulty", d)} style={chip(f.difficulty === d)}>L{d}</span>)}</div>
              </div>
            </div>
          </div>

          {/* 태그 */}
          <div style={card}>
            <span style={label}>적용 게임</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {GAMES.map((g) => <span key={g} onClick={() => toggle("games", g)} style={chip(f.games.includes(g))}>{g}</span>)}
            </div>
            <span style={label}>적용 구조</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {STRUCTS.map((s) => <span key={s} onClick={() => toggle("structs", s)} style={chip(f.structs.includes(s))}>{s}</span>)}
            </div>
          </div>

          {/* 본문 */}
          <div style={card}>
            <span style={label}>질문 / 상황</span>
            <textarea value={f.prompt} onChange={(e) => set("prompt", e.target.value)} rows={2} style={{ ...input, resize: "vertical", marginBottom: 12 }} placeholder="예: 리버에서 #N가 마지막 벳, 나머지 콜. 누가 먼저 오픈?" />
            <span style={label}>정답</span>
            <input value={f.correct} onChange={(e) => set("correct", e.target.value)} style={{ ...input, marginBottom: 12 }} placeholder={f.type === "seat" ? "좌석 번호" : f.type === "num" ? "금액" : "올바른 처리/동작"} />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={label}>디스트랙터 (실제 빈출 실수)</span>
              <button onClick={suggestDistractors} disabled={aiLoading || !f.prompt || !f.correct} style={{ ...btn(""), padding: "6px 10px", fontSize: 12, opacity: aiLoading || !f.prompt || !f.correct ? .5 : 1, display: "flex", alignItems: "center", gap: 6 }}>
                {aiLoading && <span style={{ width: 11, height: 11, border: `2px solid ${C.sub}`, borderTopColor: C.gold, borderRadius: "50%", animation: "spin .7s linear infinite", display: "inline-block" }} />}
                AI 제안
              </button>
            </div>
            {aiErr && <div style={{ color: C.red, fontSize: 12, marginBottom: 6 }}>{aiErr}</div>}
            {f.distractors.map((d, i) => (
              <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                <input value={d.value} onChange={(e) => setDist(i, "value", e.target.value)} style={{ ...input, flex: "0 0 32%" }} placeholder={`오답 ${i + 1}`} />
                <input value={d.note} onChange={(e) => setDist(i, "note", e.target.value)} style={{ ...input, flex: 1 }} placeholder="왜 그럴듯한 실수인가 (메모)" />
              </div>
            ))}
            <button onClick={() => set("distractors", [...f.distractors, { value: "", note: "" }])} style={{ ...btn(""), padding: "5px 10px", fontSize: 12 }}>+ 추가</button>

            <div style={{ marginTop: 12 }}>
              <span style={label}>해설</span>
              <textarea value={f.why} onChange={(e) => set("why", e.target.value)} rows={2} style={{ ...input, resize: "vertical", marginBottom: 12 }} placeholder="정답인 이유 / 룰 근거" />
              <span style={label}>룰 참조</span>
              <input value={f.ref} onChange={(e) => set("ref", e.target.value)} style={input} placeholder="예: TDA 2024 쇼다운" />
            </div>
          </div>

          {/* 미리보기 */}
          <div style={{ ...card, borderColor: C.gold, background: "rgba(217,181,107,.05)" }}>
            <span style={{ ...label, color: C.gold }}>게임 미리보기</span>
            <div style={{ fontSize: 15, lineHeight: 1.45, marginBottom: 10 }}>{f.prompt || "질문을 입력하면 게임 화면처럼 보입니다."}</div>
            <div style={{ display: "grid", gridTemplateColumns: f.type === "seat" ? "1fr 1fr" : "1fr", gap: 8 }}>
              {previewOpts.map((o, i) => {
                let bg = C.panel2, bd = C.line, col = C.text;
                if (pick !== null) {
                  if (o.correct) { bg = "rgba(76,175,125,.18)"; bd = C.green; col = C.goldHi; }
                  else if (i === pick) { bg = "rgba(224,82,74,.16)"; bd = C.red; }
                }
                return <button key={i} onClick={() => setPick(i)} style={{ padding: 12, borderRadius: 8, border: `1px solid ${bd}`, background: bg, color: col, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>{fmt(o.v)}</button>;
              })}
            </div>
            {pick !== null && f.why && <div style={{ marginTop: 10, fontSize: 13, color: C.sub, borderLeft: `3px solid ${C.gold}`, paddingLeft: 10 }}>{f.why}</div>}
            {pick !== null && <button onClick={() => setPick(null)} style={{ ...btn(""), padding: "5px 10px", fontSize: 12, marginTop: 8 }}>리셋</button>}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={save} disabled={!valid} style={{ ...btn("p"), flex: 1, opacity: valid ? 1 : .5 }}>{saved ? "저장됨 ✓" : "저장"}</button>
            <button onClick={fresh} style={btn("")}>새로 만들기</button>
          </div>
          {!valid && <div style={{ color: C.sub, fontSize: 12, marginTop: 8 }}>질문·정답·오답 1개 이상 필요</div>}
        </>
      ) : (
        /* 라이브러리 */
        <>
          {lib.length === 0 && <div style={{ ...card, color: C.sub, textAlign: "center" }}>아직 저장된 시나리오가 없어요.</div>}
          {lib.map((s) => (
            <div key={s.id} style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 5, marginBottom: 5, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 10, color: C.gold, fontFamily: "'JetBrains Mono'" }}>{s.category}</span>
                    <span style={{ fontSize: 10, color: C.sub, fontFamily: "'JetBrains Mono'" }}>· {s.engine} · L{s.difficulty} · {s.games.join("/")}/{s.structs.join("/")}</span>
                  </div>
                  <div style={{ fontSize: 14, lineHeight: 1.4 }}>{s.prompt}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button onClick={() => edit(s)} style={{ ...btn(""), padding: "6px 10px", fontSize: 12 }}>편집</button>
                  <button onClick={() => del(s.id)} style={{ ...btn("danger"), padding: "6px 10px", fontSize: 12 }}>삭제</button>
                </div>
              </div>
            </div>
          ))}

          {lib.length > 0 && (
            <div style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={label}>내보내기 (레포 content 에 붙여넣기)</span>
                <button onClick={() => { navigator.clipboard?.writeText(exportText); }} style={{ ...btn("p"), padding: "6px 12px", fontSize: 12 }}>복사</button>
              </div>
              <textarea readOnly value={exportText} rows={10} style={{ ...input, fontFamily: "'JetBrains Mono'", fontSize: 11 }} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
