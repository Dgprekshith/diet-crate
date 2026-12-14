/* Renders YouTube / Vimeo links as embeds and anything else as a native <video> player. */
function embedUrl(src) {
  try {
    const u = new URL(src, window.location.origin);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return "https://www.youtube-nocookie.com/embed/" + u.pathname.slice(1);
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const id = u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop();
      return "https://www.youtube-nocookie.com/embed/" + id;
    }
    if (host === "vimeo.com") return "https://player.vimeo.com/video/" + u.pathname.split("/").filter(Boolean).pop();
    if (host === "player.vimeo.com") return src;
  } catch { /* not a URL */ }
  return null;
}

export default function VideoEmbed({ src, title, poster }) {
  const embed = embedUrl(src);
  return (
    <div className="video-frame">
      {embed ? (
        <iframe
          src={embed}
          title={title || "Video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video src={src} poster={poster} controls preload="metadata" playsInline>
          <a href={src}>Download video</a>
        </video>
      )}
    </div>
  );
}
