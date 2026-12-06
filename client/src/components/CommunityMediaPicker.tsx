import React, { useId, useRef, useState } from "react";
import { Film, ImagePlus, Loader2, X } from "lucide-react";
import { COMMUNITY_MEDIA_ACCEPT, compressCommunityImage, type CommunityMedia, uploadCommunityMedia, validateCommunityMediaFile } from "@/lib/communityMedia";

export default function CommunityMediaPicker({ media, onChange }: { media: CommunityMedia | null; onChange: (media: CommunityMedia | null) => void }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const chooseFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    try {
      validateCommunityMediaFile(file);
      const shouldCompress = file.type === "image/png" || file.type === "image/jpeg" || file.type === "image/webp";
      setCompressing(shouldCompress);
      const optimizedFile = await compressCommunityImage(file);
      setCompressing(false);
      setUploading(true);
      setProgress(0);
      onChange(await uploadCommunityMedia(optimizedFile, setProgress));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo adjuntar el archivo.");
    } finally {
      setCompressing(false);
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return <div className="community-media-picker">
    <input ref={inputRef} id={inputId} className="sr-only" type="file" accept={COMMUNITY_MEDIA_ACCEPT} onChange={event => { void chooseFile(event.target.files?.[0]); }} />
    <p className="community-media-picker__help">Máximo: 8 MB para imágenes y GIFs; 25 MB para videos. Formatos: PNG, JPG/JPEG, WebP, GIF, MP4 y WebM. Las imágenes estáticas se optimizan automáticamente antes de subirlas.</p>
    {!media && <label className="community-media-picker__button" htmlFor={inputId}><ImagePlus size={15} /> Adjuntar multimedia</label>}
    {compressing && <div className="community-media-picker__progress" role="status" aria-live="polite"><span className="community-media-picker__status"><Loader2 size={15} className="spin" /> Optimizando imagen…</span></div>}
    {uploading && <div className="community-media-picker__progress" role="status" aria-live="polite"><span className="community-media-picker__status"><Loader2 size={15} className="spin" /> Subiendo al CDN… <strong>{progress}%</strong></span><progress max={100} value={progress} aria-label={`Progreso de subida: ${progress}%`} /></div>}
    {media && <div className="community-media-picker__preview">
      {media.type === "video" ? <video src={media.url} controls preload="metadata" aria-label={media.name} /> : <img src={media.url} alt={media.name} />}
      <div><span><Film size={13} /> {media.type === "video" ? "Video" : media.type === "gif" ? "GIF propio" : "Imagen"}</span><small>{media.name}</small></div>
      <button type="button" aria-label="Quitar multimedia" onClick={() => { onChange(null); setError(""); }}><X size={15} /> Quitar</button>
      <label className="community-media-picker__replace" htmlFor={inputId}>Reemplazar</label>
    </div>}
    {error && <p className="community-media-picker__error" role="alert">{error}</p>}
  </div>;
}
