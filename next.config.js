// Self-hosted `next start` (this app on Coolify/Nixpacks) runs the Image
// Optimization API inside the Node server. Next.js 13.4 did that work in a
// separate pages render worker and, without `sharp`, fell back to Squoosh.
// Squoosh grows the worker's heap until the worker exits; the router keeps
// the worker's original port, so every later `/_next/image` request returns
// 500 while App Router pages keep working. Vercel installs `sharp` for you,
// which is why this only showed up after the move off Vercel.
//
// `sharp` is a dependency. If its native binary cannot load in the runtime
// image, skip the optimizer and let `next/image` use the original URL.
function canUseSharp() {
  try {
    require("sharp");
    return true;
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    console.warn(
      `[images] sharp did not load (${message}). Serving images unoptimized.`
    );
    return false;
  }
}

/** @type {import('next').NextConfig} */
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.ctfassets.net",
        pathname: "/**",
      },
    ],
    unoptimized: !canUseSharp(),
  },
};
