/**
 * VideoPlayerCapture.tsx
 *
 * Player/captura preparado para MediaPipe.
 * - Aceita arquivo local via <input type="file">
 * - Expõe ref do <video> para o serviço MediaPipe
 * - Overlay canvas para desenhar landmarks de pose
 * - Controles de playback responsivos
 */

import { useRef, useState, useCallback, forwardRef, useImperativeHandle } from "react";
import { Play, Pause, RotateCcw, Upload, Camera, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VideoPlayerHandle {
  videoElement: HTMLVideoElement | null;
  canvasElement: HTMLCanvasElement | null;
}

interface Props {
  onFileLoaded?: (file: File, url: string) => void;
  showPoseOverlay?: boolean;
  className?: string;
  placeholder?: React.ReactNode;
}

const VideoPlayerCapture = forwardRef<VideoPlayerHandle, Props>(
  ({ onFileLoaded, showPoseOverlay = false, className, placeholder }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [hasVideo, setHasVideo] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [fileName, setFileName] = useState("");

    useImperativeHandle(ref, () => ({
      videoElement: videoRef.current,
      canvasElement: canvasRef.current,
    }));

    const handleFileChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !videoRef.current) return;
        const url = URL.createObjectURL(file);
        videoRef.current.src = url;
        setFileName(file.name);
        setHasVideo(true);
        setIsPlaying(false);
        setProgress(0);
        onFileLoaded?.(file, url);
      },
      [onFileLoaded]
    );

    const togglePlay = () => {
      if (!videoRef.current) return;
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    };

    const handleReset = () => {
      if (!videoRef.current) return;
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
      setProgress(0);
    };

    const handleTimeUpdate = () => {
      if (!videoRef.current) return;
      const pct = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(pct);
    };

    const handleLoadedMetadata = () => {
      if (!videoRef.current) return;
      setDuration(videoRef.current.duration);
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!videoRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = x / rect.width;
      videoRef.current.currentTime = pct * videoRef.current.duration;
    };

    const formatTime = (s: number) => {
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${m}:${sec.toString().padStart(2, "0")}`;
    };

    return (
      <div className={cn("relative rounded-2xl overflow-hidden bg-[#0A0A0A] border border-[#2A2A2A]", className)}>
        {/* Video + Canvas overlay */}
        <div className="relative aspect-video">
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            playsInline
            muted={false}
            crossOrigin="anonymous"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
          />

          {/* MediaPipe canvas overlay */}
          {showPoseOverlay && (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ mixBlendMode: "screen" }}
            />
          )}

          {/* Empty state */}
          {!hasVideo && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              {placeholder ?? (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-[#F5B700]/30 flex items-center justify-center">
                    <Camera size={28} className="text-[#F5B700]" />
                  </div>
                  <p className="text-gray-400 text-sm font-medium">Nenhum vídeo carregado</p>
                  <p className="text-gray-600 text-xs">Selecione um arquivo para análise</p>
                </>
              )}
            </div>
          )}

          {/* Fullscreen hint */}
          {hasVideo && (
            <button
              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white hover:bg-black/70 transition-all"
              onClick={() => videoRef.current?.requestFullscreen?.()}
            >
              <Maximize2 size={14} />
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="p-3 space-y-2">
          {/* Progress bar */}
          {hasVideo && (
            <>
              <div
                className="w-full h-1.5 rounded-full bg-[#2A2A2A] cursor-pointer group"
                onClick={handleSeek}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                    background: "linear-gradient(90deg, #F5B700, #FF8C00)",
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 font-mono">
                <span>{formatTime((progress / 100) * duration)}</span>
                <span className="truncate max-w-[140px] text-center text-gray-600">{fileName}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </>
          )}

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: "rgba(245,183,0,0.1)",
                border: "1px solid rgba(245,183,0,0.3)",
                color: "#F5B700",
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              {hasVideo ? "Trocar Vídeo" : "Selecionar Vídeo"}
            </button>

            {hasVideo && (
              <>
                <button
                  className="px-4 rounded-xl transition-all btn-gold text-sm"
                  onClick={togglePlay}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button
                  className="px-3 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400 hover:text-white transition-all"
                  onClick={handleReset}
                >
                  <RotateCcw size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    );
  }
);

VideoPlayerCapture.displayName = "VideoPlayerCapture";
export default VideoPlayerCapture;
