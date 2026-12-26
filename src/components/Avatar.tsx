import { ROLE_BY_ID } from '../config';
import type { Look, Role } from '../types';

export function Avatar({ look, role, tired = false }: { look: Look; role?: Role; tired?: boolean }) {
  const cap = role ? ROLE_BY_ID[role].color : null;
  return (
    <svg className="avatar" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill={cap ?? '#cfc6b2'} opacity="0.24" />
      {look.hairStyle === 1 && <ellipse cx="20" cy="21" rx="11.500" ry="11" fill={look.hair} />}
      <path d="M7 40c0-9 5.500-12.500 13-12.500S33 31 33 40z" fill={cap ?? look.shirt} />
      <circle cx="20" cy="18" r="9.500" fill={look.skin} />
      <path d="M10.200 17.500C10 9 14.500 7 20 7s10 2 9.800 10.500C27 13.500 22 14.500 18 13c-3 0-6 1.500-7.800 4.500z" fill={look.hair} />
      {look.hairStyle === 2 && !cap && <circle cx="20" cy="6.500" r="4" fill={look.hair} />}
      {cap && <path d="M10 14.500C10 8 14.500 5.500 20 5.500s10 2.500 10 9c3 .3 4.500 1 5 2.200-6-1.400-18-1.700-25-1.200z" fill={cap} />}
      {tired
        ? <path d="M14.500 19h3.500M22 19h3.500" stroke="#2a211c" strokeWidth="1.500" strokeLinecap="round" />
        : <><circle cx="16.300" cy="19" r="1.400" fill="#2a211c" /><circle cx="23.700" cy="19" r="1.400" fill="#2a211c" /></>}
      <path d={tired ? 'M17 24.200q3-2 6 0' : 'M16.500 22.700q3.500 3.200 7 0'} fill="none" stroke="#7a3b2c" strokeWidth="1.400" strokeLinecap="round" />
    </svg>
  );
}
