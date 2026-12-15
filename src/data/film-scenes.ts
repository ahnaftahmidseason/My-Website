export interface FilmSceneMeta {
  id: string;
  index: number;
  code: string;
  shortTitle: string;
  hudTitle: string;
  frequency: string;
  timeOfDay: string;
  mediaType: "video" | "image" | "panorama";
  videoSrc?: string;
  imageSrc: string;
  webpSrc: string;
  objectPosition: string;
  accentHex: string;
  isLightSky: boolean;
}

export const FILM_SCENES: FilmSceneMeta[] = [
  {
    id: "scene-1",
    index: 1,
    code: "01",
    shortTitle: "Entry",
    hudTitle: "SCENE 01 // THE PROJECTOR",
    frequency: "88.3 MHz",
    timeOfDay: "Morning",
    mediaType: "video",
    videoSrc: "/scenes/1.mp4",
    imageSrc: "/scenes/1.png",
    webpSrc: "/scenes/1.webp",
    objectPosition: "35% 55%",
    accentHex: "#F4B886",
    isLightSky: true,
  },
  {
    id: "scene-2",
    index: 2,
    code: "02",
    shortTitle: "The Horizon",
    hudTitle: "SCENE 02 // THE HORIZON",
    frequency: "91.4 MHz",
    timeOfDay: "Golden Afternoon",
    mediaType: "video",
    videoSrc: "/scenes/2.mp4",
    imageSrc: "/scenes/2.png",
    webpSrc: "/scenes/2.webp",
    objectPosition: "50% 65%",
    accentHex: "#FFF8EB",
    isLightSky: true,
  },
  {
    id: "scene-3",
    index: 3,
    code: "03",
    shortTitle: "Broadcast Hub",
    hudTitle: "SCENE 03 // BROADCAST HUB",
    frequency: "94.7 MHz",
    timeOfDay: "Dusk",
    mediaType: "image",
    imageSrc: "/scenes/3.png",
    webpSrc: "/scenes/3.webp",
    objectPosition: "30% 60%",
    accentHex: "#D99B26",
    isLightSky: false,
  },
  {
    id: "scene-4",
    index: 4,
    code: "04",
    shortTitle: "Lake Archive",
    hudTitle: "SCENE 04 // LAKE ARCHIVE",
    frequency: "98.6 MHz",
    timeOfDay: "Emerald Mist",
    mediaType: "panorama",
    imageSrc: "/scenes/4.png",
    webpSrc: "/scenes/4.webp",
    objectPosition: "50% 50%",
    accentHex: "#1E6B5C",
    isLightSky: false,
  },
  {
    id: "scene-5",
    index: 5,
    code: "05",
    shortTitle: "Sundrift 3D",
    hudTitle: "SCENE 05 // SUNDRIFT PORTAL",
    frequency: "102.4 MHz",
    timeOfDay: "Sunlit Coast",
    mediaType: "image",
    imageSrc: "/scenes/5.png",
    webpSrc: "/scenes/5.webp",
    objectPosition: "42% 72%",
    accentHex: "#F4B886",
    isLightSky: true,
  },
  {
    id: "scene-6",
    index: 6,
    code: "06",
    shortTitle: "Breakthrough",
    hudTitle: "SCENE 06 // BREAKTHROUGH",
    frequency: "105.9 MHz",
    timeOfDay: "Twilight Climax",
    mediaType: "video",
    videoSrc: "/scenes/6.mp4",
    imageSrc: "/scenes/6.png",
    webpSrc: "/scenes/6.webp",
    objectPosition: "62% 50%",
    accentHex: "#F4B886",
    isLightSky: false,
  },
  {
    id: "scene-7",
    index: 7,
    code: "07",
    shortTitle: "The Overlook",
    hudTitle: "SCENE 07 // THE OVERLOOK",
    frequency: "108.8 MHz",
    timeOfDay: "Late Afternoon",
    mediaType: "image",
    imageSrc: "/scenes/7.png",
    webpSrc: "/scenes/7.webp",
    objectPosition: "55% 70%",
    accentHex: "#D99B26",
    isLightSky: true,
  },
];

export interface FeaturedReelItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  duration: string;
  videoSrc: string;
  posterSrc: string;
  description: string;
}

export const FEATURED_REELS: FeaturedReelItem[] = [
  {
    id: "dxa-reel",
    index: "01",
    title: "D X A — Motion Graphics Reel",
    subtitle: "Liquid glass kinetics, 3D typography & optical transitions",
    category: "Motion Direction",
    duration: "00:14 LOOP",
    videoSrc: "/media/dxa-hero.mp4",
    posterSrc: "/media/season-hero-poster.jpg",
    description:
      "Monumental sculptural motion study combining obsidian optics, kinetic rhythm, and high-contrast visual pacing.",
  },
  {
    id: "season-showreel",
    index: "02",
    title: "SEASON® Channel Showreel",
    subtitle: "AI cinema, generative storytelling & visual direction",
    category: "AI & Generative Cinema",
    duration: "SHOWREEL",
    videoSrc: "/media/season-showreel.mp4",
    posterSrc: "/media/season-showreel-poster.jpg",
    description:
      "Selected montage spanning AI Spoiler experiments, Dark Reels narrative cinema, and generative visual worlds built from zero.",
  },
];
