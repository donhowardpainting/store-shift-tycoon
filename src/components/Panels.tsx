import { useEffect, useRef } from 'react';
import { DEPTS, MAX_CREW, ROLES, ROLE_BY_ID, TRAIT_BY_NAME, UPGRADES } from '../config';
import { dollars, type Simulation } from '../simulation';
import type { Role } from '../types';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { EventCards } from './Overlays';

export function CrewPanel({ sim, selected, onSelect, onRole, onBreak, onHire, onDrag }: {
  sim: Simulation; selected: number | null; onSelect: (id: number) => void; onRole: (id: number, r: Role) => void; onBreak: (id: number) => void;
  onHire: (i: number) => void; onDrag: (id: number, e: React.PointerEvent) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    // Keep the selected card in view without scrolling the page itself.
    const ul = list.current;
    const el = ul?.querySelector<HTMLElement>('.crew.sel');
    const box = ul?.closest<HTMLElement>('.panel-body');
    if (!el || !box) return;
    const a = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.top < b.top) box.scrollTop -= b.top - a.top + 8;
    else if (a.bottom > b.bottom) box.scrollTop += Math.min(a.bottom - b.bottom + 8, a.top - b.top);
  }, [selected]);
  return (
    <>
      <ul className="crewlist" ref={list}>
        {sim.crew.map((c) => {
          const r = ROLE_BY_ID[c.role];
          const sel = c.id === selected;
          const tone = c.stamina > 50 ? 'ok' : c.stamina > 22 ? 'mid' : 'low';
          const resting = c.job?.k === 'break';
          return (
            <li key={c.id} className={`crew ${sel ? 'sel' : ''}`} style={{ '--c': r.color, '--d': r.dark } as React.CSSProperties}>
              <button className="crew-head" onClick={() => onSelect(c.id)} onPointerDown={(e) => { if (e.pointerType === 'mouse' || (e.target as Element).closest('.crew-grip')) onDrag(c.id, e); }} aria-expanded={sel}>
                <span className="crew-grip" title="Drag onto a job or the floor"><Avatar look={c.look} role={c.role} tired={c.stamina < 22} /><em>{c.level}</em></span>
                <span className="crew-info">
                  <span className="crew-name"><b>{c.name}</b><span className="crew-role"><Icon name={c.role} size={13} width={2.6} />{r.short}</span></span>
                  <span className="crew-status">{c.status}</span>
                  <span className={`stam ${tone}`}><i style={{ width: `${c.stamina}%` }} /></span>
                </span>
              </button>
              {sel && (
                <div className="crew-more">
                  <p><b>{c.trait}</b> {TRAIT_BY_NAME[c.trait]?.desc}. {c.quirk}</p>
                  <dl><div><dt>Speed</dt><dd>{c.speed.toFixed(2)}</dd></div><div><dt>Stamina</dt><dd>{Math.round(c.stamina)}</dd></div><div><dt>Level</dt><dd>{c.level}</dd></div><div><dt>Wage</dt><dd>${c.wage}/hr</dd></div></dl>
                  <div className="crew-roles">
                    {ROLES.map((x, i) => (
                      <button key={x.id} data-role={x.id} className={x.id === c.role ? 'on' : ''} style={{ '--c': x.color, '--d': x.dark } as React.CSSProperties} onClick={() => onRole(c.id, x.id)} title={`${x.name} (${i + 1})`} aria-label={x.name}>
                        <Icon name={x.id} size={17} width={2.4} />
                      </button>
                    ))}
                    <button className={`brk ${resting ? 'on' : ''}`} onClick={() => onBreak(c.id)}><Icon name="coffee" size={16} width={2.4} />{resting ? 'Recall' : 'Break'}</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <h3 className="panel-h">Applicants <span>{sim.crew.length}/{MAX_CREW} on the crew</span></h3>
      <ul className="hires">
        {sim.candidates.map((k, i) => (
          <li key={k.name}>
            <Avatar look={k.look} />
            <span className="crew-info">
              <b>{k.name}</b>
              <span className="hire-trait">{k.trait}: {TRAIT_BY_NAME[k.trait].desc}</span>
              <span className="crew-status">Speed {k.speed.toFixed(2)}, ${k.wage}/hr{k.level > 1 ? `, level ${k.level}` : ''}</span>
            </span>
            <button className="buy" disabled={sim.bank < k.fee || sim.crew.length >= MAX_CREW} onClick={() => onHire(i)} aria-label={`Hire ${k.name} for $${k.fee}`}><span>Hire</span>${k.fee}</button>
          </li>
        ))}
        {!sim.candidates.length && <li className="empty">No more applicants today. New ones arrive next shift.</li>}
      </ul>
    </>
  );
}

export function UpgradePanel({ sim, onBuy, shopOnly = false }: { sim: Simulation; onBuy: (id: (typeof UPGRADES)[number]['id']) => void; shopOnly?: boolean }) {
  return (
    <ul className="upgrades">
      {UPGRADES.filter((u) => !shopOnly || u.id !== 'coffee').map((u) => {
        const cost = sim.upgradeCost(u.id);
        const lvl = sim.upgrades[u.id];
        const cooling = u.id === 'coffee' && sim.coffeeCooldown > 0;
        const short = cost !== null && sim.bank < cost;
        return (
          <li key={u.id} className={cost === null ? 'owned' : ''}>
            <span className={`up-icon u-${u.id}`}><Icon name={u.id} size={24} width={2.1} /></span>
            <span className="up-copy">
              <b>{u.name}{u.id !== 'coffee' && u.costs.length > 1 && <em>{lvl}/{u.costs.length}</em>}</b>
              <span>{u.desc}</span>
            </span>
            {cost === null
              ? <span className="up-done"><Icon name="check" size={16} width={3} />Installed</span>
              : <button className="buy wide" disabled={short || cooling} onClick={() => onBuy(u.id)}><span>{cooling ? `Brewing, ${Math.ceil(sim.coffeeCooldown)}s` : short ? `Need ${dollars(Math.ceil(cost - sim.bank))} more` : u.next[u.id === 'coffee' ? 0 : lvl]}</span>${cost}</button>}
          </li>
        );
      })}
    </ul>
  );
}

export function LogPanel({ sim, onAct, onLocate }: { sim: Simulation; onAct: (id: number) => void; onLocate: (x: number, y: number) => void }) {
  const open = sim.orders.filter((o) => o.state === 'open').sort((a, b) => a.timeLeft - b.timeLeft);
  return (
    <>
      <h3 className="panel-h">Needs you now</h3>
      {sim.events.length ? <EventCards sim={sim} limit={8} onAct={onAct} onLocate={onLocate} /> : <p className="empty">Nothing on fire. Say hello to a shopper while it lasts.</p>}
      <h3 className="panel-h">Online orders <span>{sim.orders.filter((o) => o.state === 'staged').length}/{sim.stagingCap} racks used</span></h3>
      {open.length ? (
        <ul className="orders">
          {open.map((o) => (
            <li key={o.id} className={o.late ? 'late' : o.timeLeft / o.total < 0.25 ? 'soon' : ''}>
              <b>{o.customer}</b>
              <span className="pips">{o.items.map((d, i) => <i key={i} title={DEPTS[d].name} className={i < o.picked ? 'got' : ''} style={{ '--c': DEPTS[d].color } as React.CSSProperties} />)}</span>
              <span className="who">{o.crew !== null ? sim.crew.find((c) => c.id === o.crew)?.name.split(' ')[0] : 'Unassigned'}</span>
              <span className="sla">{o.late ? 'Late' : `${Math.ceil(o.timeLeft)}s`}</span>
            </li>
          ))}
        </ul>
      ) : <p className="empty">No open pickups.</p>}
      <h3 className="panel-h">Shift log</h3>
      <ul className="log">
        {sim.log.map((l) => <li key={l.id} className={l.tone}><time>{l.clock}</time><span>{l.text}</span></li>)}
        {!sim.log.length && <li><time>{sim.clock}</time><span>The doors just opened.</span></li>}
      </ul>
    </>
  );
}
