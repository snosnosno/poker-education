import React, { useState, useEffect, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ *
 * NLHE Dealer Survival — vertical slice
 * 목적: "압박 속에서 올바른 딜러 동작 고르기" 루프가 재밌는지 검증.
 * 콘텐츠는 의도적으로 NLHE 한정. 로직(좌석 수학)으로 정답을 도출.
 * ------------------------------------------------------------------ */

const C = {
  bg: "#0d1117",
  panel: "#161b22",
  panel2: "#1c2330",
  gold: "#d9b56b",
  goldHi: "#f0cf8a",
  text: "#e8e6df",
  sub: "#8b9099",
  red: "#e0524a",
  green: "#4caf7d",
  line: "#2a313c",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@600;800&display=swap');
@keyframes pop { 0%{transform:scale(.85);opacity:0} 100%{transform:scale(1);opacity:1} }
@keyframes flashG { 0%{background:rgba(76,175,125,.0)} 30%{background:rgba(76,175,125,.22)} 100%{background:rgba(76,175,125,0)} }
@keyframes flashR { 0%{background:rgba(224,82,74,.0)} 30%{background:rgba(224,82,74,.25)} 100%{background:rgba(224,82,74,0)} }
@keyframes pulse { 0%,100%{box-shadow:0 0 0 0 rgba(217,181,107,.6)} 50%{box-shadow:0 0 0 6px rgba(217,181,107,0)} }
`;

/* ---------- seat math ---------- */
function clockwise(seats, from) {
  const i = seats.indexOf(from);
  const out = [];
  for (let k = 1; k <= seats.length; k++) out.push(seats[(i + k) % seats.length]);
  return out;
}
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((p) => p[1]);
const rint = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const won = "원"; // currency suffix display helper (avoids template confusion)

/* ---------- side pot (mini) ---------- */
function mainPot(contribs) {
  const pos = contribs.filter((c) => c.amount > 0);
  const lo = Math.min(...pos.map((c) => c.amount));
  return lo * pos.length; // 메인팟 = 최저 투입액 × 참여 인원
}

/* ---------- decision builders ---------- */
function buildHand(level) {
  const n = Math.min(6 + Math.floor(level / 2), 9);
  const seats = Array.from({ length: n }, (_, i) => i + 1);
  const button = seats[rint(0, n - 1)];
  const aft = clockwise(seats, button);
  const sb = aft[0], bb = aft[1], utg = aft[2];

  const players = seats.map((s) => ({
    seat: s, stack: rint(8, 60) * 1000,
    role: s === button ? "BTN" : s === sb ? "SB" : s === bb ? "BB" : s === utg ? "UTG" : "",
  }));

  const pool = [];

  pool.push({
    type: "seat", weight: 1, prompt: `버튼은 #${button}. 빅블라인드를 포스팅하는 좌석은?`,
    correct: bb, distract: [sb, button, utg],
    why: `버튼 다음이 SB(#${sb}), 그 다음이 BB(#${bb}).`, ref: "포지션",
    highlight: bb,
  });
  pool.push({
    type: "seat", weight: 1, prompt: `홀카드 핏칭은 어느 좌석부터 시작?`,
    correct: sb, distract: [button, utg, bb],
    why: `핏칭은 항상 SB(#${sb})부터 시계방향.`, ref: "딜링", highlight: sb,
  });
  pool.push({
    type: "seat", weight: 1, prompt: `프리플롭 첫 액션 좌석은?`,
    correct: utg, distract: [sb, bb, button],
    why: `BB 바로 다음(UTG, #${utg})부터.`, ref: "액션 순서", highlight: utg,
  });
  pool.push({
    type: "action", weight: 1, prompt: `프리플롭 액션 종료. 다음 올바른 동작은?`,
    correct: "버닝 1장 → 플롭 3장",
    distract: ["바로 플롭 3장", "버닝 2장 → 플롭 3장", "버닝 1장 → 1장만"],
    why: `각 커뮤니티 카드 전 버닝 1장. 플롭은 3장 동시 오픈.`, ref: "딜링",
  });
  pool.push({
    type: "seat", weight: 1, prompt: `플롭이 깔렸다. 포스트플롭 첫 액션 좌석은?`,
    correct: sb, distract: [utg, button, bb],
    why: `포스트플롭은 버튼 왼쪽 첫 생존자(#${sb})부터.`, ref: "액션 순서", highlight: sb,
  });

  // showdown: 라스트 어그레서 유무로 분기
  const hasAggr = Math.random() < 0.55;
  if (hasAggr) {
    const aggr = aft[rint(0, n - 1)];
    pool.push({
      type: "seat", weight: 1, last: true,
      prompt: `리버에서 #${aggr}가 마지막 벳, 나머지 콜. 누가 먼저 카드를 오픈?`,
      correct: aggr, distract: shuffle(seats.filter((s) => s !== aggr)).slice(0, 3),
      why: `라스트 어그레서(#${aggr})가 먼저 오픈.`, ref: "쇼다운", highlight: aggr,
    });
  } else {
    pool.push({
      type: "seat", weight: 1, last: true,
      prompt: `리버까지 베팅 없이 체크다운. 누가 먼저 카드를 오픈?`,
      correct: sb, distract: [bb, button, utg],
      why: `노베팅이면 버튼 왼쪽 첫 생존자(#${sb})부터.`, ref: "쇼다운", highlight: sb,
    });
  }

  // 핵심 결정만 샘플링 (지루한 기계적 스텝 배제)
  let count = Math.min(3 + Math.floor(level / 3), 5);
  const head = pool.slice(0, pool.length - 1);
  const tail = pool[pool.length - 1];
  const chosen = shuffle(head).slice(0, count - 1).sort((a, b) => head.indexOf(a) - head.indexOf(b));
  let decisions = [...chosen, tail];

  // 이벤트 주입
  const eventChance = Math.min(0.2 + level * 0.06, 0.6);
  if (Math.random() < eventChance) {
    const ev = makeEvent(seats, level);
    decisions.splice(rint(0, decisions.length - 1), 0, ev);
  }

  return { n, button, sb, bb, utg, players, decisions };
}

function makeEvent(seats, level) {
  const kind = rint(0, level > 2 ? 3 : 1);
  if (kind === 0)
    return {
      type: "action", event: true, prompt: `[상황] 딜 중 첫 라운드 카드 한 장이 노출됐다 (액션 전). 올바른 처리는?`,
      correct: "미스딜 선언 후 리딜", distract: ["노출 카드만 교체", "그대로 진행", "노출된 플레이어 폴드"],
      why: `substantial action 전 핵심 카드 노출 = 미스딜. 리딜한다.`, ref: "미스딜",
    };
  if (kind === 1)
    return {
      type: "action", event: true, prompt: `[상황] 플레이어가 베팅 후 멈췄다가 칩을 더 가지러 갔다(스트링 베팅). 처리는?`,
      correct: "첫 동작 금액까지만 유효", distract: ["추가 칩까지 전부 인정", "핸드 폴드 처리", "경고 후 전부 인정"],
      why: `스트링 베팅은 첫 모션의 금액까지만 베팅으로 인정.`, ref: "베팅 룰",
    };
  if (kind === 2)
    return {
      type: "action", event: true, prompt: `[상황] 숏스택 올인이 직전 레이즈의 풀 사이즈에 못 미친다(언더레이즈). 처리는?`,
      correct: "이미 액션한 플레이어에게 리오픈 안 됨", distract: ["전원 액션 리오픈", "올인 무효 처리", "콜로만 인정"],
      why: `풀 레이즈에 못 미치는 올인은 기존 액션자의 옵션을 다시 열지 않음.`, ref: "노리밋",
    };
  // side pot
  const ps = [rint(1, 9), rint(1, 9), rint(1, 9)].filter((v, i, a) => a.indexOf(v) === i);
  while (ps.length < 3) { const x = rint(1, 9); if (!ps.includes(x)) ps.push(x); }
  const bb = [1000, 2000][rint(0, 1)];
  const amts = [rint(3, 6) * bb, rint(7, 10) * bb, rint(11, 16) * bb];
  const contribs = ps.map((seat, i) => ({ seat, amount: amts[i] }));
  const mp = mainPot(contribs);
  const distract = [
    contribs.reduce((s, c) => s + c.amount, 0), // 전체 팟 (오답)
    Math.min(...amts) * 2,                        // 잘못된 인원
    Math.max(...amts) * contribs.length,          // 최고액 기준 (오답)
  ].filter((v) => v !== mp);
  return {
    type: "num", event: true,
    prompt: `[올인] ${contribs.map((c) => `#${c.seat} ${c.amount.toLocaleString()}`).join(" / ")} 가 각각 올인. 메인팟 금액은?`,
    correct: mp, distract: shuffle(distract).slice(0, 3),
    why: `메인팟 = 최저 투입액(${Math.min(...amts).toLocaleString()}) × 참여 ${contribs.length}명 = ${mp.toLocaleString()}.`,
    ref: "사이드팟",
  };
}

function optionsFor(d) {
  const raw = [d.correct, ...d.distract];
  return shuffle(raw).map((v) => ({
    val: v,
    label: d.type === "seat" ? `#${v}` : d.type === "num" ? `${Number(v).toLocaleString()} ${won}` : String(v),
    correct: v === d.correct,
  }));
}

/* ---------- seat ring ---------- */
function Table({ hand, highlight }) {
  const { players, button } = hand;
  const n = players.length;
  return (
    <div style={{ position: "relative", width: "100%", paddingTop: "56%" }}>
      <div style={{
        position: "absolute", inset: "6% 4%", borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 40%, #1f5046 0%, #123028 70%, #0c211c 100%)",
        border: `3px solid #08312a`, boxShadow: "inset 0 0 40px rgba(0,0,0,.5)",
      }} />
      <div style={{
        position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)",
        color: C.sub, fontFamily: "'JetBrains Mono'", fontSize: 11, letterSpacing: 1, textAlign: "center",
      }}>
        <div style={{ color: C.goldHi, fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 2 }}>NLHE</div>
        <div>{n}-HANDED</div>
      </div>
      {players.map((p, i) => {
        const ang = -90 + (360 / n) * i;
        const rad = (ang * Math.PI) / 180;
        const x = 50 + 46 * Math.cos(rad);
        const y = 50 + 42 * Math.sin(rad);
        const hi = highlight === p.seat;
        return (
          <div key={p.seat} style={{
            position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-50%,-50%)",
            width: 52, textAlign: "center",
          }}>
            <div style={{
              margin: "0 auto", width: 34, height: 34, borderRadius: "50%",
              background: hi ? C.gold : C.panel2, color: hi ? "#1a1205" : C.text,
              border: `2px solid ${hi ? C.goldHi : C.line}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'JetBrains Mono'", fontWeight: 800, fontSize: 13,
              animation: hi ? "pulse 1s infinite" : "none",
            }}>{p.seat}</div>
            <div style={{ fontSize: 8.5, color: C.sub, fontFamily: "'JetBrains Mono'", marginTop: 2 }}>
              {(p.stack / 1000).toFixed(0)}k
            </div>
            {p.role && <div style={{
              fontSize: 8, fontWeight: 700, color: p.role === "BTN" ? C.goldHi : C.sub,
              fontFamily: "'DM Sans'", letterSpacing: .5,
            }}>{p.role}</div>}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- main ---------- */
const START_LIVES = 3;

export default function DealerSurvival() {
  const [screen, setScreen] = useState("intro");
  const [lives, setLives] = useState(START_LIVES);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hands, setHands] = useState(0);
  const [level, setLevel] = useState(1);
  const [best, setBest] = useState(0);

  const [hand, setHand] = useState(null);
  const [step, setStep] = useState(0);
  const [opts, setOpts] = useState([]);
  const [picked, setPicked] = useState(null);
  const [reveal, setReveal] = useState(false);
  const [time, setTime] = useState(10);
  const [flash, setFlash] = useState(null);
  const [levelUp, setLevelUp] = useState(false);
  const timer = useRef(null);

  const limit = Math.max(10 - (level - 1) * 0.6, 5);
  const decision = hand?.decisions[step];

  const newHand = useCallback((lvl) => {
    const h = buildHand(lvl);
    setHand(h); setStep(0); setOpts(optionsFor(h.decisions[0]));
    setPicked(null); setReveal(false); setTime(Math.max(10 - (lvl - 1) * 0.6, 5));
  }, []);

  const start = () => {
    setLives(START_LIVES); setScore(0); setStreak(0); setHands(0); setLevel(1);
    setScreen("play"); newHand(1);
  };

  // timer
  useEffect(() => {
    if (screen !== "play" || reveal) return;
    timer.current = setInterval(() => {
      setTime((t) => {
        if (t <= 0.1) { clearInterval(timer.current); answer(null); return 0; }
        return +(t - 0.1).toFixed(1);
      });
    }, 100);
    return () => clearInterval(timer.current);
  }, [screen, reveal, step, hand]);

  function answer(val) {
    if (reveal) return;
    clearInterval(timer.current);
    const ok = val !== null && opts.find((o) => o.val === val)?.correct;
    setPicked(val); setReveal(true);
    if (ok) {
      const gain = 100 + Math.round(time * 8) + streak * 15;
      setScore((s) => s + gain); setStreak((k) => k + 1);
      setFlash("g"); setTimeout(() => setFlash(null), 500);
    } else {
      setLives((l) => l - 1); setStreak(0);
      setFlash("r"); setTimeout(() => setFlash(null), 500);
    }
  }

  function next() {
    if (lives <= 0) {
      setBest((b) => Math.max(b, score));
      setScreen("over"); return;
    }
    const last = step >= hand.decisions.length - 1;
    if (last) {
      const nh = hands + 1; setHands(nh);
      if (nh % 4 === 0) {
        const nl = level + 1; setLevel(nl);
        setLevelUp(true); setTimeout(() => setLevelUp(false), 1100);
        newHand(nl);
      } else newHand(level);
    } else {
      const ns = step + 1; setStep(ns);
      setOpts(optionsFor(hand.decisions[ns])); setPicked(null); setReveal(false);
      setTime(limit);
    }
  }

  // auto-advance on correct
  useEffect(() => {
    if (reveal && picked !== null && opts.find((o) => o.val === picked)?.correct && lives > 0) {
      const t = setTimeout(next, 850); return () => clearTimeout(t);
    }
  }, [reveal]);

  const wrap = {
    minHeight: "100%", background: C.bg, color: C.text, fontFamily: "'DM Sans',sans-serif",
    maxWidth: 460, margin: "0 auto", padding: 16, boxSizing: "border-box", position: "relative",
  };

  if (screen === "intro")
    return (
      <div style={wrap}>
        <style>{FONTS}</style>
        <div style={{ paddingTop: 60, textAlign: "center" }}>
          <div style={{ color: C.gold, fontFamily: "'Bebas Neue'", fontSize: 15, letterSpacing: 4 }}>LIVE TOURNAMENT</div>
          <h1 style={{ fontFamily: "'Bebas Neue'", fontSize: 64, margin: "4px 0", letterSpacing: 2, lineHeight: .9 }}>
            DEALER<br /><span style={{ color: C.gold }}>SURVIVAL</span>
          </h1>
          <p style={{ color: C.sub, fontSize: 14, lineHeight: 1.6, maxWidth: 320, margin: "18px auto" }}>
            테이블에 핸드가 계속 흘러옵니다. 매 순간 올바른 딜러 동작을 제한 시간 안에 고르세요.
            틀리면 라이프 차감. 얼마나 버티나?
          </p>
          <div style={{ color: C.sub, fontSize: 12, fontFamily: "'JetBrains Mono'", margin: "20px 0" }}>
            라이프 {START_LIVES} · 4핸드마다 난이도 ↑ · 정답 시 속도·연속 보너스
          </div>
          <button onClick={start} style={btn(true)}>딜 시작</button>
          {best > 0 && <div style={{ marginTop: 18, color: C.gold, fontFamily: "'JetBrains Mono'" }}>BEST {best.toLocaleString()}</div>}
        </div>
      </div>
    );

  if (screen === "over")
    return (
      <div style={wrap}>
        <style>{FONTS}</style>
        <div style={{ paddingTop: 50, textAlign: "center" }}>
          <div style={{ color: C.red, fontFamily: "'Bebas Neue'", fontSize: 18, letterSpacing: 4 }}>YOU'RE CUT</div>
          <h1 style={{ fontFamily: "'Bebas Neue'", fontSize: 52, margin: "6px 0", letterSpacing: 1 }}>시프트 종료</h1>
          <div style={{ background: C.panel, borderRadius: 14, padding: 22, margin: "22px 0", border: `1px solid ${C.line}` }}>
            <Stat label="SCORE" val={score.toLocaleString()} big />
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <Stat label="핸드" val={hands} />
              <Stat label="도달 레벨" val={level} />
              <Stat label="베스트" val={Math.max(best, score).toLocaleString()} />
            </div>
          </div>
          <button onClick={start} style={btn(true)}>다시 딜</button>
        </div>
      </div>
    );

  // play
  return (
    <div style={{ ...wrap, animation: flash === "g" ? "flashG .5s" : flash === "r" ? "flashR .5s" : "none" }}>
      <style>{FONTS}</style>

      {/* HUD */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", gap: 5 }}>
          {Array.from({ length: START_LIVES }).map((_, i) => (
            <div key={i} style={{
              width: 14, height: 14, borderRadius: "50%",
              background: i < lives ? C.red : "transparent",
              border: `2px solid ${i < lives ? C.red : C.line}`,
            }} />
          ))}
        </div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontWeight: 800, fontSize: 20, color: C.goldHi }}>
          {score.toLocaleString()}
        </div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: C.sub, textAlign: "right" }}>
          LV {level} · {hands}H<br />
          {streak > 1 && <span style={{ color: C.green }}>🔥{streak}연속</span>}
        </div>
      </div>

      {/* timer */}
      <div style={{ height: 5, background: C.panel, borderRadius: 3, overflow: "hidden", marginBottom: 12 }}>
        <div style={{
          height: "100%", width: `${(time / limit) * 100}%`,
          background: time < 3 ? C.red : C.gold, transition: "width .1s linear",
        }} />
      </div>

      <Table hand={hand} highlight={reveal && decision.highlight ? decision.highlight : null} />

      {/* prompt */}
      <div style={{
        background: decision.event ? "rgba(217,181,107,.08)" : C.panel,
        border: `1px solid ${decision.event ? C.gold : C.line}`,
        borderRadius: 12, padding: "14px 16px", margin: "12px 0", minHeight: 56,
        fontSize: 15, lineHeight: 1.45, animation: "pop .25s",
      }}>
        {decision.prompt}
      </div>

      {/* options */}
      <div style={{ display: "grid", gridTemplateColumns: decision.type === "seat" ? "1fr 1fr" : "1fr", gap: 8 }}>
        {opts.map((o, i) => {
          let bg = C.panel2, bd = C.line, col = C.text;
          if (reveal) {
            if (o.correct) { bg = "rgba(76,175,125,.18)"; bd = C.green; col = C.goldHi; }
            else if (o.val === picked) { bg = "rgba(224,82,74,.16)"; bd = C.red; col = C.text; }
          }
          return (
            <button key={i} disabled={reveal} onClick={() => answer(o.val)}
              style={{ ...btn(false), background: bg, borderColor: bd, color: col, opacity: reveal && !o.correct && o.val !== picked ? .45 : 1 }}>
              {o.label}
            </button>
          );
        })}
      </div>

      {/* feedback */}
      {reveal && (
        <div style={{ marginTop: 12, animation: "pop .2s" }}>
          {!opts.find((o) => o.val === picked)?.correct && (
            <div style={{
              background: C.panel, border: `1px solid ${C.line}`, borderLeft: `3px solid ${C.gold}`,
              borderRadius: 8, padding: "12px 14px", fontSize: 13.5, lineHeight: 1.5, color: C.sub,
            }}>
              <span style={{ color: C.gold, fontWeight: 700, fontFamily: "'JetBrains Mono'", fontSize: 11 }}>{decision.ref}</span>
              <div style={{ marginTop: 4, color: C.text }}>{decision.why}</div>
              <button onClick={next} style={{ ...btn(true), marginTop: 12, padding: "10px" }}>계속</button>
            </div>
          )}
        </div>
      )}

      {levelUp && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none",
        }}>
          <div style={{ fontFamily: "'Bebas Neue'", fontSize: 56, color: C.gold, letterSpacing: 2, animation: "pop .4s" }}>
            LEVEL {level}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, val, big }) {
  return (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ color: C.sub, fontSize: 10, fontFamily: "'DM Sans'", letterSpacing: 1 }}>{label}</div>
      <div style={{ fontFamily: "'JetBrains Mono'", fontWeight: 800, color: big ? C.goldHi : C.text, fontSize: big ? 40 : 18 }}>
        {val}
      </div>
    </div>
  );
}

function btn(primary) {
  return {
    width: "100%", padding: "14px", borderRadius: 10, cursor: "pointer",
    fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 15,
    border: `1px solid ${primary ? C.gold : C.line}`,
    background: primary ? C.gold : C.panel2,
    color: primary ? "#1a1205" : C.text,
  };
}
