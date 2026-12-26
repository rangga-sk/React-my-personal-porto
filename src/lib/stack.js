import { STACK_ICONS } from '../data/stackIcons';

// Nama stack di Firestore ditulis bebas ("React Js", "PHP OOP"), jadi dicocokkan lewat alias.
const ALIASES = {
  quasarframework: 'quasar',
  vue: 'vuedotjs',
  vuejs: 'vuedotjs',
  reactjs: 'react',
  js: 'javascript',
  html: 'html5',
  css3: 'css',
  tailwind: 'tailwindcss',
  node: 'nodedotjs',
  nodejs: 'nodedotjs',
  phpoop: 'php',
  cordova: 'apachecordova',
  basicdocker: 'docker',
  jwt: 'jsonwebtokens',
  chatwootapi: 'chatwoot',
  api: 'restapi',
  restfulapi: 'restapi',
};

export function findIcon(name = '') {
  const key = String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
  const id = Object.hasOwn(ALIASES, key) ? ALIASES[key] : key;
  return Object.hasOwn(STACK_ICONS, id) ? { id, ...STACK_ICONS[id] } : null;
}

// Semua stack yang punya ikon, unik, dengan stack project lebih dulu.
export function collectStack(projects = [], experience = []) {
  const names = [
    ...projects.flatMap((project) => project.stack),
    ...experience.flatMap((job) => job.skills).flatMap((skill) => skill.split(',')),
  ];
  const byId = new Map();
  names.forEach((name) => {
    const icon = findIcon(name);
    if (icon && !byId.has(icon.id)) byId.set(icon.id, icon);
  });
  return [...byId.values()];
}
