"use client";
import { useEffect, useRef, useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

const two = (n: number) => String(n).padStart(2, "0");
const clock = (ms: number, cs = false) => {
  const t = Math.max(0, ms);
  const h = Math.floor(t / 3600000), m = Math.floor(t / 60000) % 60, s = Math.floor(t / 1000) % 60;
  return `${h ? h + ":" : ""}${two(m)}:${two(s)}${cs ? "." + two(Math.floor(t / 10) % 100) : ""}`;
};
/** 終了の合図。音声ファイルを使わず、その場で短い音を鳴らす */
function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.35, 0.7].forEach((at) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + 0.3);
      o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + 0.3);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch { /* 音が出せない環境では鳴らさない */ }
  navigator.vibrate?.([300, 150, 300]);
}

function Countdown() {
  const [min, setMin] = useState(3);
  const [sec, setSec] = useState(0);
  const [left, setLeft] = useState(180000);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const endAt = useRef(0);
  const total = (Math.max(0, Math.trunc(min) || 0) * 60 + Math.max(0, Math.trunc(sec) || 0)) * 1000;

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left;
    const id = setInterval(() => {
      const rest = endAt.current - Date.now();
      setLeft(Math.max(0, rest));
      if (rest <= 0) { setRunning(false); setDone(true); beep(); }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const set = (m: number, s: number) => { setMin(m); setSec(s); setLeft((m * 60 + s) * 1000); setRunning(false); setDone(false); };
  return (
    <section className="space-y-3 text-center">
      <h2 className="text-left font-semibold">タイマー</h2>
      <div className={`font-mono text-6xl font-bold tabular-nums ${done ? "text-red-600" : ""}`}>{clock(Math.ceil(left / 1000) * 1000)}</div>
      {done && <p className="text-sm font-bold text-red-600">時間になりました</p>}
      <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
        <input type="number" min={0} max={999} className={`${input} w-20`} value={min} onChange={(e) => set(+e.target.value, sec)} disabled={running} />分
        <input type="number" min={0} max={59} className={`${input} w-20`} value={sec} onChange={(e) => set(min, +e.target.value)} disabled={running} />秒
      </div>
      <div className="flex flex-wrap justify-center gap-2 text-sm">
        {[1, 3, 5, 10, 15, 30].map((m) => <button key={m} className="rounded-md border border-gray-300 bg-white px-3 py-1 text-gray-700 hover:bg-gray-50" onClick={() => set(m, 0)}>{m}分</button>)}
      </div>
      <div className="flex justify-center gap-2">
        <button className={btn} onClick={() => { if (left <= 0) setLeft(total); setDone(false); setRunning(!running); }} disabled={!total}>{running ? "一時停止" : "スタート"}</button>
        <button className={btnSub} onClick={() => set(min, sec)}>リセット</button>
      </div>
    </section>
  );
}

function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startAt = useRef(0);
  useEffect(() => {
    if (!running) return;
    startAt.current = Date.now() - elapsed;
    const id = setInterval(() => setElapsed(Date.now() - startAt.current), 31);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return (
    <section className="space-y-3 text-center">
      <h2 className="text-left font-semibold">ストップウォッチ</h2>
      <div className="font-mono text-6xl font-bold tabular-nums">{clock(elapsed, true)}</div>
      <div className="flex justify-center gap-2">
        <button className={btn} onClick={() => setRunning(!running)}>{running ? "ストップ" : "スタート"}</button>
        {running
          ? <button className={btnSub} onClick={() => setLaps([elapsed, ...laps])}>ラップ</button>
          : <button className={btnSub} onClick={() => { setElapsed(0); setLaps([]); }} disabled={!elapsed}>リセット</button>}
      </div>
      {laps.length > 0 && (
        <ol className="mx-auto max-w-xs text-left font-mono text-sm">
          {laps.map((t, i) => <li key={i} className="flex justify-between border-b border-gray-200 py-1"><span className="text-gray-500">ラップ {laps.length - i}</span><span>{clock(t - (laps[i + 1] ?? 0), true)}</span><span className="text-gray-500">{clock(t, true)}</span></li>)}
        </ol>
      )}
    </section>
  );
}

export default function Client() {
  return (
    <div className="space-y-12">
      <Countdown />
      <Stopwatch />
      <p className="text-xs text-gray-500">タイマーが終わると音が鳴ります。ブラウザのタブを閉じると止まります。</p>
    </div>
  );
}
