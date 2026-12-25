import heroMarketplace from '../assets/images/hero_marketplace_showcase_1798214657820.jpg';
import fashionJamdani from '../assets/images/product_fashion_jamdani_1798214659372.jpg';
import electronicsHeadphones from '../assets/images/product_electronics_headphones_1798214658511.jpg';
import homeCeramics from '../assets/images/product_home_ceramics_1798214659239.jpg';
import beautySerum from '../assets/images/product_beauty_serum_1798214657752.jpg';
import electronicsWatch from '../assets/images/product_electronics_watch_1798214662533.jpg';

export const IMAGES = {
  heroMarketplace,
  fashionJamdani,
  electronicsHeadphones,
  homeCeramics,
  beautySerum,
  electronicsWatch,
} as const;

export const STUDIO_IMAGE_LIBRARY = [
  { id: 'hero', label: 'Marketplace Still Life', url: heroMarketplace },
  { id: 'jamdani', label: 'Jamdani Indigo Textile', url: fashionJamdani },
  { id: 'headphones', label: 'Wireless ANC Headphones', url: electronicsHeadphones },
  { id: 'ceramics', label: 'Stoneware Vase & Jute Tray', url: homeCeramics },
  { id: 'serum', label: 'Botanical Amber Serum', url: beautySerum },
  { id: 'watch', label: 'Titanium Navy Smartwatch', url: electronicsWatch },
] as const;
