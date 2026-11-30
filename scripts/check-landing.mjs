import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(import.meta.dirname, '../apps/web/dist/assets');
const names = (await readdir(dist)).filter((name) => name.endsWith('.js'));
const bundle = (await Promise.all(names.map((name) => readFile(join(dist, name), 'utf8')))).join('\n');

const phrases = [
  'Написать в Telegram',
  'Светлая',
  'Как хранятся записи',
  '/landing/home.png',
];

const missing = phrases.filter((phrase) => !bundle.includes(phrase));
if (missing.length > 0) {
  console.error(`В сборке нет лендинга: ${missing.join(', ')}`);
  process.exit(1);
}

console.log('Лендинг есть в сборке');
