import type { ReactNode } from 'react';
import { CART_FLEET, PHASES, SHIFT_LENGTH } from '../config';
import { dollars, type Simulation } from '../simulation';
import { Icon } from './Icon';

interface Props {
  sim: Simulation; paused: boolean; speed: 1 | 2; muted: boolean; music: boolean;
  onPause: () => void; onSpeed: (s: 1 | 2) => void; onMute: () => void; onMusic: () => void; onHome: () => void;
}

function Kpi({ label, short, value, sub, tone }: { label: string; short?: string; value: string; sub?: ReactNode; tone?: 'good' | 'warn' | 'bad' }) {
  return (
    <div className={`kpi ${tone ?? ''}`}>
      <span className="kpi-label"><span className="long">{label}</span><span className="short">{short ?? label}</span></span>
      <span className="kpi-value">{value}</span>
      {sub && <span className="kpi-sub">{sub}</span>}
    </div>
  );
}

const tone = (v: number, good: number, warn: number) => (v >= good ? 'good' : v >= warn ? 'warn' : 'bad');

export function TopBar({ sim, paused, speed, muted, music, onPause, onSpeed, onMute, onMusic, onHome }: Props) {
  const s = sim.stats;
  const mood = sim.satisfaction >= 72 ? 'Happy' : sim.satisfaction >= 48 ? 'Grumbly' : 'Mutinous';
  return (
    <header className="topbar">
      <button className="brand" onClick={onHome} title="Save and return to the title screen">
        <span className="brand-mark"><Icon name="carts" size={20} width={2.6} /></span>
        <span className="brand-text"><b>Store Shift</b><i>Tycoon</i></span>
      </button>

      <div className="shiftbox">
        <div className="shiftline"><b>Shift {sim.shift}</b><span className="clock">{sim.clock}</span></div>
        <div className="phasebar" role="progressbar" aria-label="Shift progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((sim.time / SHIFT_LENGTH) * 100)}>
          {PHASES.map((p, i) => {
            const start = i ? PHASES[i - 1].end : 0;
            const f = Math.max(0, Math.min(1, (sim.time - start) / (p.end - start)));
            return <span key={p.name} className={`phase p${i}`} style={{ flexGrow: p.end - start }}><i style={{ width: `${f * 100}%` }} /></span>;
          })}
        </div>
        <span className="phasename">{PHASES[sim.phase].name}</span>
      </div>

      <div className="kpis">
        <Kpi label="Revenue" value={dollars(s.revenue)} sub={<>Profit {dollars(sim.profit)}</>} />
        <Kpi label="Satisfaction" short="Happy" value={`${Math.round(sim.satisfaction)}%`} sub={mood} tone={tone(sim.satisfaction, 72, 48)} />
        <Kpi label="Avg line wait" short="Wait" value={`${Math.round(sim.avgWait)}s`} sub={`${sim.customers.filter((c) => c.state === 'queue').length} in line`} tone={tone(-sim.avgWait, -9, -16)} />
        <Kpi label="Carts" value={`${sim.bay}/${CART_FLEET}`} sub={`${sim.corralTotal} in the lot`} tone={tone(sim.bay, 9, 4)} />
        <Kpi label="Online on time" short="Online" value={`${Math.round(sim.onTimePct)}%`} sub={`${sim.orders.filter((o) => o.state === 'open').length} open`} tone={tone(sim.onTimePct, 85, 60)} />
      </div>

      <div className="controls">
        <div className="seg" role="group" aria-label="Game speed">
          <button className={paused ? 'on' : ''} onClick={onPause} aria-pressed={paused} title="Pause or resume (Space)" aria-label={paused ? 'Resume' : 'Pause'}><Icon name={paused ? 'play' : 'pause'} size={17} width={2.8} /></button>
          <button className={!paused && speed === 1 ? 'on' : ''} aria-pressed={!paused && speed === 1} onClick={() => onSpeed(1)}>1x</button>
          <button className={!paused && speed === 2 ? 'on' : ''} aria-pressed={!paused && speed === 2} onClick={() => onSpeed(2)}>2x</button>
        </div>
        <button className={`iconbtn music ${music ? '' : 'off'}`} onClick={onMusic} aria-pressed={music} title="Store muzak" aria-label="Store muzak"><Icon name="music" size={17} /></button>
        <button className={`iconbtn ${muted ? 'off' : ''}`} onClick={onMute} aria-pressed={muted} title={muted ? 'Unmute' : 'Mute'} aria-label={muted ? 'Unmute' : 'Mute'}><Icon name={muted ? 'mute' : 'sound'} size={18} /></button>
      </div>
    </header>
  );
}
