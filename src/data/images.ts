import heroMarketplace from '../assets/images/hero_marketplace_showcase_1798214657820.jpg';
import fashionJamdani from '../assets/images/product_fashion_jamdani_1798214659372.jpg';
import jamdaniDupatta from '../assets/images/product_jamdani_dupatta_1798353080930.jpg';
import fashionLinenShirt from '../assets/images/product_fashion_linen_shirt_1798351924859.jpg';
import electronicsHeadphones from '../assets/images/product_electronics_headphones_1798214658511.jpg';
import electronicsWatch from '../assets/images/product_electronics_watch_1798214662533.jpg';
import audioTravelCase from '../assets/images/product_audio_travel_case_1798353082512.jpg';
import electronicsEarbuds from '../assets/images/product_electronics_earbuds_1798351924537.jpg';
import homeCeramics from '../assets/images/product_home_ceramics_1798214659239.jpg';
import linenCushion from '../assets/images/product_linen_cushion_1798353082340.jpg';
import juteTray from '../assets/images/product_jute_tray_1798353083844.jpg';
import homeLamp from '../assets/images/product_home_lamp_1798351925163.jpg';
import beautySerum from '../assets/images/product_beauty_serum_1798214657752.jpg';
import ceramideMoisturizer from '../assets/images/product_ceramide_moisturizer_1798353082314.jpg';
import hydrationGiftBox from '../assets/images/product_hydration_gift_box_1798353083878.jpg';
import beautyFragrance from '../assets/images/product_beauty_fragrance_1798351925150.jpg';
import booksHardcover from '../assets/images/product_books_hardcover_1798351923639.jpg';
import accessoriesBag from '../assets/images/product_accessories_bag_1798351925390.jpg';

export const IMAGES = {
  heroMarketplace,
  fashionJamdani,
  jamdaniDupatta,
  fashionLinenShirt,
  electronicsHeadphones,
  electronicsWatch,
  audioTravelCase,
  electronicsEarbuds,
  homeCeramics,
  linenCushion,
  juteTray,
  homeLamp,
  beautySerum,
  ceramideMoisturizer,
  hydrationGiftBox,
  beautyFragrance,
  booksHardcover,
  accessoriesBag,
} as const;

export const STUDIO_IMAGE_LIBRARY = [
  { id: 'hero', label: 'Khadi Heritage Wrap', url: heroMarketplace },
  { id: 'jamdani', label: 'Jamdani Indigo Kurta', url: fashionJamdani },
  { id: 'jamdani_dupatta', label: 'Indigo Jamdani Dupatta', url: jamdaniDupatta },
  { id: 'linen_shirt', label: 'Handwoven Linen Panjabi', url: fashionLinenShirt },
  { id: 'headphones', label: 'Wireless ANC Headphones', url: electronicsHeadphones },
  { id: 'watch', label: 'Titanium Navy Smartwatch', url: electronicsWatch },
  { id: 'audio_case', label: 'Hardshell Travel Audio Case', url: audioTravelCase },
  { id: 'earbuds', label: 'Midnight Wireless Earbuds', url: electronicsEarbuds },
  { id: 'ceramics', label: 'Stoneware Vase & Jute Set', url: homeCeramics },
  { id: 'linen_cushion', label: 'Navy Linen Cushion Cover', url: linenCushion },
  { id: 'jute_tray', label: 'Braided Golden Jute Tray', url: juteTray },
  { id: 'lamp', label: 'Ceramic Table Lamp & Mug', url: homeLamp },
  { id: 'serum', label: 'Botanical Amber Serum', url: beautySerum },
  { id: 'moisturizer', label: 'Ceramide Cloud Moisturizer', url: ceramideMoisturizer },
  { id: 'hydration_box', label: 'Hydration Duo Gift Box', url: hydrationGiftBox },
  { id: 'fragrance', label: 'Eau de Parfum & Soap', url: beautyFragrance },
  { id: 'books', label: 'Hardcover Books & Pen', url: booksHardcover },
  { id: 'bag', label: 'Navy Leather Tote & Wallet', url: accessoriesBag },
] as const;
