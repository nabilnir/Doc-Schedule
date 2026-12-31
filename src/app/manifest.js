export default function manifest() {
  return {
    name: "DocSchedule",
    short_name: "DocSchedule",
    description: "Find trusted doctors, compare fees, and book a clinic visit in a few calm steps.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F9F8",
    theme_color: "#0F766E",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
