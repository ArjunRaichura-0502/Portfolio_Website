export const UPLOADED_BG_VIDEO_SRC =
  '/assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4';

export function VideoBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#04060B]"
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="w-full h-full object-cover scale-[1.03]"
      >
        <source src={UPLOADED_BG_VIDEO_SRC} type="video/mp4" />
      </video>
    </div>
  );
}
