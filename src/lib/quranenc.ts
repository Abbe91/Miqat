/** A verse's meaning and the translators' notes on it, exactly as QuranEnc.com publishes them. */
export type Meaning = { t: string; f: string };

/** Splits CSV text into rows, with quoted fields, doubled quotes and line breaks inside quotes. */
export function csvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (ch === '"' && !cell) quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/**
 * Reads a QuranEnc translation file into suras of verses. The file opens with a block of comments, so the table is
 * found by its header. Throws unless every verse is there, so that a cut-off download is never shown as the Quran.
 * @param verses how many verses each sura has
 */
export function parseTranslation(text: string, verses: number[]): Meaning[][] {
  // The comment block may hold stray quotes, so it is cut off before the text is read as CSV.
  const head = /^"?id"?,"?sura"?,"?aya"?,"?translation"?,"?footnotes"?[^\n]*\n/m.exec(text);
  if (!head) throw new Error('translation: no table');
  const out: Meaning[][] = verses.map(() => []);
  for (const [, sura, aya, t, f = ''] of csvRows(text.slice(head.index + head[0].length))) {
    if (!sura) continue;
    const s = out[Number(sura) - 1];
    if (!s || Number(aya) !== s.length + 1 || t == null) throw new Error(`translation: bad row ${sura}:${aya}`);
    s.push({ t: t.trim(), f: f.trim() });
  }
  out.forEach((s, i) => { if (s.length !== verses[i]) throw new Error(`translation: sura ${i + 1} has ${s.length} of ${verses[i]}`); });
  // A verse may be folded into its neighbour's text, but a file of mostly empty verses is broken.
  if (out.flat().filter((v) => !v.t).length > 60) throw new Error('translation: empty verses');
  // Some files write the verse's number before the text. The app shows it in the circle already.
  const number = (i: number) => new RegExp(`^(?:\\(${i + 1}\\)|${i + 1}\\.)\\s*`);
  if (out.every((s) => s.every((v, i) => !v.t || number(i).test(v.t)))) for (const s of out) s.forEach((v, i) => { v.t = v.t.replace(number(i), ''); });
  return out;
}
