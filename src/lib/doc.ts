export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'strong'; text: string };

export type Block =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; inlines: Inline[] }
  | { type: 'ul'; items: Inline[][] }
  | { type: 'ol'; items: Inline[][] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'flow'; nodes: Array<{ label: string; via?: string }> }
  | { type: 'figure'; rows: Array<{ name: string; value: string } | { text: string }> }
  | { type: 'table'; headers: Inline[][]; rows: Inline[][][] }
  | { type: 'quote'; inlines: Inline[] };

export function parseDoc(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === '') {
      index += 1;
      continue;
    }
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith('```')) {
        body.push(lines[index]);
        index += 1;
      }
      index += 1;
      if (lang === 'flow') blocks.push({ type: 'flow', nodes: parseFlow(body) });
      else if (lang === 'figure') blocks.push({ type: 'figure', rows: parseFigure(body) });
      else blocks.push({ type: 'code', lang, code: body.join('\n') });
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
      index += 1;
      continue;
    }
    if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      index += 1;
      continue;
    }
    if (line.startsWith('|')) {
      const tableLines: string[] = [];
      while (index < lines.length && lines[index].startsWith('|')) {
        tableLines.push(lines[index]);
        index += 1;
      }
      const parsed = tableLines
        .filter((row) => !/^\|\s*:?-{3,}/.test(row))
        .map((row) => splitRow(row).map(parseInlines));
      if (parsed.length > 0) {
        blocks.push({ type: 'table', headers: parsed[0], rows: parsed.slice(1) });
      }
      continue;
    }
    if (/^[-*] /.test(line)) {
      const items: Inline[][] = [];
      while (index < lines.length && /^[-*] /.test(lines[index])) {
        items.push(parseInlines(lines[index].slice(2).trim()));
        index += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items: Inline[][] = [];
      while (index < lines.length && /^\d+\. /.test(lines[index])) {
        items.push(parseInlines(lines[index].replace(/^\d+\. /, '').trim()));
        index += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }
    if (line.startsWith('> ')) {
      const parts: string[] = [];
      while (index < lines.length && lines[index].startsWith('> ')) {
        parts.push(lines[index].slice(2).trim());
        index += 1;
      }
      blocks.push({ type: 'quote', inlines: parseInlines(parts.join(' ')) });
      continue;
    }
    const parts: string[] = [];
    while (index < lines.length && lines[index].trim() !== '' && !isBlockStart(lines[index])) {
      parts.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: 'p', inlines: parseInlines(parts.join(' ')) });
  }

  return blocks;
}

function parseFlow(lines: string[]): Array<{ label: string; via?: string }> {
  const nodes: Array<{ label: string; via?: string }> = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const boxed = line.match(/^\[(.+)\]$/);
    if (boxed) nodes.push({ label: boxed[1].trim() });
    else if (nodes.length > 0) nodes[nodes.length - 1].via = line;
  }
  return nodes;
}

function parseFigure(lines: string[]): Array<{ name: string; value: string } | { text: string }> {
  return lines
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const splitAt = line.indexOf(' = ');
      if (splitAt === -1) return { text: line };
      return { name: line.slice(0, splitAt).trim(), value: line.slice(splitAt + 3).trim() };
    });
}

function isBlockStart(line: string): boolean {
  return (
    line.startsWith('```') ||
    line.startsWith('## ') ||
    line.startsWith('### ') ||
    line.startsWith('|') ||
    line.startsWith('> ') ||
    /^[-*] /.test(line) ||
    /^\d+\. /.test(line)
  );
}

function splitRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export function parseInlines(text: string): Inline[] {
  const inlines: Inline[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > cursor) inlines.push({ kind: 'text', text: text.slice(cursor, start) });
    const token = match[0];
    if (token.startsWith('**')) inlines.push({ kind: 'strong', text: token.slice(2, -2) });
    else inlines.push({ kind: 'code', text: token.slice(1, -1) });
    cursor = start + token.length;
  }
  if (cursor < text.length) inlines.push({ kind: 'text', text: text.slice(cursor) });
  return inlines;
}
