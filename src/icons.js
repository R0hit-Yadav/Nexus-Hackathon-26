import {
  createElement, Mic, BriefcaseBusiness, MessagesSquare, Brain, ChartColumn, Presentation, Drama, IdCard,
  DraftingCompass, Rocket, HeartHandshake, Sprout, Globe, Trophy, FlaskConical, ClipboardList, Briefcase,
  Plane, Landmark, ScanSearch, Building2, Package, Megaphone, Square, RotateCcw, Play, Download,
  ArrowUpRight, ArrowRight, Search, X, Shuffle, Check, AudioLines, Users, CalendarDays, ShieldCheck,
} from 'lucide';

const SET = {
  Mic, BriefcaseBusiness, MessagesSquare, Brain, ChartColumn, Presentation, Drama, IdCard, DraftingCompass,
  Rocket, HeartHandshake, Sprout, Globe, Trophy, FlaskConical, ClipboardList, Briefcase, Plane, Landmark,
  ScanSearch, Building2, Package, Megaphone, Square, RotateCcw, Play, Download, ArrowUpRight, ArrowRight,
  Search, X, Shuffle, Check, AudioLines, Users, CalendarDays, ShieldCheck,
};

export function icon(name, size = 22, stroke = 1.6) {
  const node = SET[name];
  if (!node) return '';
  const el = createElement(node);
  el.setAttribute('width', size);
  el.setAttribute('height', size);
  el.setAttribute('stroke-width', stroke);
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('focusable', 'false');
  return el.outerHTML;
}

// Replace <i data-icon="Name" data-size="20"></i> placeholders in static HTML.
export function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach((i) => {
    i.outerHTML = icon(i.dataset.icon, +(i.dataset.size || 20), +(i.dataset.stroke || 1.6));
  });
}
