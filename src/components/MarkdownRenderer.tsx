import React from 'react';

interface ParsedFrontmatter {
  entries: Array<{ key: string; value: string }>;
  body: string;
}

function decodeNumericEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { entries: [], body: normalized };
  }
  const endIdx = normalized.indexOf('\n---', 4);
  if (endIdx === -1) {
    return { entries: [], body: normalized };
  }
  const fmBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 4).replace(/^\n+/, '');
  const entries: Array<{ key: string; value: string }> = [];

  for (const line of fmBlock.split('\n')) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (match) {
      entries.push({ key: match[1].trim(), value: match[2].trim() });
    }
  }

  return { entries, body };
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function renderInline(rawText: string, keyPrefix: string): React.ReactNode[] {
  const text = decodeNumericEntities(rawText);
  const nodes: React.ReactNode[] = [];
  // Matches: **bold**, _italic_, *italic*, [label](url), bare https?://url, [^1] footnote ref
  const tokenRe =
    /(\*\*[^*]+\*\*|_[^_]+_|\*[^*]+\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\bhttps?:\/\/[^\s)]+|\[\^(\d+)\])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#f6efe0]">
          {renderInline(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (
      (token.startsWith('_') && token.endsWith('_')) ||
      (token.startsWith('*') && token.endsWith('*'))
    ) {
      nodes.push(
        <em key={key} className="italic text-[#e5dcc9]">
          {renderInline(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    } else if (match[2] && match[3] && isSafeHttpUrl(match[3])) {
      nodes.push(
        <a
          key={key}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#e0bd72] underline decoration-[#c89b3c]/45 underline-offset-2 hover:text-[#f8f2e5]"
        >
          {match[2]}
        </a>
      );
    } else if (/^https?:\/\//.test(token) && isSafeHttpUrl(token)) {
      nodes.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-[#e0bd72] underline decoration-[#c89b3c]/45 underline-offset-2 hover:text-[#f8f2e5]"
        >
          {token}
        </a>
      );
    } else if (match[4]) {
      nodes.push(
        <sup key={key} className="ml-0.5 font-mono-num text-[10px] font-semibold text-[#e0bd72]">
          [{match[4]}]
        </sup>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function splitTableCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableCells(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

interface MarkdownRendererProps {
  markdown: string;
}

export function MarkdownRenderer({ markdown }: MarkdownRendererProps) {
  const { entries: frontmatter, body } = parseFrontmatter(markdown);
  const lines = body.replace(/\f/g, '\n').split('\n');

  const blocks: React.ReactNode[] = [];
  const footnotes: Array<{ id: string; text: string }> = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Footnote definition: [^1]: ...
    const fnMatch = trimmed.match(/^\[\^(\d+)\]:\s*(.+)$/);
    if (fnMatch) {
      footnotes.push({ id: fnMatch[1], text: fnMatch[2] });
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const key = `blk-${blockKey++}`;
      if (level === 1) {
        blocks.push(
          <h1
            key={key}
            className="font-display border-b border-[#c89b3c]/30 pb-2 text-2xl font-bold text-[#f6efe0]"
          >
            {renderInline(content, key)}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={key}
            className="font-display pt-2 text-lg font-bold tracking-wide text-[#e0bd72]"
          >
            {renderInline(content, key)}
          </h2>
        );
      } else {
        blocks.push(
          <h3 key={key} className="font-display pt-1 text-sm font-bold tracking-wide text-[#efe6d5]">
            {renderInline(content, key)}
          </h3>
        );
      }
      i += 1;
      continue;
    }

    // Table block
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableCells(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitTableCells(lines[i]));
        i += 1;
      }
      const key = `blk-${blockKey++}`;
      blocks.push(
        <div
          key={key}
          className="overflow-x-auto rounded-[4px] border border-[#eae2d0]/12 bg-[#101215]"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#eae2d0]/12 bg-[#171a1f] text-[#e0bd72]">
                {headers.map((cell, cIdx) => (
                  <th key={`${key}-h-${cIdx}`} className="px-3 py-2 font-semibold capitalize">
                    {renderInline(cell, `${key}-h-${cIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eae2d0]/8 text-[#d6cdb9]">
              {rows.map((row, rIdx) => (
                <tr key={`${key}-r-${rIdx}`}>
                  {headers.map((_, cIdx) => (
                    <td key={`${key}-r-${rIdx}-c-${cIdx}`} className="px-3 py-2 align-top">
                      {renderInline(row[cIdx] ?? '', `${key}-r-${rIdx}-c-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      const key = `blk-${blockKey++}`;
      blocks.push(
        <ul key={key} className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#d3cab8]">
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`}>{renderInline(item, `${key}-li-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraph (collect consecutive non-empty plain lines)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\[\^\d+\]:/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    const key = `blk-${blockKey++}`;
    blocks.push(
      <p key={key} className="text-sm leading-relaxed text-[#d3cab8]">
        {paraLines.map((line, lIdx) => (
          <React.Fragment key={`${key}-l-${lIdx}`}>
            {lIdx > 0 && <br />}
            {renderInline(line, `${key}-l-${lIdx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return (
    <article className="space-y-4">
      {frontmatter.length > 0 && (
        <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-[4px] border border-[#eae2d0]/10 bg-[#101215]/80 p-3.5 text-xs sm:grid-cols-[auto_1fr]">
          {frontmatter.map((item, idx) => (
            <React.Fragment key={`${item.key}-${idx}`}>
              <dt className="font-semibold tracking-wide text-[#a89e8c] capitalize">
                {item.key}:
              </dt>
              <dd className="text-[#d6cdb9]">{renderInline(item.value, `fm-${idx}`)}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}

      <div className="space-y-3.5">{blocks}</div>

      {footnotes.length > 0 && (
        <aside className="space-y-2 border-t border-[#eae2d0]/12 pt-3 text-xs leading-relaxed text-[#b2a896]">
          {footnotes.map((fn) => (
            <p key={`fn-${fn.id}`}>
              <span className="font-mono-num mr-1.5 font-semibold text-[#e0bd72]">[{fn.id}]</span>
              {renderInline(fn.text, `fn-body-${fn.id}`)}
            </p>
          ))}
        </aside>
      )}
    </article>
  );
}
