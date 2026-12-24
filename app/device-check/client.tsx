"use client";
import { useEffect, useRef, useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

type Dev = { id: string; label: string };

export default function Client() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState("");
  const [cams, setCams] = useState<Dev[]>([]);
  const [mics, setMics] = useState<Dev[]>([]);
  const [cam, setCam] = useState("");
  const [mic, setMic] = useState("");
  const [level, setLevel] = useState(0);
  const video = useRef<HTMLVideoElement>(null);

  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); setStream(null); setLevel(0); };
  const start = async (camId = cam, micId = mic) => {
    stop(); setError("");
    if (!navigator.mediaDevices?.getUserMedia) return setError("このブラウザではカメラとマイクを使えません");
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: camId === "off" ? false : camId ? { deviceId: { exact: camId } } : true,
        audio: micId ? { deviceId: { exact: micId } } : true,
      });
      setStream(s);
      const list = await navigator.mediaDevices.enumerateDevices();
      const pick = (k: MediaDeviceKind, name: string) => list.filter((d) => d.kind === k).map((d, i) => ({ id: d.deviceId, label: d.label || `${name}${i + 1}` }));
      setCams(pick("videoinput", "カメラ")); setMics(pick("audioinput", "マイク"));
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? "カメラ・マイクの使用が許可されませんでした。アドレスバーの設定から許可してください" : name === "NotFoundError" ? "カメラまたはマイクが見つかりません" : name === "NotReadableError" ? "ほかのアプリがカメラかマイクを使っています" : "カメラ・マイクを開始できませんでした");
    }
  };

  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
    if (!stream || !stream.getAudioTracks().length) return;
    // マイクの音の大きさをメーターに出す
    const ctx = new AudioContext();
    const an = ctx.createAnalyser();
    an.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    let raf = 0;
    const tick = () => {
      an.getByteTimeDomainData(buf);
      let peak = 0;
      buf.forEach((v) => (peak = Math.max(peak, Math.abs(v - 128))));
      setLevel(Math.min(1, peak / 100));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ctx.close(); };
  }, [stream]);
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);

  const speaker = () => {
    const ctx = new AudioContext();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 440; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    o.start(); o.stop(ctx.currentTime + 1.2);
    setTimeout(() => ctx.close(), 1500);
  };
  const hasVideo = !!stream?.getVideoTracks().length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {stream ? <button className={btnSub} onClick={stop}>止める</button> : <button className={btn} onClick={() => start()}>カメラとマイクを確認する</button>}
        <button className={btnSub} onClick={speaker}>スピーカーの音を鳴らす</button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {stream && (
        <div className="flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">カメラ
            <select className={`${input} w-auto`} value={cam} onChange={(e) => { setCam(e.target.value); start(e.target.value, mic); }}>
              <option value="">標準</option>{cams.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}<option value="off">使わない</option>
            </select>
          </label>
          <label className="flex items-center gap-2">マイク
            <select className={`${input} w-auto`} value={mic} onChange={(e) => { setMic(e.target.value); start(cam, e.target.value); }}>
              <option value="">標準</option>{mics.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </label>
        </div>
      )}
      {stream && (
        <>
          {hasVideo
            ? <video ref={video} autoPlay playsInline muted className="w-full max-w-md -scale-x-100 rounded-md bg-black" />
            : <p className="text-sm text-gray-500">カメラは使っていません</p>}
          <div>
            <p className="text-sm text-gray-600">マイクの音量(声を出すとバーが動きます)</p>
            <div className="mt-1 h-4 w-full max-w-md overflow-hidden rounded bg-gray-200">
              <div className={`h-full ${level > 0.85 ? "bg-red-500" : "bg-accent"}`} style={{ width: `${Math.round(level * 100)}%` }} />
            </div>
          </div>
        </>
      )}
      <p className="text-xs text-gray-500">映像と音声はこの端末の中で表示するだけで、録画・録音や送信はしません。オンライン会議の前の確認に使えます。カメラの映像は鏡のように左右反転して表示しています。</p>
    </div>
  );
}
