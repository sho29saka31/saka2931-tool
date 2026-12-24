"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

// 日本肥満学会の判定基準
const LEVELS: [number, string][] = [[18.5, "低体重(やせ)"], [25, "普通体重"], [30, "肥満(1度)"], [35, "肥満(2度)"], [40, "肥満(3度)"], [Infinity, "肥満(4度)"]];

export default function Client() {
  const [height, setHeight] = useState("170");
  const [weight, setWeight] = useState("60");
  const h = Number(height) / 100, w = Number(weight);
  const ok = h >= 0.5 && h <= 2.6 && w >= 2 && w <= 400;
  const bmi = ok ? w / (h * h) : null;
  const level = bmi !== null ? LEVELS.find(([max]) => bmi < max)![1] : "";
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm"><span className="w-12 text-gray-600">身長</span><input className={`${input} w-32`} inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />cm</label>
        <label className="flex items-center gap-2 text-sm"><span className="w-12 text-gray-600">体重</span><input className={`${input} w-32`} inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />kg</label>
      </div>
      {bmi === null ? <p className="text-sm text-red-600">身長(cm)と体重(kg)を数字で入力してください</p> : (
        <div className="space-y-2">
          <p className="text-lg">BMI <b className="text-2xl">{bmi.toFixed(1)}</b><span className="ml-3">{level}</span></p>
          <dl className="space-y-1 text-sm text-gray-600">
            <div>BMI 22 になる体重(標準体重): <b className="text-gray-900">{(22 * h * h).toFixed(1)} kg</b></div>
            <div>普通体重の範囲(BMI 18.5〜25未満): {(18.5 * h * h).toFixed(1)} 〜 {(25 * h * h).toFixed(1)} kg</div>
          </dl>
        </div>
      )}
      <p className="text-xs text-gray-500">判定は日本肥満学会の基準による、成人向けの目安です。子どもや妊娠中の方、筋肉の多い方には当てはまりにくく、健康状態は医師にご相談ください。</p>
    </div>
  );
}
