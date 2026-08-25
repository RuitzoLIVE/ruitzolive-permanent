import React, { type ReactNode, useEffect, useState } from "react";

type AvatarWithDecorationProps = {
  avatarUrl?: string | null;
  decorationUrl?: string | null;
  alt?: string;
  fallback?: ReactNode;
  className?: string;
};

export default function AvatarWithDecoration({ avatarUrl, decorationUrl, alt = "", fallback, className = "" }: AvatarWithDecorationProps) {
  const [decorationFailed, setDecorationFailed] = useState(false);

  useEffect(() => setDecorationFailed(false), [decorationUrl]);

  return <span className={`avatar-with-decoration ${className}`.trim()}>
    {avatarUrl ? <img className="avatar-with-decoration__base" src={avatarUrl} alt={alt} /> : <span className="avatar-with-decoration__fallback">{fallback}</span>}
    {avatarUrl && decorationUrl && !decorationFailed && <img className="avatar-with-decoration__decoration" src={decorationUrl} alt="" aria-hidden="true" onError={() => setDecorationFailed(true)} />}
  </span>;
}
