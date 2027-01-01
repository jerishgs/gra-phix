'use client';

import { useId, useState, type CSSProperties } from 'react';
import { Marker } from './Marker';

type Shift = { title: string; from: number; to: number };
type Props = { start: string; end: string; slider: string; budget: string; channels: Shift[]; result: string; results: Shift[] };

const between = ({ from, to }: Shift, at: number) => from + ((to - from) * at) / 100;

// Whole percentages that still add up to 100: what rounding down has cut off goes to the shares
// that lost most by it.
export function shares(channels: Shift[], at: number): number[] {
  const exact = channels.map((c) => between(c, at));
  const whole = exact.map(Math.floor);
  const missing = Math.round(exact.reduce((a, b) => a + b, 0)) - whole.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => [v - whole[i], i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order.slice(0, missing)) whole[i]++;
  return whole;
}

// A sample budget that visitors shift between two goals. The two goals carry the weight of the
// typeface, and the slider is the underscore of the logo with the diamond as its handle.
export default function CampaignMixer({ start, end, slider, budget, channels, result, results }: Props) {
  const [at, setAt] = useState(50);
  const id = useId();
  const split = shares(channels, at);
  return (
    <div className="mixer" style={{ '--at': at / 100 } as CSSProperties}>
      <div aria-hidden className="mixer-goals" style={{ '--chars': start.length + end.length } as CSSProperties}><span>{start}</span><span>{end}</span></div>
      <div className="mixer-slider">
        <span aria-hidden className="mixer-handle"><Marker /></span>
        <input id={id} type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={`${start} ${100 - at}%, ${end} ${at}%`} />
      </div>
      <label htmlFor={id} className="mixer-label">{slider}</label>
      <div className="mixer-charts">
        <figure>
          <figcaption className="t-h3">{budget}</figcaption>
          <ul>
            {channels.map((c, i) => (
              <li key={i} style={{ '--v': split[i] / 100 } as CSSProperties}>
                <span>{c.title}</span>
                <span className="tabular-nums">{split[i]}%</span>
                <span aria-hidden className="mixer-bar" />
              </li>
            ))}
          </ul>
        </figure>
        <figure>
          <figcaption className="t-h3">{result}</figcaption>
          <ul>
            {results.map((r, i) => {
              const value = Math.round(between(r, at));
              return (
                <li key={i} style={{ '--v': value / 100 } as CSSProperties}>
                  <span id={`${id}-${i}`}>{r.title}</span>
                  <span role="meter" aria-labelledby={`${id}-${i}`} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mixer-bar mixer-bar-result" />
                </li>
              );
            })}
          </ul>
        </figure>
      </div>
    </div>
  );
}
