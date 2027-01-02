import React from 'react';

/**
 * Safely renders static reference HTML strings that only use <br> and <b> tags
 * into pure React nodes (zero dangerouslySetInnerHTML).
 */
export function renderRichLines(html: string): React.ReactNode[] {
  const lines = html.split(/<br\s*\/?>/i);
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(<b>.*?<\/b>)/gi);
    return React.createElement(
      React.Fragment,
      { key: lineIdx },
      parts.map((part, pIdx) => {
        const match = part.match(/^<b>([\s\S]*?)<\/b>$/i);
        if (match) {
          return React.createElement(
            'strong',
            { key: pIdx, className: 'font-semibold text-slate-100' },
            match[1]
          );
        }
        return part;
      }),
      lineIdx < lines.length - 1 ? React.createElement('br') : null
    );
  });
}

/**
 * Strips leading emoji glyphs from extracted headings so clean Lucide icons lead the UI.
 */
export function stripLeadingEmoji(text: string): string {
  return text.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').trim();
}
