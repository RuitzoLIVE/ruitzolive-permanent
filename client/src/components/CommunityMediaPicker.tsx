import React, { useId, useRef, useState } from "react";
import { Film, ImagePlus, Loader2, X } from "lucide-react";
import { COMMUNITY_MEDIA_ACCEPT, type CommunityMedia, uploadCommunityMedia, validateCommunityMediaFile } from "@/lib/communityMedia";

export default function CommunityMediaPicker({ media, onChange }: { media: CommunityMedia | null; onChange: (media: CommunityMedia | null) => void }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const chooseFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    try {
      validateCommunityMediaFile(file);
      setUploading(true);
      onChange(await uploadCommunityMedia(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo adjuntar el archivo.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return <div className="community-media-picker">
    <input ref={inputRef} id={inputId} className="sr-only" type="file" accept={COMMUNITY_MEDIA_ACCEPT} onChange={event => { void chooseFile(event.target.files?.[0]); }} />
    {!media && <label className="community-media-picker__button" htmlFor={inputId}><ImagePlus size={15} /> Adjuntar multimedia</label>}
    {uploading && <span className="community-media-picker__status" role="status"><Loader2 size={15} className="spin" /> Subiendo al CDN…</span>}
    {media && <div className="community-media-picker__preview">
      {media.type === "video" ? <video src={media.url} controls preload="metadata" aria-label={media.name} /> : <img src={media.url} alt={media.name} />}
      <div><span><Film size={13} /> {media.type === "video" ? "Video" : media.type === "gif" ? "GIF propio" : "Imagen"}</span><small>{media.name}</small></div>
      <button type="button" aria-label="Quitar multimedia" onClick={() => { onChange(null); setError(""); }}><X size={15} /> Quitar</button>
      <label className="community-media-picker__replace" htmlFor={inputId}>Reemplazar</label>
    </div>}
    {error && <p className="community-media-picker__error" role="alert">{error}</p>}
  </div>;
}
