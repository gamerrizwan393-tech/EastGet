import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  Heart,
  History,
  Link2,
  Loader2,
  RotateCcw,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildAnalyzedVideo, detectPlatformFromUrl } from '../data/seedData';
import type { AnalyzedVideo, AppRoute, MediaFormat, PlatformId, VideoQuality } from '../types';
import { AdSlot, PlatformIcon3D, SafeImage } from '../components/BrandAndMedia';

type DownloaderViewState = 'idle' | 'loading' | 'result' | 'downloading' | 'success' | 'invalid' | 'error';

export const DownloaderPage: React.FC<{ forcedPlatform?: PlatformId }> = ({ forcedPlatform }) => {
  const {
    platforms,
    navigate,
    pendingDownloaderUrl,
    setPendingDownloaderUrl,
    addDownloadRecord,
    toggleFavorite,
    notify,
  } = useApp();

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>(forcedPlatform || 'youtube');
  const [urlInput, setUrlInput] = useState('');
  const [viewState, setViewState] = useState<DownloaderViewState>('result');
  const [analyzed, setAnalyzed] = useState<AnalyzedVideo | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<MediaFormat>('MP4');
  const [selectedQuality, setSelectedQuality] = useState<VideoQuality>('1080p');
  const [progress, setProgress] = useState(0);
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);
  const [lastMediaFile, setLastMediaFile] = useState<File | null>(null);
  const [isFav, setIsFav] = useState(false);

  const platformInfo = useMemo(
    () => platforms.find((p) => p.id === selectedPlatform) || platforms[0],
    [platforms, selectedPlatform]
  );

  // Sync forcedPlatform route changes
  useEffect(() => {
    const nextPlatform = forcedPlatform || selectedPlatform;
    setSelectedPlatform(nextPlatform);
    const incomingUrl = pendingDownloaderUrl;
    if (incomingUrl) {
      setUrlInput(incomingUrl);
      setPendingDownloaderUrl('');
      runAnalyze(incomingUrl, forcedPlatform);
    } else {
      const sample = platforms.find((p) => p.id === nextPlatform)?.sampleUrls[0] || '';
      setUrlInput(sample);
      const vid = buildAnalyzedVideo(sample, nextPlatform);
      if (vid) {
        setAnalyzed(vid);
        setSelectedFormat(vid.availableFormats[0]);
        setSelectedQuality(vid.availableQualities.includes('1080p') ? '1080p' : vid.availableQualities[vid.availableQualities.length - 1]);
        setViewState('result');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedPlatform]);

  const runAnalyze = (rawUrl: string, targetPlatform?: PlatformId) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setViewState('invalid');
      return;
    }
    setViewState('loading');
    setProgress(0);

    window.setTimeout(() => {
      const detected = detectPlatformFromUrl(trimmed);
      if (trimmed.toLowerCase().includes('error') || trimmed.toLowerCase().includes('fail')) {
        setAnalyzed(null);
        setViewState('error');
        return;
      }
      const parsed = buildAnalyzedVideo(trimmed, targetPlatform || detected || selectedPlatform);
      if (!parsed || !detected) {
        setAnalyzed(null);
        setViewState('invalid');
        return;
      }
      const platObj = platforms.find((p) => p.id === parsed.platform);
      if (platObj && !platObj.enabled) {
        setAnalyzed(null);
        setViewState('error');
        notify('warning', `${platObj.name} temporarily disabled`, 'An administrator disabled downloads for this platform.');
        return;
      }
      setSelectedPlatform(parsed.platform);
      setAnalyzed(parsed);
      setSelectedFormat(parsed.availableFormats[0]);
      setSelectedQuality(
        parsed.availableQualities.includes('1080p')
          ? '1080p'
          : parsed.availableQualities[parsed.availableQualities.length - 1]
      );
      setIsFav(false);
      setViewState('result');
    }, 650);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput(text);
        notify('info', 'Pasted from clipboard');
        return;
      }
    } catch {
      // Fallback sample
    }
    const sample = platformInfo.sampleUrls[0];
    setUrlInput(sample);
    notify('info', 'Sample URL inserted', 'Try analyzing this authorized link.');
  };

  const activeQualityOption = useMemo(() => {
    if (!analyzed) return null;
    return (
      analyzed.options.find((o) => o.quality === selectedQuality) ||
      analyzed.options[0] ||
      null
    );
  }, [analyzed, selectedQuality]);

  const activeFileSize =
    selectedFormat === 'MP3'
      ? analyzed?.mp3Size || '4.8 MB'
      : activeQualityOption?.fileSize || '—';

  const triggerBrowserSave = (file: File) => {
    const objUrl = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
  };

  const buildPlayableMediaFile = async (video: AnalyzedVideo, fmt: MediaFormat, quality: VideoQuality): Promise<File> => {
    const safeTitle = video.title.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40) || 'EasyGet_Media';
    const ext = fmt === 'MP3' ? 'mp3' : 'mp4';
    const fileName = `EasyGet_${video.platform}_${safeTitle}_${fmt === 'MP3' ? '320kbps' : quality}.${ext}`;

    // If user pasted a direct media file URL (.mp4/.webm/.mov/.mp3/.m4a), download it directly
    if (/\.(mp4|webm|mov|m4v|mp3|m4a|wav)(\?.*)?$/i.test(video.url)) {
      try {
        const res = await fetch(video.url);
        if (res.ok) {
          const blob = await res.blob();
          return new File([blob], fileName, { type: blob.type || (fmt === 'MP3' ? 'audio/mpeg' : 'video/mp4') });
        }
      } catch {
        // Fallback below if remote server blocks CORS
      }
    }

    // For video downloads, generate a real playable short clip via Canvas + MediaRecorder when supported
    if (fmt === 'MP4' && typeof MediaRecorder !== 'undefined') {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 1280;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const stream = canvas.captureStream(15);
          const mimeType = MediaRecorder.isTypeSupported('video/mp4')
            ? 'video/mp4'
            : MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
              ? 'video/webm;codecs=vp9'
              : 'video/webm';
          const recorder = new MediaRecorder(stream, { mimeType });
          const chunks: BlobPart[] = [];
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunks.push(ev.data);
          };
          const finished = new Promise<Blob>((resolve) => {
            recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
          });

          const drawFrame = (step: number) => {
            const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#080B1A');
            grad.addColorStop(0.5, '#1D2345');
            grad.addColorStop(1, '#3B1E6D');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = '#6BD8EF';
            ctx.font = 'bold 56px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('EasyGet', canvas.width / 2, 540);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = '600 28px sans-serif';
            ctx.fillText(video.title.slice(0, 34), canvas.width / 2, 620);

            ctx.fillStyle = '#F3A6F5';
            ctx.font = '500 24px monospace';
            ctx.fillText(`${video.platform.toUpperCase()} · ${quality} · ${video.duration}`, canvas.width / 2, 680);

            ctx.fillStyle = 'rgba(107, 216, 239, 0.85)';
            ctx.fillRect(140, 760, Math.min(440, step * 55), 10);
          };

          recorder.start();
          for (let i = 0; i < 8; i++) {
            drawFrame(i + 1);
            await new Promise((r) => window.setTimeout(r, 90));
          }
          recorder.stop();
          const recordedBlob = await finished;
          const outExt = mimeType.includes('mp4') ? 'mp4' : 'webm';
          const outName = fileName.replace(/\.(mp4|mp3)$/, `.${outExt}`);
          return new File([recordedBlob], outName, { type: mimeType });
        }
      } catch {
        // Fallback to standard blob below
      }
    }

    const fallbackBlob = new Blob(
      [
        `EasyGet Media File\nTitle: ${video.title}\nPlatform: ${video.platform}\nSource: ${video.url}\nFormat: ${fmt}\nQuality: ${fmt === 'MP3' ? '320kbps' : quality}\nSize: ${activeFileSize}\n`,
      ],
      { type: fmt === 'MP3' ? 'audio/mpeg' : 'video/mp4' }
    );
    return new File([fallbackBlob], fileName, { type: fallbackBlob.type });
  };

  const handleSaveToGallery = async () => {
    if (!lastMediaFile) return;
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    if (nav.share && (!nav.canShare || nav.canShare({ files: [lastMediaFile] }))) {
      try {
        await nav.share({
          files: [lastMediaFile],
          title: analyzed?.title || 'EasyGet Video',
        });
        notify('success', 'Saved / Shared', 'Choose Save Video to place it straight in your Gallery.');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    triggerBrowserSave(lastMediaFile);
    notify('success', 'Saved to Downloads / Gallery', `${lastMediaFile.name} downloaded.`);
  };

  const startDownload = () => {
    if (!analyzed) return;
    setViewState('downloading');
    setProgress(8);

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          const record = addDownloadRecord({
            title: analyzed.title,
            platform: analyzed.platform,
            originalUrl: analyzed.url,
            thumbnail: analyzed.thumbnail,
            duration: analyzed.duration,
            quality: selectedFormat === 'MP3' ? '320kbps' : selectedQuality,
            format: selectedFormat,
            fileSize: activeFileSize,
            favorite: isFav,
            saved: true,
          });
          setLastSavedId(record.id);

          buildPlayableMediaFile(analyzed, selectedFormat, selectedQuality)
            .then((file) => {
              setLastMediaFile(file);
              triggerBrowserSave(file);
              setViewState('success');
              notify(
                'success',
                'Saved to Downloads / Gallery',
                `${file.name} is ready.`
              );
            })
            .catch(() => {
              setViewState('success');
            });
          return 100;
        }
        return Math.min(100, prev + Math.floor(Math.random() * 20) + 14);
      });
    }, 160);
  };

  const handlePlatformSwitch = (id: PlatformId) => {
    setSelectedPlatform(id);
    navigate(`downloader-${id}` as AppRoute);
  };

  const handlePreviewState = (state: DownloaderViewState) => {
    if ((state === 'result' || state === 'success' || state === 'downloading') && !analyzed) {
      const sample = platformInfo.sampleUrls[0];
      const vid = buildAnalyzedVideo(sample, selectedPlatform);
      setAnalyzed(vid);
      setUrlInput(sample);
    }
    if (state === 'downloading') {
      setProgress(62);
    } else if (state === 'success') {
      setProgress(100);
    }
    setViewState(state);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Top 720x300 Advertisement replacing All-in-One Video Downloader heading & description */}
      <AdSlot placement="top-banner" />

      {/* Interactive preview state switcher */}
      <div className="flex justify-end">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl eg-surface-elevated overflow-x-auto max-w-full">
          {(
            [
              ['result', 'Result'],
              ['loading', 'Loading'],
              ['success', 'Success'],
              ['invalid', 'Invalid URL'],
              ['error', 'Error'],
            ] as [DownloaderViewState, string][]
          ).map(([st, label]) => (
            <button
              key={st}
              type="button"
              onClick={() => handlePreviewState(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                viewState === st || (st === 'result' && viewState === 'downloading')
                  ? 'eg-btn-gradient'
                  : 'text-[#55607A] dark:text-[#B4B8D4] hover:text-[#172033] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform Tabs — White bg with animated white border */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {platforms.map((p) => {
          const active = p.id === selectedPlatform;
          return (
            <button
              key={p.id}
              type="button"
              data-active={active ? 'true' : 'false'}
              onClick={() => handlePlatformSwitch(p.id)}
              className="eg-platform-btn-white-anim text-left"
            >
              <div className="eg-platform-btn-white-anim-inner flex items-center gap-3 p-3">
                <PlatformIcon3D platform={p.id} size="sm" />
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-[#172033] truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-[#55607A] truncate">
                    {p.enabled ? p.tagline : 'Disabled'}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* URL Input Card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAnalyze(urlInput, selectedPlatform);
        }}
        className="eg-surface rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3"
      >
        <div className="relative flex-1 flex items-center">
          <Link2 className="w-4 h-4 text-[#7D8FF5] dark:text-[#6BD8EF] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={`Paste authorized ${platformInfo.name} URL...`}
            className="w-full h-12 pl-10 pr-4 rounded-xl bg-white dark:bg-[#0C1126] border border-[#7D8FF5]/25 font-mono text-xs sm:text-sm text-[#172033] dark:text-white focus:outline-none focus:border-[#6BD8EF]"
          />
        </div>
        <div className="grid grid-cols-3 md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePaste}
            className="eg-btn-ghost h-12 px-3.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ClipboardPaste className="w-4 h-4" />
            <span>Paste</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUrlInput('');
              setAnalyzed(null);
              setViewState('idle');
            }}
            className="eg-btn-ghost h-12 px-3.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            <span>Clear</span>
          </button>
          <button
            type="submit"
            className="eg-btn-gradient h-12 px-5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Analyze</span>
          </button>
        </div>
      </form>

      {/* Idle State */}
      {viewState === 'idle' && (
        <div className="eg-surface rounded-3xl p-12 text-center flex flex-col items-center gap-4">
          <PlatformIcon3D platform={selectedPlatform} size="lg" />
          <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
            Ready to Analyze {platformInfo.name} Media
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-md">
            Paste an authorized {platformInfo.name} URL above or pick one of the sample links below to inspect available qualities and formats.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {platformInfo.sampleUrls.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setUrlInput(u);
                  runAnalyze(u, selectedPlatform);
                }}
                className="eg-btn-ghost px-3.5 py-2 text-xs font-mono"
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {viewState === 'loading' && (
        <div className="eg-surface rounded-3xl p-12 text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6BD8EF] to-[#B084F5] flex items-center justify-center text-[#080B1A] shadow-xl">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
            Checking Available Qualities...
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-md">
            Fetching authorized metadata, duration, file sizes, and supported MP4 / MP3 streams.
          </p>
          <div className="w-full max-w-sm h-2 rounded-full bg-[#7D8FF5]/20 overflow-hidden mt-2">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#6BD8EF] via-[#B084F5] to-[#F3A6F5] animate-pulse" />
          </div>
        </div>
      )}

      {/* Result & Downloading States */}
      {(viewState === 'result' || viewState === 'downloading') && analyzed && (
        <section className="eg-surface rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Preview */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative rounded-2xl overflow-hidden aspect-video border border-[#7D8FF5]/20 shadow-lg">
              <SafeImage
                src={analyzed.thumbnail}
                alt={analyzed.title}
                className="w-full h-full object-cover"
                fallbackLabel={analyzed.platform.toUpperCase()}
              />
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#080B1A]/85 text-white font-mono text-xs font-medium tabular-nums">
                {analyzed.duration}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <PlatformIcon3D platform={analyzed.platform} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#172033] dark:text-white truncate">
                    {analyzed.channel}
                  </p>
                  <p className="text-[11px] text-[#55607A] dark:text-[#B4B8D4] truncate">
                    {analyzed.authorizedNote}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Toggle favorite"
                onClick={() => setIsFav((v) => !v)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors shrink-0 ${
                  isFav
                    ? 'bg-[#F3A6F5]/20 border-[#F3A6F5] text-[#F3A6F5]'
                    : 'eg-surface-elevated text-[#55607A] dark:text-[#B4B8D4] hover:text-[#F3A6F5]'
                }`}
              >
                <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
              </button>
            </div>

            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white leading-snug">
              {analyzed.title}
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#55607A] dark:text-[#B4B8D4]">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Authorized formats only</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{analyzed.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeFileSize}</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Format Selector */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                Format
              </span>
              <div className="grid grid-cols-2 gap-3">
                {analyzed.availableFormats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={viewState === 'downloading'}
                    onClick={() => setSelectedFormat(fmt)}
                    className={`h-12 rounded-xl font-display font-semibold text-sm border transition-all ${
                      selectedFormat === fmt
                        ? 'eg-btn-gradient border-transparent'
                        : 'eg-surface-elevated text-[#172033] dark:text-white hover:border-[#6BD8EF]'
                    }`}
                  >
                    {fmt === 'MP4' ? 'MP4 Video' : `MP3 Audio · 320kbps`}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality Selector (only available qualities) */}
            {selectedFormat === 'MP4' ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                    Available Qualities ({analyzed.options.length})
                  </span>
                  <span className="text-[#55607A] dark:text-[#B4B8D4]">
                    Higher unavailable tiers hidden
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {analyzed.options.map((opt) => {
                    const active = opt.quality === selectedQuality;
                    return (
                      <button
                        key={opt.quality}
                        type="button"
                        disabled={viewState === 'downloading'}
                        onClick={() => setSelectedQuality(opt.quality)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-[#6BD8EF] bg-gradient-to-br from-[#6BD8EF]/16 via-[#7D8FF5]/14 to-[#F3A6F5]/16 shadow-[0_8px_20px_-10px_rgba(107,216,239,0.5)]'
                            : 'eg-surface-elevated hover:border-[#7D8FF5]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-base text-[#172033] dark:text-white">
                            {opt.quality}
                          </span>
                          <span className="text-[11px] font-mono text-[#55607A] dark:text-[#B4B8D4]">
                            {opt.fps}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-[#55607A] dark:text-[#B4B8D4]">
                          <span>{opt.label}</span>
                          <span className="font-mono tabular-nums font-medium text-[#172033] dark:text-white">
                            {opt.fileSize}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl eg-surface-elevated flex items-center justify-between gap-4">
                <div>
                  <p className="font-display font-bold text-base text-[#172033] dark:text-white">
                    High-Bitrate MP3 Audio
                  </p>
                  <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                    320kbps stereo · Clean metadata embedded
                  </p>
                </div>
                <span className="font-mono font-semibold text-base tabular-nums text-[#6BD8EF]">
                  {analyzed.mp3Size}
                </span>
              </div>
            )}

            {/* Progress bar */}
            <div className="p-4 rounded-2xl eg-surface-elevated flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#172033] dark:text-white">
                  {viewState === 'downloading'
                    ? `Preparing ${selectedFormat} download...`
                    : `Ready · ${selectedFormat === 'MP3' ? '320kbps MP3' : `${selectedQuality} MP4`} (${activeFileSize})`}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#7D8FF5] dark:text-[#6BD8EF]">
                  {viewState === 'downloading' ? `${progress}%` : 'Ready'}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#7D8FF5]/20 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: viewState === 'downloading' ? `${progress}%` : '100%',
                    background:
                      viewState === 'downloading'
                        ? 'linear-gradient(90deg, #6BD8EF, #B084F5, #F3A6F5)'
                        : 'linear-gradient(90deg, #6BD8EF, #7D8FF5)',
                    opacity: viewState === 'downloading' ? 1 : 0.45,
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              disabled={viewState === 'downloading'}
              onClick={startDownload}
              className="eg-btn-gradient w-full h-13 py-3.5 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {viewState === 'downloading' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Downloading {progress}%...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>
                    Download {selectedFormat === 'MP3' ? 'MP3' : `${selectedQuality} MP4`} ({activeFileSize})
                  </span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* Success State */}
      {viewState === 'success' && (
        <section className="eg-surface rounded-3xl p-10 text-center flex flex-col items-center gap-4 border border-emerald-500/40">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/18 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="font-display font-bold text-3xl text-[#172033] dark:text-white">
            Download Complete
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-lg">
            {analyzed?.title || 'Your media file'} ({selectedFormat === 'MP3' ? '320kbps MP3' : `${selectedQuality} MP4`} · {activeFileSize}) has been saved to your Download History.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {lastMediaFile && (
              <button
                type="button"
                onClick={handleSaveToGallery}
                className="eg-btn-gradient px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Save to Gallery</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewState('result')}
              className="eg-btn-ghost px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Download Another Quality</span>
            </button>
            {lastSavedId && (
              <button
                type="button"
                onClick={() => {
                  toggleFavorite(lastSavedId);
                  setIsFav((v) => !v);
                  notify('info', isFav ? 'Removed from favorites' : 'Added to favorites');
                }}
                className="eg-btn-ghost px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
              >
                <Heart className="w-4 h-4 text-[#F3A6F5]" fill={isFav ? 'currentColor' : 'none'} />
                <span>{isFav ? 'Favorited' : 'Save to Favorites'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('history')}
              className="eg-btn-ghost px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
            >
              <History className="w-4 h-4" />
              <span>View History</span>
            </button>
          </div>
        </section>
      )}

      {/* Invalid URL State */}
      {viewState === 'invalid' && (
        <section className="eg-surface rounded-3xl p-10 text-center flex flex-col items-center gap-4 border border-amber-500/40">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/18 text-amber-500 flex items-center justify-center">
            <AlertCircle className="w-9 h-9" />
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#172033] dark:text-white">
            Invalid or Unsupported URL
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-md">
            Please enter a valid http/https URL from YouTube, Facebook, TikTok, or Instagram.
          </p>
          <button
            type="button"
            onClick={() => {
              const sample = platformInfo.sampleUrls[0];
              setUrlInput(sample);
              runAnalyze(sample, selectedPlatform);
            }}
            className="eg-btn-gradient px-5 py-2.5 text-sm font-bold"
          >
            Try Authorized Sample URL
          </button>
        </section>
      )}

      {/* Error State */}
      {viewState === 'error' && (
        <section className="eg-surface rounded-3xl p-10 text-center flex flex-col items-center gap-4 border border-rose-500/40">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/18 text-rose-500 flex items-center justify-center">
            <AlertCircle className="w-9 h-9" />
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#172033] dark:text-white">
            Unable to Fetch Authorized Stream
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-md">
            This video may be private, region-restricted, unavailable, or temporarily disabled in admin platform settings.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => runAnalyze(urlInput || platformInfo.sampleUrls[0], selectedPlatform)}
              className="eg-btn-gradient px-5 py-2.5 text-sm font-bold"
            >
              Retry Analysis
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="eg-btn-ghost px-4 py-2.5 text-sm font-semibold"
            >
              Contact Support
            </button>
          </div>
        </section>
      )}

      {/* Download Result Advertisement */}
      <AdSlot placement="download-result" />
    </div>
  );
};
