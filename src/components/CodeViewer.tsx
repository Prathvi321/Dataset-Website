import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileCode2, WrapText, AlertCircle } from 'lucide-react';
import { formatBytes, getExtension } from '../utils/format';

interface CodeViewerProps {
  url: string;
  fileName: string;
  fileSize?: number;
}

const INITIAL_LINE_LIMIT = 400;
const LINE_INCREMENT = 400;

function highlightLine(line: string, ext: string) {
  if (!line) return '\u00A0';

  if (ext === '.json' || ext === '.jsonl') {
    const match = line.match(/^(\s*)"([^"]+)"(\s*:\s*)(.*)$/);
    if (match) {
      const [, indent, key, colon, rest] = match;
      return (
        <>
          {indent}
          <span className="text-[#2563EB]">&quot;{key}&quot;</span>
          <span className="text-slate-500">{colon}</span>
          <span className="text-emerald-700">{rest}</span>
        </>
      );
    }
  }

  if (ext === '.py') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('#')) {
      return <span className="italic text-slate-400">{line}</span>;
    }
    if (/^(def |class |import |from |return |if |elif |else:|for |while |with |as |try:|except )/.test(trimmed)) {
      const firstWord = trimmed.split(/\s+/)[0];
      const idx = line.indexOf(firstWord);
      return (
        <>
          {line.slice(0, idx)}
          <span className="font-semibold text-purple-700">{firstWord}</span>
          {line.slice(idx + firstWord.length)}
        </>
      );
    }
  }

  if (ext === '.cpp' || ext === '.c' || ext === '.h' || ext === '.hpp') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      return <span className="italic text-slate-400">{line}</span>;
    }
    if (trimmed.startsWith('#include') || trimmed.startsWith('#define') || trimmed.startsWith('#pragma')) {
      return <span className="text-amber-700">{line}</span>;
    }
  }

  if (ext === '.md') {
    if (line.startsWith('#')) {
      return <span className="font-semibold text-[#2563EB]">{line}</span>;
    }
  }

  if (ext === '.step' || ext === '.stp') {
    const stepMatch = line.match(/^(#\d+)(\s*=\s*)([A-Z0-9_]+)(.*)$/);
    if (stepMatch) {
      const [, id, eq, entity, rest] = stepMatch;
      return (
        <>
          <span className="text-slate-400">{id}</span>
          <span className="text-slate-500">{eq}</span>
          <span className="font-medium text-[#2563EB]">{entity}</span>
          <span className="text-slate-700">{rest}</span>
        </>
      );
    }
  }

  return line;
}

export function CodeViewer({ url, fileName, fileSize }: CodeViewerProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleLines, setVisibleLines] = useState<number>(INITIAL_LINE_LIMIT);
  const [wrapLines, setWrapLines] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const ext = useMemo(() => getExtension(fileName), [fileName]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchText() {
      try {
        setLoading(true);
        setError(null);
        setVisibleLines(INITIAL_LINE_LIMIT);

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Failed to fetch file (${res.status})`);
        }
        const text = await res.text();
        if (!cancelled) {
          setContent(text);
        }
      } catch (err) {
        if (!cancelled && (err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Unable to load file');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchText();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url]);

  const lines = useMemo(() => content.split(/\r?\n/), [content]);
  const displayedLines = useMemo(
    () => lines.slice(0, visibleLines),
    [lines, visibleLines]
  );
  const hasMore = lines.length > visibleLines;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-2">
          <FileCode2 className="h-4 w-4 text-[#2563EB]" />
          <span className="font-mono text-xs font-semibold text-[#0F172A]">
            {fileName}
          </span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
            {lines.length.toLocaleString()} lines
          </span>
          {fileSize !== undefined && (
            <span className="font-mono text-[11px] text-slate-400">
              {formatBytes(fileSize)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWrapLines((w) => !w)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              wrapLines
                ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <WrapText className="h-3.5 w-3.5" />
            <span>Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={loading || !!error}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      {loading ? (
        <div className="flex h-72 flex-col items-center justify-center gap-2.5 bg-[#F8FAFC]">
          <img
            src="/gear-spinner.svg"
            alt="Loading file"
            className="h-9 w-9 select-none"
          />
          <span className="font-mono text-xs text-slate-500">
            Loading {fileName}...
          </span>
        </div>
      ) : error ? (
        <div className="flex h-72 flex-col items-center justify-center gap-2 bg-[#F8FAFC] p-6 text-center">
          <AlertCircle className="h-6 w-6 text-amber-600" />
          <p className="text-sm font-medium text-[#0F172A]">Unable to read file</p>
          <p className="font-mono text-xs text-slate-500">{error}</p>
        </div>
      ) : (
        <div className="max-h-[560px] overflow-auto bg-white">
          <table className="w-full border-collapse font-mono text-xs leading-5">
            <tbody>
              {displayedLines.map((line, i) => (
                <tr key={i} className="hover:bg-slate-50/80">
                  <td className="w-12 select-none border-r border-slate-100 bg-slate-50/60 px-3 py-0.5 text-right text-[11px] text-slate-400">
                    {i + 1}
                  </td>
                  <td
                    className={`px-4 py-0.5 text-slate-800 ${
                      wrapLines ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                    }`}
                  >
                    {highlightLine(line, ext)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {hasMore && (
            <div className="flex items-center justify-between border-t border-slate-200 bg-[#F8FAFC] px-4 py-3">
              <span className="font-mono text-xs text-slate-500">
                Showing {displayedLines.length.toLocaleString()} of{' '}
                {lines.length.toLocaleString()} lines
              </span>
              <button
                type="button"
                onClick={() => setVisibleLines((v) => v + LINE_INCREMENT)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
              >
                Load next {Math.min(LINE_INCREMENT, lines.length - displayedLines.length)} lines
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
