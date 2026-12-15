/*
  Photos and videos shown in the floating About us panel (Kitchen tab).

  Photos: drop image files in public/gallery/ and reference them as "/gallery/<file>",
  or paste any full image URL. Each entry can be a plain string or { src, alt, caption }.

  Videos: each entry can be a plain string or { src, title, poster }.
  - YouTube / Vimeo links are embedded automatically
    (e.g. "https://www.youtube.com/watch?v=VIDEO_ID", "https://youtu.be/VIDEO_ID", "https://vimeo.com/123456").
  - Video files (mp4/webm) in public/gallery/ play in a native player: "/gallery/kitchen-tour.mp4".

  If photos is empty, the panel shows a "coming soon" note; videos are hidden when empty.
*/

export const photos = [
  /* Starter photos from the site. Replace with your kitchen / team photos. */
  { src: "/img/hero.jpg", alt: "Fresh bowl with avocado, chickpeas, sweet potato, cherry tomatoes and red cabbage", caption: "Fresh bowls, packed every morning" },
  { src: "/img/slim.jpg", alt: "Salad bowl with tofu, corn and fresh greens", caption: "SlimCrate" },
  { src: "/img/power.jpg", alt: "Close-up of cherry tomatoes, lettuce and chickpeas", caption: "PowerCrate" },
  { src: "/img/bulk.jpg", alt: "Salad bowl with grilled meat and fresh herbs", caption: "BulkCrate" },
  { src: "/img/balance.jpg", alt: "Chickpeas, sweet potato cubes and red cabbage", caption: "BalanceCrate" },
  // { src: "/gallery/kitchen-1.jpg", alt: "Our kitchen team at work", caption: "Morning prep" },
];

export const videos = [
  // { src: "https://www.youtube.com/watch?v=VIDEO_ID", title: "A morning in our kitchen" },
  // { src: "/gallery/kitchen-tour.mp4", title: "Kitchen tour", poster: "/gallery/kitchen-tour.jpg" },
];
