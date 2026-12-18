const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
};

const SUBSCRIPTS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

function toSuperscript(value: string): string {
  if (/^[0-9+-]+$/.test(value)) {
    return value
      .split('')
      .map((ch) => SUPERSCRIPTS[ch] ?? ch)
      .join('');
  }
  return `^(${value})`;
}

function toSubscript(value: string): string {
  if (/^[0-9]+$/.test(value)) {
    return value
      .split('')
      .map((ch) => SUBSCRIPTS[ch] ?? ch)
      .join('');
  }
  return value;
}

function cleanMathExpression(expr: string): string {
  let out = expr.trim();

  // Unwrap \text{...}, \mathrm{...}, \mathbf{...}, etc.
  for (let i = 0; i < 3; i++) {
    out = out.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname)\{([^{}]*)\}/g, '$1');
  }

  // Convert \frac{a}{b} -> a/b for simple tokens or (a) / (b)
  for (let i = 0; i < 4; i++) {
    out = out.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, (_m, num: string, den: string) => {
      const n = num.trim();
      const d = den.trim();
      const simpleN = /^[a-zA-Z0-9.]+$/.test(n);
      const simpleD = /^[a-zA-Z0-9.]+$/.test(d);
      if (simpleN && simpleD) return `${n}/${d}`;
      return `${n} / ${d}`;
    });
  }

  // Convert \sqrt{...}
  out = out.replace(/\\sqrt\{([^{}]+)\}/g, (_m, inner: string) => {
    const trimmed = inner.trim();
    return /^[a-zA-Z0-9]+$/.test(trimmed) ? `√${trimmed}` : `√(${trimmed})`;
  });

  // Replace common LaTeX operators and Greek symbols
  out = out
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\neq?/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\infty/g, '∞')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\left\s*([(\[{|])/g, '$1')
    .replace(/\\right\s*([)\]}|])/g, '$1')
    .replace(/\\%/g, '%');

  // Exponents & subscripts
  out = out.replace(/\^\{([^{}]+)\}/g, (_m, sup: string) => toSuperscript(sup.trim()));
  out = out.replace(/\^([0-9])/g, (_m, digit: string) => SUPERSCRIPTS[digit] ?? `^${digit}`);
  out = out.replace(/_\{([^{}]+)\}/g, (_m, sub: string) => toSubscript(sub.trim()));
  out = out.replace(/_([0-9])/g, (_m, digit: string) => SUBSCRIPTS[digit] ?? `_${digit}`);

  // Clean stray backslashes/braces left over from LaTeX
  out = out.replace(/\\([a-zA-Z]+)/g, '$1').replace(/[{}]/g, '');
  return out.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Converts Markdown-heavy or LaTeX-heavy AI output into clean, natural plain English
 * with readable math symbols and clear spacing.
 */
export function toPlainEnglish(raw: string): string {
  if (!raw) return '';

  let text = raw.replace(/\r\n/g, '\n');

  // Strip fenced code block markers while preserving content
  text = text.replace(/```[a-zA-Z0-9_-]*\n([\s\S]*?)```/g, '$1');

  // Convert display math $$...$$ and \[...\]
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_m, expr: string) => cleanMathExpression(expr));
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_m, expr: string) => cleanMathExpression(expr));

  // Convert inline math $...$ and \(...\) (avoid matching currency like $50)
  text = text.replace(/\$([^$\n]+?)\$/g, (match, expr: string) => {
    if (/^\d+(?:[.,]\d+)?$/.test(expr.trim())) return match;
    return cleanMathExpression(expr);
  });
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_m, expr: string) => cleanMathExpression(expr));

  // Also convert any bare LaTeX fractions/commands that slipped outside $...$
  if (/\\(?:frac|text|times|sqrt)/.test(text)) {
    text = text.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, (_m, n: string, d: string) =>
      cleanMathExpression(`\\frac{${n}}{${d}}`)
    );
    text = text.replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1');
    text = text.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\pm/g, '±');
  }

  // Remove horizontal rules like --- or ***
  text = text.replace(/^\s*[-*_]{3,}\s*$/gm, '');

  // Remove markdown heading hashes (#, ##, ###...)
  text = text.replace(/^\s*#{1,6}\s+/gm, '');

  // Convert markdown bullet points (* item or - item) into clean plain bullets
  text = text.replace(/^(\s*)[*-]\s+/gm, '$1• ');

  // Unwrap bold / italic / inline-code markdown
  text = text
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/__([^_\n]+)__/g, '$1')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s.,;:!?)]|$)/gm, '$1$2')
    .replace(/(^|[\s(])_([^_\n]+)_(?=[\s.,;:!?)]|$)/gm, '$1$2')
    .replace(/`([^`\n]+)`/g, '$1');

  // Tidy whitespace and excessive blank lines
  text = text
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return text;
}
