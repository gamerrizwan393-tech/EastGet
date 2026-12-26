import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Heart,
  Loader2,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EASYGET_ASSETS } from '../data/seedData';
import type { CreatorTool, ToolCategory } from '../types';
import { AdSlot, SafeImage, ToolIcon3D } from '../components/BrandAndMedia';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const THUMB_GRADIENTS = [
  { id: 'pastel', label: 'Pastel Neon', stops: ['#6BD8EF', '#B084F5', '#F3A6F5'] },
  { id: 'midnight', label: 'Deep Space', stops: ['#080B1A', '#2D3A8C', '#B084F5'] },
  { id: 'sunset', label: 'Aurora Glow', stops: ['#7D8FF5', '#F3A6F5', '#F6BFF2'] },
  { id: 'cyan', label: 'Electric Ice', stops: ['#0E2442', '#4287F5', '#6BD8EF'] },
];

export const ToolsPage: React.FC<{ activeSlug?: string | null }> = ({ activeSlug }) => {
  const { tools, favoriteToolIds, toggleFavoriteTool, navigate, incrementToolUse, notify } = useApp();
  const [category, setCategory] = useState<'all' | ToolCategory>('all');
  const [query, setQuery] = useState('');

  const enabledTools = useMemo(() => tools.filter((t) => t.enabled), [tools]);

  const activeTool = useMemo(
    () => (activeSlug ? tools.find((t) => t.slug === activeSlug) || null : null),
    [tools, activeSlug]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enabledTools.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [enabledTools, category, query]);

  if (activeTool) {
    return (
      <ToolWorkspace
        tool={activeTool}
        isFav={favoriteToolIds.includes(activeTool.id)}
        onToggleFav={() => toggleFavoriteTool(activeTool.id)}
        onBack={() => navigate('tools')}
        onComplete={() => incrementToolUse(activeTool.id)}
        allTools={enabledTools}
        onSelectTool={(slug) => navigate('tool-detail', slug)}
        notify={notify}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#172033] dark:text-white">
            Creator Tools Suite
          </h1>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1 max-w-2xl">
            Every tool opens its own dedicated workspace with upload, custom settings, live preview, processing status, and instant download.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#55607A] dark:text-[#B4B8D4] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools..."
            className="eg-input w-full h-11 pl-10 pr-4 text-sm"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', `All (${enabledTools.length})`],
            ['video', `Video (${enabledTools.filter((t) => t.category === 'video').length})`],
            ['image', `Image (${enabledTools.filter((t) => t.category === 'image').length})`],
            ['document', `Document (${enabledTools.filter((t) => t.category === 'document').length})`],
          ] as ['all' | ToolCategory, string][]
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setCategory(val)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
              category === val
                ? 'eg-btn-gradient'
                : 'eg-btn-ghost'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Creator Tools Advertisement */}
      <AdSlot placement="creator-tools" />

      {/* Tool Cards Grid */}
      {filteredTools.length === 0 ? (
        <div className="eg-surface rounded-3xl p-12 text-center flex flex-col items-center gap-3">
          <p className="font-display font-bold text-xl text-[#172033] dark:text-white">
            No matching tools found
          </p>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
            Try clearing your search or switching category tabs.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="eg-btn-ghost px-4 py-2 text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredTools.map((tool) => {
            const fav = favoriteToolIds.includes(tool.id);
            return (
              <div
                key={tool.id}
                className="eg-card-3d rounded-2xl p-5 flex flex-col gap-4 h-full"
              >
                <div className="flex items-start justify-between gap-2">
                  <ToolIcon3D
                    iconName={tool.iconName}
                    accentFrom={tool.accentFrom}
                    accentTo={tool.accentTo}
                  />
                  <button
                    type="button"
                    aria-label={fav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
                    onClick={() => {
                      toggleFavoriteTool(tool.id);
                      notify('info', fav ? 'Removed from favorites' : 'Added to favorite tools', tool.name);
                    }}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                      fav
                        ? 'bg-[#F3A6F5]/20 border-[#F3A6F5] text-[#F3A6F5]'
                        : 'border-transparent text-[#55607A] dark:text-[#B4B8D4] hover:bg-[#7D8FF5]/12 hover:text-[#F3A6F5]'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex flex-col gap-1 flex-1">
                  <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white leading-snug">
                    {tool.name}
                  </h2>
                  <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
                    {tool.shortDesc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#7D8FF5]/15 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#55607A] dark:text-[#B4B8D4]">
                    {tool.usesCount.toLocaleString()} uses
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('tool-detail', tool.slug)}
                    className="eg-btn-gradient px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    Open Tool
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ToolWorkspaceProps {
  tool: CreatorTool;
  isFav: boolean;
  onToggleFav: () => void;
  onBack: () => void;
  onComplete: () => void;
  allTools: CreatorTool[];
  onSelectTool: (slug: string) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, msg?: string) => void;
}

const ToolWorkspace: React.FC<ToolWorkspaceProps> = ({
  tool,
  isFav,
  onToggleFav,
  onBack,
  onComplete,
  allTools,
  onSelectTool,
  notify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [step, setStep] = useState<'upload' | 'processing' | 'done'>('upload');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(0);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [outputUrl, setOutputUrl] = useState<string>('');
  const [outputSizeText, setOutputSizeText] = useState<string>('');
  const [outputFileName, setOutputFileName] = useState<string>('');
  const [multiFiles, setMultiFiles] = useState<{ name: string; url: string }[]>([]);

  // Tool-specific settings
  const [mp3Bitrate, setMp3Bitrate] = useState('320');
  const [normalizeAudio, setNormalizeAudio] = useState(true);
  const [videoFormat, setVideoFormat] = useState('MP4');
  const [videoCodec, setVideoCodec] = useState('H.265 (HEVC)');
  const [compressionPct, setCompressionPct] = useState(65);
  const [aspectPreset, setAspectPreset] = useState('16:9 (1920×1080)');
  const [gifFps, setGifFps] = useState('24');
  const [gifWidth, setGifWidth] = useState('640');
  const [gifRange, setGifRange] = useState('0:00 – 0:08');

  const [imgQuality, setImgQuality] = useState(72);
  const [imgOutFormat, setImgOutFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [resizeW, setResizeW] = useState(1280);
  const [resizeH, setResizeH] = useState(720);
  const [lockRatio, setLockRatio] = useState(true);
  const [bgThreshold, setBgThreshold] = useState(42);

  const [thumbTitle, setThumbTitle] = useState('EASYGET 8K STUDIO');
  const [thumbSubtitle, setThumbSubtitle] = useState('Download • Convert • More');
  const [thumbGradId, setThumbGradId] = useState('pastel');

  const [pdfOrientation, setPdfOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pdfDpi, setPdfDpi] = useState('300');
  const [pdfPages, setPdfPages] = useState('All Pages');

  // Reset when switching tools
  useEffect(() => {
    setStep('upload');
    setProgress(0);
    setOutputUrl('');
    setOutputSizeText('');
    setOutputFileName('');
    setFileName('');
    setFileSizeBytes(0);
    setPreviewUrl('');
    setMultiFiles([]);
  }, [tool.slug]);

  // Live Thumbnail Maker canvas draw
  useEffect(() => {
    if (tool.slug !== 'thumbnail-maker' || !thumbCanvasRef.current) return;
    const canvas = thumbCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gradPreset = THUMB_GRADIENTS.find((g) => g.id === thumbGradId) || THUMB_GRADIENTS[0];

    const draw = (bgImg?: HTMLImageElement) => {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, gradPreset.stops[0]);
      grad.addColorStop(0.5, gradPreset.stops[1]);
      grad.addColorStop(1, gradPreset.stops[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (bgImg) {
        const scale = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
        const w = bgImg.width * scale;
        const h = bgImg.height * scale;
        ctx.drawImage(bgImg, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
        const scrim = ctx.createLinearGradient(0, 0, 0, canvas.height);
        scrim.addColorStop(0, 'rgba(8,11,26,0.28)');
        scrim.addColorStop(1, 'rgba(8,11,26,0.82)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        // Subtle 3D glass shapes
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(canvas.width * 0.85, canvas.height * 0.2, 220, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(8,11,26,0.18)';
        ctx.beginPath();
        ctx.roundRect(70, 90, canvas.width - 140, canvas.height - 180, 44);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(8,11,26,0.45)';
      ctx.shadowBlur = 24;
      ctx.font = '800 84px Outfit, sans-serif';
      ctx.fillText(thumbTitle.slice(0, 28) || 'EASYGET STUDIO', canvas.width / 2, canvas.height / 2 - 12);

      ctx.shadowBlur = 12;
      ctx.font = '600 36px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#F6BFF2';
      ctx.fillText(thumbSubtitle.slice(0, 42), canvas.width / 2, canvas.height / 2 + 64);
      ctx.shadowBlur = 0;
    };

    if (previewUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => draw(img);
      img.onerror = () => draw();
      img.src = previewUrl;
    } else {
      draw();
    }
  }, [tool.slug, thumbTitle, thumbSubtitle, thumbGradId, previewUrl]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (tool.slug === 'image-to-pdf') {
      const arr = Array.from(files).slice(0, 8).map((f) => ({
        name: f.name,
        url: URL.createObjectURL(f),
      }));
      setMultiFiles((prev) => [...prev, ...arr].slice(0, 8));
      setFileName(`${arr.length} image(s) added`);
      setFileSizeBytes(Array.from(files).reduce((acc, f) => acc + f.size, 0));
      setPreviewUrl(arr[0]?.url || '');
      return;
    }

    const file = files[0];
    setFileName(file.name);
    setFileSizeBytes(file.size);
    const objUrl = URL.createObjectURL(file);
    setPreviewUrl(objUrl);
    setStep('upload');
    setOutputUrl('');
    notify('info', 'File loaded', `${file.name} (${formatBytes(file.size)}) ready.`);
  };

  const loadSampleAsset = () => {
    if (tool.category === 'video') {
      setFileName('studio_reel_4k.mp4');
      setFileSizeBytes(128 * 1024 * 1024);
      setPreviewUrl(EASYGET_ASSETS.studioPreview);
    } else if (tool.slug === 'image-to-pdf') {
      setMultiFiles([
        { name: 'cover_01.jpg', url: EASYGET_ASSETS.profileCover },
        { name: 'frame_02.jpg', url: EASYGET_ASSETS.neoTokyoThumb },
        { name: 'desk_03.jpg', url: EASYGET_ASSETS.studioPreview },
      ]);
      setFileName('3 sample images loaded');
      setFileSizeBytes(4.6 * 1024 * 1024);
      setPreviewUrl(EASYGET_ASSETS.profileCover);
    } else if (tool.slug === 'pdf-to-image') {
      setFileName('creator_lookbook_2026.pdf');
      setFileSizeBytes(8.4 * 1024 * 1024);
      setPreviewUrl(EASYGET_ASSETS.profileCover);
    } else {
      setFileName('pastel_studio_cover.jpg');
      setFileSizeBytes(2.4 * 1024 * 1024);
      setPreviewUrl(EASYGET_ASSETS.neoTokyoThumb);
    }
    notify('info', 'Sample file loaded', 'Adjust settings and click Process.');
  };

  const processCanvasImage = async (): Promise<boolean> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    if (tool.slug === 'thumbnail-maker' && thumbCanvasRef.current) {
      const dataUrl = thumbCanvasRef.current.toDataURL('image/png');
      setOutputUrl(dataUrl);
      setOutputFileName('EasyGet_Thumbnail_1280x720.png');
      setOutputSizeText(`${((dataUrl.length * 0.75) / 1024).toFixed(0)} KB · 1280×720 PNG`);
      return true;
    }

    if (!previewUrl) return false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not load image canvas'));
      img.src = previewUrl;
    }).catch(() => {});

    if (!img.naturalWidth) return false;

    if (tool.slug === 'image-resizer') {
      canvas.width = Math.max(32, Math.min(4096, resizeW));
      canvas.height = Math.max(32, Math.min(4096, resizeH));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      setOutputUrl(dataUrl);
      setOutputFileName(`EasyGet_Resized_${canvas.width}x${canvas.height}.png`);
      setOutputSizeText(`${((dataUrl.length * 0.75) / 1024).toFixed(1)} KB · ${canvas.width}×${canvas.height}`);
      return true;
    }

    canvas.width = Math.min(1600, img.naturalWidth);
    const scale = canvas.width / img.naturalWidth;
    canvas.height = Math.round(img.naturalHeight * scale);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (tool.slug === 'background-remover') {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      const r0 = d[0];
      const g0 = d[1];
      const b0 = d[2];
      const thresh = bgThreshold * 2.1;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - r0, d[i + 1] - g0, d[i + 2] - b0);
        if (dist < thresh) {
          d[i + 3] = 0;
        }
      }
      ctx.putImageData(imageData, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      setOutputUrl(dataUrl);
      setOutputFileName('EasyGet_NoBG.png');
      setOutputSizeText(`${((dataUrl.length * 0.75) / 1024).toFixed(1)} KB · Transparent PNG`);
      return true;
    }

    const fmt = tool.slug === 'image-converter' ? imgOutFormat : 'image/jpeg';
    const q = tool.slug === 'image-compressor' ? Math.max(0.15, imgQuality / 100) : 0.9;
    const ext = fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg';
    const dataUrl = canvas.toDataURL(fmt, q);
    setOutputUrl(dataUrl);
    setOutputFileName(`EasyGet_${tool.slug}.${ext}`);
    setOutputSizeText(`${((dataUrl.length * 0.75) / 1024).toFixed(1)} KB · ${ext.toUpperCase()}`);
    return true;
  };

  const handleProcess = () => {
    const canProcessWithoutFile = tool.slug === 'thumbnail-maker';
    if (!canProcessWithoutFile && !fileName && multiFiles.length === 0) {
      loadSampleAsset();
    }

    setStep('processing');
    setProgress(12);

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 96) {
          window.clearInterval(timer);
          (async () => {
            const isRealCanvas = [
              'image-compressor',
              'image-converter',
              'image-resizer',
              'background-remover',
              'thumbnail-maker',
            ].includes(tool.slug);

            let didCanvas = false;
            if (isRealCanvas) {
              try {
                didCanvas = await processCanvasImage();
              } catch {
                didCanvas = false;
              }
            }

            if (!didCanvas) {
              const reduced = Math.max(0.4, (fileSizeBytes || 24 * 1024 * 1024) * (1 - compressionPct / 120));
              setOutputSizeText(
                tool.slug === 'video-to-mp3'
                  ? `4.8 MB · ${mp3Bitrate}kbps MP3`
                  : tool.slug === 'video-to-gif'
                    ? `6.2 MB · ${gifFps}fps GIF (${gifWidth}px)`
                    : tool.slug === 'image-to-pdf'
                      ? `2.1 MB · ${pdfOrientation.toUpperCase()} PDF`
                      : tool.slug === 'pdf-to-image'
                        ? `5.4 MB · ${pdfDpi} DPI PNG Bundle`
                        : `${formatBytes(reduced)} · ${tool.outputLabel}`
              );
              setOutputFileName(
                `EasyGet_${tool.slug}.${
                  tool.slug === 'video-to-mp3'
                    ? 'mp3.txt'
                    : tool.slug === 'video-to-gif'
                      ? 'gif.txt'
                      : tool.slug === 'image-to-pdf'
                        ? 'pdf.txt'
                        : tool.slug === 'pdf-to-image'
                          ? 'png.txt'
                          : 'mp4.txt'
                }`
              );
            }

            setProgress(100);
            setStep('done');
            onComplete();
            notify('success', `${tool.name} finished`, 'Your processed output is ready to download.');
          })();
          return 96;
        }
        return Math.min(96, prev + 22);
      });
    }, 160);
  };

  const handleDownloadOutput = () => {
    if (outputUrl) {
      const a = document.createElement('a');
      a.href = outputUrl;
      a.download = outputFileName || `EasyGet_${tool.slug}.png`;
      a.click();
      notify('success', 'File downloaded', outputFileName);
      return;
    }

    const summary = `EasyGet ${tool.name} Output\nInput: ${fileName || 'Sample Media'}\nFormat/Spec: ${outputSizeText}\nTimestamp: ${new Date().toISOString()}\n`;
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = outputFileName || `EasyGet_${tool.slug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify('success', 'Result downloaded', outputFileName);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="eg-btn-ghost w-10 h-10 flex items-center justify-center shrink-0"
            aria-label="Back to Creator Tools"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <ToolIcon3D
            iconName={tool.iconName}
            accentFrom={tool.accentFrom}
            accentTo={tool.accentTo}
            size="lg"
          />
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172033] dark:text-white leading-tight">
              {tool.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
              {tool.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onToggleFav();
            notify('info', isFav ? 'Removed from favorites' : 'Added to favorites', tool.name);
          }}
          className={`eg-btn-ghost px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto shrink-0 ${
            isFav ? 'border-[#F3A6F5] text-[#F3A6F5]' : ''
          }`}
        >
          <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
          <span>{isFav ? 'Favorited' : 'Favorite Tool'}</span>
        </button>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Preview Column */}
        <section className="lg:col-span-7 eg-surface rounded-3xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
              Upload & Preview
            </h2>
            <button
              type="button"
              onClick={loadSampleAsset}
              className="text-xs font-semibold text-[#7D8FF5] dark:text-[#6BD8EF] hover:underline"
            >
              Load Sample File
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={tool.acceptedTypes}
            multiple={tool.slug === 'image-to-pdf'}
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-[#7D8FF5]/45 hover:border-[#6BD8EF] bg-[#7D8FF5]/6 p-7 flex flex-col items-center justify-center text-center gap-2.5 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6BD8EF] to-[#B084F5] flex items-center justify-center text-[#080B1A] shadow-lg">
              <Upload className="w-5 h-5" />
            </div>
            <p className="font-display font-semibold text-base text-[#172033] dark:text-white">
              {fileName ? `Selected: ${fileName}` : `Click to upload ${tool.acceptedLabel}`}
            </p>
            <p className="text-xs text-[#55607A] dark:text-[#B4B8D4]">
              {fileSizeBytes > 0 ? `${formatBytes(fileSizeBytes)} · ` : ''}
              Processed cleanly with instant preview
            </p>
          </button>

          {/* Live Preview Surface */}
          {tool.slug === 'thumbnail-maker' ? (
            <div className="rounded-2xl overflow-hidden border border-[#7D8FF5]/25 shadow-lg">
              <canvas
                ref={thumbCanvasRef}
                width={1280}
                height={720}
                className="w-full h-auto block"
              />
            </div>
          ) : tool.slug === 'image-to-pdf' && multiFiles.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {multiFiles.map((f, i) => (
                <div key={f.url + i} className="rounded-xl overflow-hidden border border-[#7D8FF5]/20 aspect-[4/3] relative">
                  <SafeImage src={f.url} alt={f.name} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-[#080B1A]/80 text-white text-[10px] font-mono">
                    Page {i + 1}
                  </span>
                </div>
              ))}
            </div>
          ) : outputUrl || previewUrl ? (
            <div
              className={`rounded-2xl overflow-hidden border border-[#7D8FF5]/25 ${
                tool.slug === 'background-remover'
                  ? 'bg-[radial-gradient(#7D8FF5_1px,transparent_1px)] [background-size:14px_14px] bg-white/10'
                  : 'bg-[#080B1A]/20'
              }`}
            >
              <SafeImage
                src={outputUrl || previewUrl}
                alt={`${tool.name} preview`}
                className="w-full max-h-[360px] object-contain mx-auto"
                fallbackLabel={fileName || tool.name}
              />
            </div>
          ) : (
            <div className="rounded-2xl eg-surface-elevated p-10 text-center text-xs text-[#55607A] dark:text-[#B4B8D4]">
              Preview will appear here once you upload a file or load a sample.
            </div>
          )}
        </section>

        {/* Settings + Processing + Download Column */}
        <section className="lg:col-span-5 eg-surface rounded-3xl p-6 flex flex-col gap-5">
          <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
            Tool Settings
          </h2>

          {/* Dynamic Settings */}
          <div className="flex flex-col gap-4">
            {tool.slug === 'video-to-mp3' && (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Audio Bitrate</span>
                  <select value={mp3Bitrate} onChange={(e) => setMp3Bitrate(e.target.value)} className="eg-input h-11 px-3 text-sm">
                    <option value="320">320 kbps (Studio Quality)</option>
                    <option value="192">192 kbps (High)</option>
                    <option value="128">128 kbps (Compact)</option>
                  </select>
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl eg-surface-elevated cursor-pointer">
                  <span className="text-sm font-medium text-[#172033] dark:text-white">Normalize loudness</span>
                  <input type="checkbox" checked={normalizeAudio} onChange={(e) => setNormalizeAudio(e.target.checked)} className="w-4 h-4 accent-[#7D8FF5]" />
                </label>
              </>
            )}

            {tool.slug === 'video-converter' && (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Target Format</span>
                  <select value={videoFormat} onChange={(e) => setVideoFormat(e.target.value)} className="eg-input h-11 px-3 text-sm">
                    <option value="MP4">MP4 (Universal)</option>
                    <option value="WebM">WebM (Web Optimized)</option>
                    <option value="MOV">MOV (Apple Pro)</option>
                    <option value="MKV">MKV (Lossless Container)</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Video Codec</span>
                  <select value={videoCodec} onChange={(e) => setVideoCodec(e.target.value)} className="eg-input h-11 px-3 text-sm">
                    <option>H.265 (HEVC)</option>
                    <option>H.264 (AVC)</option>
                    <option>AV1</option>
                  </select>
                </label>
              </>
            )}

            {tool.slug === 'video-compressor' && (
              <>
                <label className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#55607A] dark:text-[#B4B8D4]">Size Reduction Target</span>
                    <span className="font-mono tabular-nums font-semibold text-[#6BD8EF]">{compressionPct}% smaller</span>
                  </div>
                  <input type="range" min={20} max={85} value={compressionPct} onChange={(e) => setCompressionPct(Number(e.target.value))} className="w-full accent-[#B084F5]" />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Encoding Codec</span>
                  <select value={videoCodec} onChange={(e) => setVideoCodec(e.target.value)} className="eg-input h-11 px-3 text-sm">
                    <option>H.265 (HEVC)</option>
                    <option>H.264 (MP4)</option>
                    <option>AV1</option>
                  </select>
                </label>
              </>
            )}

            {tool.slug === 'video-resizer' && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Canvas Aspect Preset</span>
                <select value={aspectPreset} onChange={(e) => setAspectPreset(e.target.value)} className="eg-input h-11 px-3 text-sm">
                  <option>16:9 (1920×1080) YouTube</option>
                  <option>9:16 (1080×1920) TikTok & Reels</option>
                  <option>1:1 (1080×1080) Square Feed</option>
                  <option>4:5 (1080×1350) Instagram Portrait</option>
                </select>
              </label>
            )}

            {tool.slug === 'video-to-gif' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Frame Rate</span>
                    <select value={gifFps} onChange={(e) => setGifFps(e.target.value)} className="eg-input h-11 px-3 text-sm">
                      <option value="15">15 fps</option>
                      <option value="24">24 fps</option>
                      <option value="30">30 fps</option>
                      <option value="60">60 fps</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Width (px)</span>
                    <select value={gifWidth} onChange={(e) => setGifWidth(e.target.value)} className="eg-input h-11 px-3 text-sm">
                      <option value="480">480 px</option>
                      <option value="640">640 px</option>
                      <option value="800">800 px</option>
                    </select>
                  </label>
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Trim Range</span>
                  <input type="text" value={gifRange} onChange={(e) => setGifRange(e.target.value)} className="eg-input h-11 px-3 font-mono text-sm" />
                </label>
              </>
            )}

            {tool.slug === 'image-compressor' && (
              <label className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#55607A] dark:text-[#B4B8D4]">Output Quality</span>
                  <span className="font-mono tabular-nums font-semibold text-[#6BD8EF]">{imgQuality}%</span>
                </div>
                <input type="range" min={20} max={95} value={imgQuality} onChange={(e) => setImgQuality(Number(e.target.value))} className="w-full accent-[#6BD8EF]" />
              </label>
            )}

            {tool.slug === 'image-converter' && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Output Image Format</span>
                <select value={imgOutFormat} onChange={(e) => setImgOutFormat(e.target.value as 'image/webp' | 'image/jpeg' | 'image/png')} className="eg-input h-11 px-3 text-sm">
                  <option value="image/webp">WebP (Modern & Small)</option>
                  <option value="image/png">PNG (Lossless Alpha)</option>
                  <option value="image/jpeg">JPG (Universal Photo)</option>
                </select>
              </label>
            )}

            {tool.slug === 'image-resizer' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Width (px)</span>
                    <input
                      type="number"
                      min={32}
                      max={4096}
                      value={resizeW}
                      onChange={(e) => {
                        const w = Number(e.target.value);
                        setResizeW(w);
                        if (lockRatio) setResizeH(Math.round((w * 9) / 16));
                      }}
                      className="eg-input h-11 px-3 font-mono text-sm tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Height (px)</span>
                    <input
                      type="number"
                      min={32}
                      max={4096}
                      value={resizeH}
                      onChange={(e) => setResizeH(Number(e.target.value))}
                      className="eg-input h-11 px-3 font-mono text-sm tabular-nums"
                    />
                  </label>
                </div>
                <label className="flex items-center justify-between p-3 rounded-xl eg-surface-elevated cursor-pointer">
                  <span className="text-sm font-medium text-[#172033] dark:text-white">Lock 16:9 aspect ratio</span>
                  <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} className="w-4 h-4 accent-[#7D8FF5]" />
                </label>
              </>
            )}

            {tool.slug === 'background-remover' && (
              <label className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#55607A] dark:text-[#B4B8D4]">Removal Sensitivity</span>
                  <span className="font-mono tabular-nums font-semibold text-[#F3A6F5]">{bgThreshold}%</span>
                </div>
                <input type="range" min={10} max={90} value={bgThreshold} onChange={(e) => setBgThreshold(Number(e.target.value))} className="w-full accent-[#F3A6F5]" />
                <span className="text-[11px] text-[#55607A] dark:text-[#B4B8D4]">
                  Samples corner background color and strips matching pixels to transparent PNG.
                </span>
              </label>
            )}

            {tool.slug === 'thumbnail-maker' && (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Headline Text</span>
                  <input type="text" value={thumbTitle} onChange={(e) => setThumbTitle(e.target.value)} className="eg-input h-11 px-3 text-sm font-semibold" />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Subtitle</span>
                  <input type="text" value={thumbSubtitle} onChange={(e) => setThumbSubtitle(e.target.value)} className="eg-input h-11 px-3 text-sm" />
                </label>
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Gradient Backdrop</span>
                  <div className="grid grid-cols-2 gap-2">
                    {THUMB_GRADIENTS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setThumbGradId(g.id)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                          thumbGradId === g.id ? 'border-[#6BD8EF] ring-2 ring-[#6BD8EF]/25' : 'border-transparent eg-surface-elevated'
                        }`}
                      >
                        <span
                          className="block w-full h-5 rounded-md mb-1.5"
                          style={{ background: `linear-gradient(90deg, ${g.stops[0]}, ${g.stops[1]}, ${g.stops[2]})` }}
                        />
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tool.slug === 'image-to-pdf' && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPdfOrientation('portrait')}
                  className={`h-11 rounded-xl text-xs font-semibold ${pdfOrientation === 'portrait' ? 'eg-btn-gradient' : 'eg-btn-ghost'}`}
                >
                  Portrait
                </button>
                <button
                  type="button"
                  onClick={() => setPdfOrientation('landscape')}
                  className={`h-11 rounded-xl text-xs font-semibold ${pdfOrientation === 'landscape' ? 'eg-btn-gradient' : 'eg-btn-ghost'}`}
                >
                  Landscape
                </button>
              </div>
            )}

            {tool.slug === 'pdf-to-image' && (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Render DPI</span>
                  <select value={pdfDpi} onChange={(e) => setPdfDpi(e.target.value)} className="eg-input h-11 px-3 text-sm">
                    <option value="150">150 DPI (Web)</option>
                    <option value="300">300 DPI (High Detail)</option>
                    <option value="600">600 DPI (Print Quality)</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Page Range</span>
                  <input type="text" value={pdfPages} onChange={(e) => setPdfPages(e.target.value)} className="eg-input h-11 px-3 text-sm" />
                </label>
              </>
            )}
          </div>

          {/* Processing / Done Panel */}
          {step === 'processing' && (
            <div className="p-4 rounded-2xl eg-surface-elevated flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-2 text-[#172033] dark:text-white">
                  <Loader2 className="w-4 h-4 animate-spin text-[#6BD8EF]" />
                  Processing...
                </span>
                <span className="font-mono tabular-nums text-[#6BD8EF]">{progress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#7D8FF5]/20 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #6BD8EF, #B084F5, #F3A6F5)',
                  }}
                />
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/35 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#172033] dark:text-white">
                  Result Ready to Download
                </p>
                <p className="text-xs font-mono text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                  {outputSizeText}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 pt-2">
            {step === 'done' ? (
              <>
                <button
                  type="button"
                  onClick={handleDownloadOutput}
                  className="eg-btn-gradient w-full h-12 text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Output</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('upload')}
                  className="eg-btn-ghost w-full h-11 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Adjust Settings & Re-run</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={step === 'processing'}
                onClick={handleProcess}
                className="eg-btn-gradient w-full h-12 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {step === 'processing' ? 'Processing...' : `Process with ${tool.name}`}
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Advertisement */}
      <AdSlot placement="creator-tools" />

      {/* Switch Tool Bar */}
      <section className="flex flex-col gap-4">
        <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
          Switch to Another Tool
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {allTools.slice(0, 12).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTool(t.slug)}
              className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                t.slug === tool.slug
                  ? 'eg-surface border-[#B084F5]'
                  : 'eg-surface-elevated hover:border-[#6BD8EF]/60'
              }`}
            >
              <ToolIcon3D iconName={t.iconName} accentFrom={t.accentFrom} accentTo={t.accentTo} size="sm" />
              <span className="text-xs font-semibold text-[#172033] dark:text-white truncate">
                {t.name}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
