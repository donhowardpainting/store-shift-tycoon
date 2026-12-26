import { COFFEE_COOLDOWN, ROLES, UPGRADES } from '../config';
import { EVENT_ACTION, type Simulation } from '../simulation';
import type { Crew, EventType, Role } from '../types';
import { Icon } from './Icon';
import type { IconName } from '../icons';

export const EVENT_ICON: Record<EventType, IconName> = { spill: 'spill', price: 'price', rush: 'rush', truck: 'truck', surge: 'surge', corral: 'carts', dm: 'dm' };

export function PaTicker({ sim }: { sim: Simulation }) {
  return (
    <div className={`pa ${sim.pa.urgent && sim.pa.age < 7 ? 'urgent' : ''}`} role="status">
      <span className="pa-tag"><Icon name="pa" size={16} width={2.4} />PA</span>
      <span className="pa-text" key={sim.pa.text}>{sim.pa.text}</span>
    </div>
  );
}

export function EventCards({ sim, limit, onAct, onLocate }: { sim: Simulation; limit: number; onAct: (id: number) => void; onLocate: (x: number, y: number) => void }) {
  const list = [...sim.events].sort((a, b) => Number(a.acted) - Number(b.acted) || b.id - a.id).slice(0, limit);
  return (
    <div className="cards">
      {list.map((e) => (
        <article key={e.id} className={`card ev-${e.type} ${e.acted ? 'acted' : ''}`}>
          <button className="card-main" onClick={() => onLocate(e.x, e.y)} title="Show on the floor">
            <span className="card-icon"><Icon name={EVENT_ICON[e.type]} size={18} width={2.5} /></span>
            <span className="card-copy"><b>{e.title}</b><span>{e.text}</span></span>
          </button>
          <button className="card-act" disabled={e.acted} onClick={() => onAct(e.id)}>{EVENT_ACTION[e.type][e.acted ? 1 : 0]}</button>
          {Number.isFinite(e.ttl) && <i className="card-time" style={{ transform: `scaleX(${Math.max(0, 1 - e.age / e.ttl)})` }} />}
        </article>
      ))}
    </div>
  );
}

export function QuickBar({ sim, selected, dragging, onRole, onCoffee }: { sim: Simulation; selected: Crew | null; dragging: boolean; onRole: (r: Role) => void; onCoffee: () => void }) {
  const cost = UPGRADES[0].costs[0];
  const cooling = sim.coffeeCooldown > 0;
  return (
    <div className={`quickbar ${dragging ? 'dragging' : ''}`}>
      <span className="quick-who">{selected ? <><b>{selected.name}</b><span>{selected.status}</span></> : <><b>Pick a crew member</b><span>then choose a job, or drag them to one</span></>}</span>
      <div className="quick-roles">
        {ROLES.map((r, i) => (
          <button key={r.id} data-role={r.id} className={`rolebtn ${selected?.role === r.id ? 'on' : ''}`} style={{ '--c': r.color, '--d': r.dark } as React.CSSProperties}
            disabled={!selected && !dragging} onClick={() => onRole(r.id)} title={`${r.name}: ${r.verb} (${i + 1})`}>
            <Icon name={r.id} size={20} width={2.3} />
            <span>{r.short}</span>
            <kbd>{i + 1}</kbd>
          </button>
        ))}
      </div>
      <button className="coffeebtn" disabled={cooling || sim.bank < cost} onClick={onCoffee} title="Crew Energy Coffee: full stamina and a speed boost">
        <Icon name="coffee" size={20} width={2.3} />
        <span>{cooling ? `${Math.ceil(sim.coffeeCooldown)}s` : `$${cost}`}</span>
        {cooling && <i style={{ height: `${(sim.coffeeCooldown / COFFEE_COOLDOWN) * 100}%` }} />}
      </button>
    </div>
  );
}
