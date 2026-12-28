import { useState } from 'react';
import {
  FileText,
  Film,
  Grid,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import type { InspectorKind } from '../utils/format';

interface MediaViewerProps {
  url: string;
  fileName: string;
  kind: Extract<InspectorKind, 'image' | 'video' | 'pdf'>;
}

export function MediaViewer({ url, fileName, kind }: MediaViewerProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [checkerboard, setCheckerboard] = useState<boolean>(true);

  if (kind === 'video') {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-[#2563EB]" />
            <span className="font-mono text-xs font-semibold text-[#0F172A]">
              {fileName}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            View-Only Stream
          </span>
        </div>
        <div className="flex items-center justify-center bg-slate-950 p-4">
          <video
            key={url}
            src={url}
            controls
            controlsList="nodownload"
            disablePictureInPicture
            className="max-h-[540px] w-full rounded-lg"
          >
            Your browser does not support embedded MP4 playback.
          </video>
        </div>
      </div>
    );
  }

  if (kind === 'pdf') {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#2563EB]" />
            <span className="font-mono text-xs font-semibold text-[#0F172A]">
              {fileName}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Inline PDF Document
          </span>
        </div>
        <iframe
          key={url}
          src={`${url}#toolbar=0&navpanes=0`}
          title={fileName}
          className="h-[600px] w-full bg-slate-100"
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-[#2563EB]" />
          <span className="font-mono text-xs font-semibold text-[#0F172A]">
            {fileName}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCheckerboard((c) => !c)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              checkerboard
                ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title="Toggle checkerboard transparency background"
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Alpha Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(25, z - 25))}
            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-xs text-slate-600">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(300, z + 25))}
            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
            title="Reset zoom"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        className={`flex max-h-[580px] min-h-[340px] items-center justify-center overflow-auto p-6 ${
          checkerboard ? 'bg-checkerboard' : 'bg-[#F8FAFC]'
        }`}
      >
        <img
          src={url}
          alt={fileName}
          style={{ width: `${zoom}%`, maxWidth: 'none' }}
          className="h-auto max-h-none rounded border border-slate-200/70 object-contain shadow-xs transition-[width] duration-150"
          draggable={false}
        />
      </div>
    </div>
  );
}
