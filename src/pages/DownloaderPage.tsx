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
    website,
    system,
    isAdminAuthorized,
    setAdminSection,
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
  const [lastDownloadUrl, setLastDownloadUrl] = useState<string | null>(null);
  const [lastDownloadName, setLastDownloadName] = useState<string>('EasyGet_Video.mp4');
  const [lastErrorMessage, setLastErrorMessage] = useState<string>('');
  const [isFav, setIsFav] = useState(false);
  const [apifyConfigured, setApifyConfigured] = useState(false);

  const extractorApiUrl = useMemo(() => {
    const raw =
      website.extractorApiUrl ||
      (system.apiEndpoint && system.apiEndpoint !== 'https://api.easyget.app/v2/media'
        ? system.apiEndpoint
        : '') ||
      (import.meta.env.VITE_EXTRACTOR_API_URL as string | undefined) ||
      '';
    return raw.trim().replace(/\/+$/, '');
  }, [website.extractorApiUrl, system.apiEndpoint]);

  // Detect whether the server-side Apify proxy is configured (no secret ever sent to browser)
  useEffect(() => {
    let active = true;
    fetch('/api/apify/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && data?.configured) {
          setApifyConfigured(true);
        }
      })
      .catch(() => {
        // Static hosting (e.g. GitHub Pages) has no /api server routes
      });
    return () => {
      active = false;
    };
  }, []);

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
      const isDirectMedia = /\.(mp4|webm|mov|m4v|mp3|m4a|wav)(\?.*)?$/i.test(trimmed);
      if (isDirectMedia && /^https?:\/\//i.test(trimmed)) {
        const fileName = trimmed.split('/').pop()?.split('?')[0] || 'Direct_Media';
        const isAudio = /\.(mp3|m4a|wav)(\?.*)?$/i.test(trimmed);
        const directVideo: AnalyzedVideo = {
          id: `direct_${Date.now()}`,
          url: trimmed,
          platform: targetPlatform || selectedPlatform,
          title: decodeURIComponent(fileName).replace(/\.[a-z0-9]+$/i, ''),
          channel: 'Direct Media URL',
          duration: 'Direct',
          thumbnail: '',
          authorizedNote: 'Direct downloadable media link',
          availableFormats: isAudio ? ['MP3'] : ['MP4', 'MP3'],
          availableQualities: ['1080p'],
          options: [
            {
              quality: '1080p',
              label: 'Original',
              fileSize: 'Source',
              fps: 'Original',
              codec: isAudio ? 'MP3' : 'H.264 / Original',
              format: isAudio ? 'MP3' : 'MP4',
            },
          ],
          mp3Size: 'Source',
        };
        setAnalyzed(directVideo);
        setSelectedFormat(isAudio ? 'MP3' : 'MP4');
        setSelectedQuality('1080p');
        setLastErrorMessage('');
        setIsFav(false);
        setViewState('result');
        return;
      }

      const detected = detectPlatformFromUrl(trimmed);
      if (trimmed.toLowerCase().includes('error') || trimmed.toLowerCase().includes('fail')) {
        setAnalyzed(null);
        setLastErrorMessage('Could not analyze this URL. Please try another authorized link.');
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
        setLastErrorMessage(`${platObj.name} downloads are currently disabled by the admin.`);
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
      setLastErrorMessage('');
      setIsFav(false);
      setViewState('result');
    }, 450);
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

  const triggerAnchorDownload = (href: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = fileName;
    const isSameOriginOrBlob =
      href.startsWith('/') || href.startsWith('./') || href.startsWith('blob:');
    if (!isSameOriginOrBlob) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleSaveToGallery = () => {
    if (!lastDownloadUrl) return;
    triggerAnchorDownload(lastDownloadUrl, lastDownloadName);
    notify('info', 'Download started', 'Check your browser Downloads or Gallery folder.');
  };

  const startDownload = async () => {
    if (!analyzed) return;
    setLastErrorMessage('');
    const safeTitle = analyzed.title.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40) || 'EasyGet_Media';
    const ext = selectedFormat === 'MP3' ? 'mp3' : 'mp4';
    const fileName = `EasyGet_${analyzed.platform}_${safeTitle}_${selectedFormat === 'MP3' ? '320kbps' : selectedQuality}.${ext}`;
    const isDirectMedia = /\.(mp4|webm|mov|m4v|mp3|m4a|wav)(\?.*)?$/i.test(analyzed.url);

    // 1. Direct .mp4/.webm/.mov/.mp3 URL — trigger real download directly!
    if (isDirectMedia) {
      setViewState('downloading');
      setProgress(45);
      let finalHref = analyzed.url;
      try {
        const res = await fetch(analyzed.url);
        if (res.ok) {
          const blob = await res.blob();
          finalHref = URL.createObjectURL(blob);
        }
      } catch {
        // Cross-origin direct download fallback uses the original URL directly
      }
      setProgress(100);
      setLastDownloadUrl(finalHref);
      setLastDownloadName(fileName);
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
      triggerAnchorDownload(finalHref, fileName);
      setViewState('success');
      notify('success', 'Real media download started', `Saving ${fileName} to Downloads / Gallery.`);
      return;
    }

    // 2. Social link (YouTube / Facebook / TikTok / Instagram) — try Apify server proxy first
    let useApify = apifyConfigured;
    if (!useApify) {
      try {
        const statusResp = await fetch('/api/apify/status');
        if (statusResp.ok) {
          const statusData = (await statusResp.json()) as { configured?: boolean };
          if (statusData.configured) {
            useApify = true;
            setApifyConfigured(true);
          }
        }
      } catch {
        // Static hosting has no /api routes
      }
    }

    if (useApify) {
      setViewState('downloading');
      setProgress(22);
      try {
        const resp = await fetch('/api/apify/download', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: analyzed.url,
            format: selectedFormat,
            quality: selectedQuality,
            op: selectedFormat === 'MP3' ? 'audio' : 'full',
          }),
        });
        setProgress(78);
        const data = (await resp.json()) as {
          ok?: boolean;
          downloadUrl?: string;
          fileName?: string;
          bytes?: number;
          error?: string;
          meta?: { title?: string };
        };
        if (!resp.ok || !data.ok || !data.downloadUrl) {
          throw new Error(data.error || `Apify download failed (HTTP ${resp.status}).`);
        }

        const outName = data.fileName || fileName;
        const sizeLabel =
          typeof data.bytes === 'number' && data.bytes > 0
            ? `${(data.bytes / (1024 * 1024)).toFixed(1)} MB`
            : activeFileSize;
        setProgress(100);
        setLastDownloadUrl(data.downloadUrl);
        setLastDownloadName(outName);
        const record = addDownloadRecord({
          title: data.meta?.title || analyzed.title,
          platform: analyzed.platform,
          originalUrl: analyzed.url,
          thumbnail: analyzed.thumbnail,
          duration: analyzed.duration,
          quality: selectedFormat === 'MP3' ? '320kbps' : selectedQuality,
          format: selectedFormat,
          fileSize: sizeLabel,
          favorite: isFav,
          saved: true,
        });
        setLastSavedId(record.id);
        triggerAnchorDownload(data.downloadUrl, outName);
        setViewState('success');
        notify('success', 'Video ready', `Saving ${outName} to Downloads / Gallery.`);
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Apify failed to process this video.';
        setLastErrorMessage(msg);
        setViewState('error');
        notify('error', 'Download failed', msg);
        return;
      }
    }

    // 3. Fallback: custom Extractor API (Cobalt / yt-dlp) configured for static hosting
    if (!extractorApiUrl) {
      setLastErrorMessage(
        'Real YouTube, Facebook, TikTok & Instagram video downloads require either APIFY_API_TOKEN in AI Studio Settings → Secrets (for the built-in Apify video-downloader server route) or a backend Extractor API URL in Admin → System & Roles. Direct .mp4 / .mp3 links work immediately.'
      );
      setViewState('error');
      notify('warning', 'Backend setup required', 'Add APIFY_API_TOKEN in Settings → Secrets or configure an Extractor API URL.');
      return;
    }

    setViewState('downloading');
    setProgress(28);
    try {
      const numericQuality = selectedQuality.replace(/[^0-9]/g, '') || '1080';
      const resp = await fetch(extractorApiUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: analyzed.url,
          videoQuality: selectedQuality === '4K' ? '2160' : selectedQuality === '8K' ? 'max' : numericQuality,
          audioFormat: 'mp3',
          audioBitrate: '320',
          downloadMode: selectedFormat === 'MP3' ? 'audio' : 'auto',
          filenameStyle: 'pretty',
        }),
      });
      setProgress(72);
      const data = (await resp.json()) as {
        status?: string;
        url?: string;
        downloadUrl?: string;
        filename?: string;
        error?: { code?: string } | string;
      };
      const resolvedUrl = data.url || data.downloadUrl;
      if (!resp.ok || !resolvedUrl) {
        const reason =
          typeof data.error === 'string'
            ? data.error
            : data.error?.code || `Extractor returned status ${resp.status}.`;
        throw new Error(reason);
      }

      const outName = data.filename || fileName;
      setProgress(100);
      setLastDownloadUrl(resolvedUrl);
      setLastDownloadName(outName);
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
      triggerAnchorDownload(resolvedUrl, outName);
      setViewState('success');
      notify('success', 'Download started', `Saving ${outName} to Downloads / Gallery.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Extractor API failed to return a media stream.';
      setLastErrorMessage(msg);
      setViewState('error');
      notify('error', 'Download failed', msg);
    }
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
            {lastDownloadUrl && (
              <button
                type="button"
                onClick={handleSaveToGallery}
                className="eg-btn-gradient px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Download / Save to Gallery</span>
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
            {!apifyConfigured && !extractorApiUrl ? 'Downloader Backend Not Connected' : 'Unable to Fetch Authorized Stream'}
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-lg leading-relaxed">
            {lastErrorMessage ||
              'This video may be private, region-restricted, unavailable, or temporarily disabled in admin platform settings.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {isAdminAuthorized && !apifyConfigured && !extractorApiUrl && (
              <button
                type="button"
                onClick={() => {
                  setAdminSection('system');
                  navigate('admin');
                }}
                className="eg-btn-gradient px-5 py-2.5 text-sm font-bold"
              >
                Configure Backend
              </button>
            )}
            <button
              type="button"
              onClick={() => runAnalyze(urlInput || platformInfo.sampleUrls[0], selectedPlatform)}
              className={isAdminAuthorized && !apifyConfigured && !extractorApiUrl ? 'eg-btn-ghost px-5 py-2.5 text-sm font-semibold' : 'eg-btn-gradient px-5 py-2.5 text-sm font-bold'}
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
