"use client";

type VideoPlayerProps = {
  src: string;
  poster?: string;
  title: string;
};

export function VideoPlayer({ src, poster, title }: VideoPlayerProps) {
  return (
    <div className="overflow-hidden rounded-[2px] bg-card">
      <video
        className="aspect-video w-full"
        controls
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={`Video: ${title}`}
      >
        <source src={src} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
