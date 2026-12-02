import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Film,
  Globe,
  Heart,
  MapPin,
  Menu,
  Minus,
  Plus,
  Send,
  Ship,
  Star,
  User,
  Users,
  UtensilsCrossed,
  Wifi,
  Wine,
  X,
  LogOut,
  ShieldCheck,
  Bookmark,
} from "lucide-react";
import { useAuth } from "./hooks/useAuth";
import { useStays } from "./hooks/useStays";
import { useFavorites } from "./hooks/useFavorites";
import { useBookings } from "./hooks/useBookings";
import { reviewApi } from "./api/reviewApi";
import { inquiryApi } from "./api/inquiryApi";
import { hostApi } from "./api/hostApi";
import { AuthModal } from "./components/AuthModal";
import { MyBookingsModal } from "./components/MyBookingsModal";
import { AdminDashboardModal } from "./components/AdminDashboardModal";

interface SlideData {
  id: number;
  photo: string;
  photoPosition: string;
  words: string[];
  twoLine?: boolean;
  titleStyle: "wide" | "compact";
  captionHeading: string;
  captionDescription: string;
}

interface RailItem {
  id: string;
  label: string;
  image: string;
  slideIndex: number;
}

interface Stay {
  id: string;
  name: string;
  area: string;
  district: string;
  price: number;
  photo700: string;
  photo1400: string;
  category: string;
  description: string;
}

const SLIDES: SlideData[] = [
  {
    id: 1,
    photo:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=2400&q=85",
    photoPosition: "center 62%",
    words: ["WELCOME", "TO", "BANGKOK"],
    titleStyle: "wide",
    captionHeading: "Discover Bangkok",
    captionDescription:
      "Discover Bangkok's best places to stay and visit. Find suitable ones for you and your family",
  },
  {
    id: 2,
    photo:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=2400&q=85",
    photoPosition: "center 55%",
    words: ["FIND", "PLACE", "TO", "STAY"],
    titleStyle: "wide",
    captionHeading: "Places to stay",
    captionDescription:
      "Riverside teak houses, sky-high suites and quiet garden villas picked for you",
  },
  {
    id: 3,
    photo:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_73725010-6ca6-46d8-a732-fc33275a02e0.png&w=2400&q=85",
    photoPosition: "center 40%",
    words: ["EXPLORE", "BANGKOK"],
    twoLine: true,
    titleStyle: "compact",
    captionHeading: "Places to go",
    captionDescription:
      "Explore through the eyes of Bangkok's best Thai adventures",
  },
];

const CLOUD_IMAGE =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_6590354a-216c-40a2-9f84-93abe97dc7b1.png&w=2400&q=85";

const RAIL_ITEMS: RailItem[] = [
  {
    id: "tuktuk",
    label: "Explore Bangkok",
    image:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2697af01-b81b-4c9e-bb4f-7200cb1aa1e8.png&w=400&q=85",
    slideIndex: 2,
  },
  {
    id: "floating-market",
    label: "Places to stay",
    image:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_e2768ec3-714b-47bc-b03e-4fc6794d5dd9.png&w=400&q=85",
    slideIndex: 1,
  },
  {
    id: "wat-arun",
    label: "Discover Bangkok",
    image:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_c5667173-fd6e-4dcb-9547-6c4518e19388.png&w=400&q=85",
    slideIndex: 0,
  },
];

const STAYS: Stay[] = [
  {
    id: "riverside-teak-villa",
    name: "Riverside Teak Villa",
    area: "Khlong San, Bangkok",
    district: "Khlong San",
    price: 1300,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=1400&q=85",
    category: "Villas",
    description:
      "Tucked along the quiet Thonburi bend across from the Grand Palace and Wat Arun, this restored heritage sanctuary welcomes river breezes onto a lantern-lit teak terrace. Catch morning river ferries to Chinatown street food, return by private longtail at sunset, and unwind beside hand-carved timber screens.",
  },
  {
    id: "baan-suan-teak-house",
    name: "Baan Suan Teak House",
    area: "Thonburi, Bangkok",
    district: "Thonburi",
    price: 1200,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=1400&q=85",
    category: "Villas",
    description:
      "Surrounded by tropical palms in historic Thonburi, just minutes from the Grand Palace and Wat Arun spires, Baan Suan pairs shaded garden courtyards with a breezy lantern-lit teak terrace. Step onto river ferries to Chinatown street food before retreating to tranquil riverside stillness.",
  },
  {
    id: "sathorn-sky-condo",
    name: "Sathorn Sky Condo",
    area: "Sathorn, Bangkok",
    district: "Sathorn",
    price: 170,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=1400&q=85",
    category: "Villas",
    description:
      "High above Sathorn's tree-lined avenues with views sweeping toward Thonburi, the Grand Palace, and Wat Arun, this sunlit penthouse blends modern Thai craft with a warm lantern-lit teak terrace. Ride nearby river ferries to Chinatown street food and savor Bangkok's twilight skyline.",
  },
  {
    id: "velvet-night-suite",
    name: "Velvet Night Suite",
    area: "Silom, Bangkok",
    district: "Silom",
    price: 120,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=1400&q=85",
    category: "Villas",
    description:
      "An intimate Silom retreat inspired by old-world Bangkok lounges, within easy reach of Thonburi canals, the Grand Palace, and Wat Arun. Board evening river ferries to Chinatown street food and return to silk upholstery, warm brass lamps, and a lantern-lit teak terrace.",
  },
  {
    id: "lantern-deck-house",
    name: "Lantern Deck House",
    area: "Bang Rak, Bangkok",
    district: "Bang Rak",
    price: 70,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=1400&q=85",
    category: "Villas",
    description:
      "Steps from Bang Rak's historic riverfront pier, facing Thonburi, the Grand Palace, and golden Wat Arun across the Chao Phraya. Hop onto river ferries to Chinatown street food by dusk and relax beneath a lantern-lit teak terrace listening to passing boats.",
  },
  {
    id: "skyline-pool-cabana",
    name: "Skyline Pool Cabana",
    area: "Sukhumvit, Bangkok",
    district: "Sukhumvit",
    price: 105,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1400&q=85",
    category: "Villas",
    description:
      "An elevated garden cabana in vibrant Sukhumvit offering effortless connections to Thonburi, the Grand Palace, and Wat Arun. Pair days exploring river ferries to Chinatown street food with late-evening swims beside a private lantern-lit teak terrace.",
  },
  {
    id: "grand-river-residence",
    name: "Grand River Residence",
    area: "Charoen Krung, Bangkok",
    district: "Charoen Krung",
    price: 1300,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=1400&q=85",
    category: "Villas",
    description:
      "Occupying a landmark riverfront estate on Charoen Krung, looking across to Thonburi, the Grand Palace, and Wat Arun. Private river ferries to Chinatown street food depart from your doorstep, while evenings unfold across a sweeping lantern-lit teak terrace.",
  },
  {
    id: "palm-court-resort",
    name: "Palm Court Resort",
    area: "Bang Na, Bangkok",
    district: "Bang Na",
    price: 1200,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1400&q=85",
    category: "Villas",
    description:
      "Fringed by swaying palms and tranquil lotus ponds, Palm Court makes an idyllic base for venturing to Thonburi, the Grand Palace, and Wat Arun. Take river ferries to Chinatown street food by afternoon and dine beneath a lantern-lit teak terrace at night.",
  },
];

const INTERIOR_THUMBNAILS = [
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005420_531ca3bc-da2a-48a8-9506-30b46f6725a5.png&w=500&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=500&q=85",
  "/src/assets/images/interior_teak_terrace_1795001522798.jpg",
];

const HOST_AVATAR = "/src/assets/images/host_ploy_sirikul_1795001523400.jpg";

const REVIEWER_AVATARS = [
  "/src/assets/images/reviewer_avatar_one_1795001523515.jpg",
  "/src/assets/images/reviewer_avatar_two_1795001524358.jpg",
  "/src/assets/images/reviewer_avatar_three_1795001525157.jpg",
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function formatShortDate(date: Date): string {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

function formatFullDate(date: Date): string {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function formatPrice(price: number, currency: "USD" | "THB"): string {
  if (currency === "THB") {
    return `฿${(price * 34).toLocaleString("en-US")}`;
  }
  return `$${price.toLocaleString("en-US")}`;
}

interface StayCardProps {
  stay: Stay;
  colIndex: number;
  isLiked: boolean;
  currency: "USD" | "THB";
  revealed: boolean;
  onToggleLike: (id: string, e: React.MouseEvent) => void;
  onSelect: (stay: Stay, rect: DOMRect) => void;
}

const StayCard: React.FC<StayCardProps> = ({
  stay,
  colIndex,
  isLiked,
  currency,
  revealed,
  onToggleLike,
  onSelect,
}) => {
  const photoWrapRef = useRef<HTMLDivElement | null>(null);
  const [popKey, setPopKey] = useState(0);

  const handleCardClick = () => {
    if (!photoWrapRef.current) return;
    onSelect(stay, photoWrapRef.current.getBoundingClientRect());
  };

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPopKey((k) => k + 1);
    onToggleLike(stay.id, e);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      data-clickable="true"
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      style={{
        transitionDelay: revealed ? `${(colIndex % 4) * 90}ms` : "0ms",
        opacity: revealed ? 1 : 0,
        transform: revealed ? "translate3d(0, 0, 0)" : "translate3d(0, 40px, 0)",
        transitionProperty: "opacity, transform, box-shadow",
        transitionDuration: "0.75s, 0.75s, 0.4s",
        transitionTimingFunction:
          "var(--out), var(--out), cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className="group relative aspect-[203/268] rounded-[12px] overflow-hidden shadow-[0_12px_30px_rgba(110,60,50,0.16)] hover:-translate-y-[6px] hover:shadow-[0_22px_44px_rgba(90,44,36,0.24)] select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1a1c]"
    >
      <div
        ref={photoWrapRef}
        className="absolute inset-0 bg-gradient-to-br from-[#e7baa3] to-[#b88985] overflow-hidden"
      >
        <img
          src={stay.photo700}
          alt={stay.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(25,18,22,0.06) 0%, rgba(25,18,22,0) 38%, rgba(22,14,18,0.42) 70%, rgba(18,12,15,0.82) 100%)",
          }}
        />
      </div>

      {/* Top-left price pill */}
      <div
        className="absolute top-3 left-3 px-2.5 py-1 rounded-[6px] text-[11.5px] leading-none text-[#1d1a1c] tabular-nums"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.82)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
      >
        <span className="font-semibold">{formatPrice(stay.price, currency)}</span>
        <span className="font-normal opacity-60">/night</span>
      </div>

      {/* Top-right 30px white heart button */}
      <button
        type="button"
        aria-label={
          isLiked ? `Remove ${stay.name} from favorites` : `Save ${stay.name}`
        }
        onClick={handleHeartClick}
        className="absolute top-3 right-3 w-[30px] h-[30px] rounded-full bg-white flex items-center justify-center shadow-[0_4px_12px_rgba(30,15,15,0.18)] transition-transform duration-200 hover:scale-105"
      >
        <Heart
          key={popKey}
          className={`w-[15px] h-[15px] transition-colors duration-200 ${popKey > 0 ? "heart-pop" : ""
            } ${isLiked
              ? "fill-[#ff4d5e] text-[#ff4d5e]"
              : "fill-transparent text-[#1d1a1c]"
            }`}
          strokeWidth={1.9}
        />
      </button>

      {/* Bottom-left text */}
      <div className="absolute left-3.5 right-3.5 bottom-3.5 text-white pointer-events-none">
        <h3 className="text-[15.5px] font-semibold leading-snug tracking-[-0.01em] truncate">
          {stay.name}
        </h3>
        <div className="mt-1 flex items-center gap-1 text-[11.5px] text-white/85 truncate">
          <MapPin className="w-[11.5px] h-[11.5px] shrink-0 opacity-90" strokeWidth={2} />
          <span className="truncate">{stay.area}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1">
          <div className="flex items-center gap-[2px]">
            {[0, 1, 2, 3, 4].map((idx) => (
              <Star
                key={idx}
                className="w-[11px] h-[11px] fill-[#f7c325] text-[#f7c325]"
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-white/95 ml-0.5 tabular-nums">
            4,8
          </span>
        </div>
      </div>
    </article>
  );
};

export default function App() {
  // Recording mode (?rec)
  const [isRecMode] = useState(() =>
    typeof window !== "undefined"
      ? window.location.search.includes("rec")
      : false
  );

  // Viewport geometry for exact rail/ring placement
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1440,
    h: typeof window !== "undefined" ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Preload hero slide photos + cloud texture
  useEffect(() => {
    [...SLIDES.map((s) => s.photo), CLOUD_IMAGE].forEach((src) => {
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.src = src;
    });
  }, []);

  // Intro state
  const [introTitleReady, setIntroTitleReady] = useState(false);
  const [introThumbsReady, setIntroThumbsReady] = useState(false);
  const [introRingsReady, setIntroRingsReady] = useState(false);
  const [introSearchReady, setIntroSearchReady] = useState(false);
  const [railCaptionVisible, setRailCaptionVisible] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setIntroTitleReady(true), 250);
    const t2 = window.setTimeout(() => setIntroSearchReady(true), 250);
    const t3 = window.setTimeout(() => setIntroThumbsReady(true), 350);
    const t4 = window.setTimeout(() => setIntroRingsReady(true), 420);
    const t5 = window.setTimeout(() => setRailCaptionVisible(true), 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, []);

  // Custom cursor (zero-lag DOM transform + state for size/ring)
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorHover, setCursorHover] = useState(false);
  const [cursorPressed, setCursorPressed] = useState(false);
  const pointerPosRef = useRef({ x: 0, y: 0, normX: 0, normY: 0 });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerPosRef.current = {
        x: e.clientX,
        y: e.clientY,
        normX: (e.clientX / window.innerWidth - 0.5) * 2,
        normY: (e.clientY / window.innerHeight - 0.5) * 2,
      };
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      if (!cursorVisible) setCursorVisible(true);

      const target = e.target as HTMLElement | null;
      const clickable = Boolean(
        target?.closest(
          'a, button, [role="button"], [data-clickable="true"], input, select, textarea'
        )
      );
      setCursorHover(clickable);
    };

    const onPointerDown = () => setCursorPressed(true);
    const onPointerUp = () => setCursorPressed(false);
    const onMouseLeave = () => setCursorVisible(false);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [cursorVisible]);

  // Slide state & misty right-to-left wipe
  const [activeSlide, setActiveSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const prevSlideRef = useRef<number | null>(null);
  const wipeStartRef = useRef<number | null>(null);
  const liveStartRef = useRef<number>(performance.now());
  const captionTimerRef = useRef<number | null>(null);

  const slideElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const photoElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const mistBandRef = useRef<HTMLDivElement | null>(null);
  const slideStackRef = useRef<HTMLDivElement | null>(null);
  const cloudBankRef = useRef<HTMLDivElement | null>(null);
  const topCloudRef = useRef<HTMLDivElement | null>(null);
  const railWrapRef = useRef<HTMLDivElement | null>(null);

  // Nav solid state on scroll > 30% vh
  const [navSolid, setNavSolid] = useState(false);

  const goToSlide = useCallback((nextIdx: number) => {
    if (nextIdx === activeSlideRef.current) return;
    prevSlideRef.current = activeSlideRef.current;
    activeSlideRef.current = nextIdx;
    wipeStartRef.current = performance.now();
    liveStartRef.current = performance.now();
    setActiveSlide(nextIdx);

    setRailCaptionVisible(false);
    if (captionTimerRef.current) {
      window.clearTimeout(captionTimerRef.current);
    }
    captionTimerRef.current = window.setTimeout(() => {
      setRailCaptionVisible(true);
    }, 650);
  }, []);

  // Auto-advance slides every 5.2s
  useEffect(() => {
    const interval = window.setInterval(() => {
      const next = (activeSlideRef.current + 1) % SLIDES.length;
      goToSlide(next);
    }, 5200);
    return () => window.clearInterval(interval);
  }, [goToSlide, activeSlide]);

  // Unified 60fps animation loop for wipe, Ken Burns, pointer parallax, and scroll choreography
  useEffect(() => {
    let rafId = 0;
    let smoothPx = 0;
    let smoothPy = 0;

    const tick = (now: number) => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 900;

      // Update nav solid state
      const shouldSolid = scrollY > vh * 0.3;
      setNavSolid((prev) => (prev !== shouldSolid ? shouldSolid : prev));

      // Scroll choreography
      if (slideStackRef.current) {
        slideStackRef.current.style.transform = `translate3d(0, ${scrollY * 0.42
          }px, 0)`;
      }
      if (cloudBankRef.current) {
        const cloudScale = 1 + (0.35 * scrollY) / vh;
        cloudBankRef.current.style.transform = `translate3d(0, ${-0.38 * scrollY
          }px, 0) scale(${cloudScale})`;
      }
      if (topCloudRef.current) {
        const topOpacity = Math.min(1, Math.max(0, scrollY / (0.45 * vh)));
        topCloudRef.current.style.opacity = String(topOpacity);
        topCloudRef.current.style.transform = `scaleY(-1) translate3d(0, ${0.24 * scrollY
          }px, 0)`;
      }
      if (railWrapRef.current) {
        const railOpacity = Math.max(0, Math.min(1, 1 - scrollY / (0.5 * vh)));
        railWrapRef.current.style.opacity = String(railOpacity);
        railWrapRef.current.style.transform = `translate3d(0, ${scrollY * 0.2
          }px, 0)`;
      }

      // Smooth pointer parallax (±0.6% X, ±0.5% Y)
      const targetPx = -pointerPosRef.current.normX * 0.6;
      const targetPy = -pointerPosRef.current.normY * 0.5;
      smoothPx += (targetPx - smoothPx) * 0.06;
      smoothPy += (targetPy - smoothPy) * 0.06;

      const cur = activeSlideRef.current;
      const prev = prevSlideRef.current;
      const wipeStart = wipeStartRef.current;
      const wipeDur = 1250;

      let wipeP = 1;
      let wiping = false;
      if (wipeStart !== null && prev !== null) {
        const raw = (now - wipeStart) / wipeDur;
        if (raw < 1) {
          wiping = true;
          wipeP = easeInOutCubic(Math.max(0, raw));
        } else {
          wipeStartRef.current = null;
          prevSlideRef.current = null;
        }
      }

      SLIDES.forEach((_, idx) => {
        const slideEl = slideElsRef.current[idx];
        const photoEl = photoElsRef.current[idx];
        if (!slideEl || !photoEl) return;

        if (wiping) {
          if (idx === cur) {
            const opaque = wipeP * 135 - 35;
            const mid = wipeP * 135 - 17.5;
            const trans = wipeP * 135;
            const mask = `linear-gradient(to left, rgba(0,0,0,1) ${opaque}%, rgba(0,0,0,0.6) ${mid}%, rgba(0,0,0,0) ${trans}%)`;
            slideEl.style.zIndex = "3";
            slideEl.style.opacity = "1";
            slideEl.style.maskImage = mask;
            slideEl.style.webkitMaskImage = mask;

            const scale = 1.12 - 0.08 * wipeP;
            const dx = 2 * (1 - wipeP);
            photoEl.style.transform = `translate3d(calc(${dx}% + ${smoothPx}%), ${smoothPy}%, 0) scale(${scale})`;
          } else if (idx === prev) {
            slideEl.style.zIndex = "2";
            slideEl.style.opacity = "1";
            slideEl.style.maskImage = "none";
            slideEl.style.webkitMaskImage = "none";

            const scale = 1.04 + 0.05 * wipeP;
            const dx = -2 * wipeP;
            photoEl.style.transform = `translate3d(calc(${dx}% + ${smoothPx}%), ${smoothPy}%, 0) scale(${scale})`;
          } else {
            slideEl.style.zIndex = "0";
            slideEl.style.opacity = "0";
            slideEl.style.maskImage = "none";
            slideEl.style.webkitMaskImage = "none";
          }
        } else {
          if (idx === cur) {
            slideEl.style.zIndex = "2";
            slideEl.style.opacity = "1";
            slideEl.style.maskImage = "none";
            slideEl.style.webkitMaskImage = "none";

            const kbElapsed = Math.min((now - liveStartRef.current) / 1000, 12);
            const kbScale = 1.04 + 0.0035 * kbElapsed;
            photoEl.style.transform = `translate3d(${smoothPx}%, ${smoothPy}%, 0) scale(${kbScale})`;
          } else {
            slideEl.style.zIndex = "0";
            slideEl.style.opacity = "0";
            slideEl.style.maskImage = "none";
            slideEl.style.webkitMaskImage = "none";
          }
        }
      });

      if (mistBandRef.current) {
        if (wiping) {
          const mistOpacity = 0.95 * Math.sin(Math.PI * wipeP);
          const edgeFromRight = wipeP * 135 - 17.5;
          mistBandRef.current.style.opacity = String(mistOpacity);
          mistBandRef.current.style.right = `calc(${edgeFromRight}% - 17vw)`;
        } else {
          mistBandRef.current.style.opacity = "0";
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Rail & Ring Geometry
  const railGeo = useMemo(() => {
    const vw = viewport.w;
    const heroH = Math.max(680, viewport.h);
    const activeSize = Math.min(190, Math.max(96, vw * 0.113));
    const inactiveSize = Math.min(92, Math.max(46, vw * 0.054));
    const gap = Math.max(8, vw * 0.009);
    const centerX = vw >= 640 ? vw * 0.855 : vw - activeSize * 0.55 - 14;
    const startY = 74 + heroH * 0.085;

    const activeRailIdx = RAIL_ITEMS.findIndex(
      (item) => item.slideIndex === activeSlide
    );

    let y = startY;
    const positions = RAIL_ITEMS.map((item, i) => {
      const size = i === activeRailIdx ? activeSize : inactiveSize;
      const top = y;
      const left = centerX - size / 2;
      y += size + gap;
      return {
        ...item,
        size,
        top,
        left,
        centerY: top + size / 2,
        isActive: i === activeRailIdx,
      };
    });

    const activePos = positions[activeRailIdx] ?? positions[2];
    const innerRingR = activeSize / 2 + vw * 0.05;
    const outerRingR = activeSize / 2 + vw * 0.108;
    const connectorWidth = Math.max(40, vw * 0.047);
    const connectorGap = vw * 0.008;
    const connectorLeft = activePos.left - connectorGap - connectorWidth;
    const captionRightEdge = connectorLeft - Math.max(16, vw * 0.014);
    const verticalBarHeight = Math.max(84, vw * 0.065);

    return {
      centerX,
      positions,
      activePos,
      innerRingR,
      outerRingR,
      connectorWidth,
      connectorLeft,
      captionRightEdge,
      verticalBarHeight,
    };
  }, [viewport, activeSlide]);

  // Search bar state
  const searchBarRef = useRef<HTMLDivElement | null>(null);
  const [activeField, setActiveField] = useState<
    "destination" | "checkin" | "checkout" | "visitors"
  >("checkin");
  const [openPopover, setOpenPopover] = useState<
    "destination" | "calendar" | "visitors" | null
  >(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All Bangkok");
  const [checkInDate, setCheckInDate] = useState<Date | null>(null);
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<Date>(
    () => new Date(2026, 11, 1) // December 2026
  );
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestsTouched, setGuestsTouched] = useState(false);

  // Close popovers when clicking outside search bar and popover
  const [popoverCoords, setPopoverCoords] = useState<{ top: number; left: number } | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const checkInBtnRef = useRef<HTMLButtonElement | null>(null);

  const updatePopoverCoords = useCallback(() => {
    if (!searchBarRef.current) return;
    const barRect = searchBarRef.current.getBoundingClientRect();
    const top = barRect.bottom + window.scrollY + 12;

    if (openPopover === "destination") {
      const popWidth = 290;
      const idealLeft = barRect.left + window.scrollX;
      const left = Math.max(16, Math.min(idealLeft, window.innerWidth - popWidth - 16));
      setPopoverCoords({ top, left });
    } else if (openPopover === "calendar") {
      const popWidth = Math.min(320, window.innerWidth - 32);
      let idealLeft: number;
      if (window.innerWidth < 768) {
        idealLeft = (window.innerWidth - popWidth) / 2;
      } else {
        const btnRect = checkInBtnRef.current?.getBoundingClientRect();
        idealLeft = btnRect
          ? btnRect.left + window.scrollX - 20
          : barRect.left + window.scrollX + barRect.width * 0.22;
      }
      const left = Math.max(16, Math.min(idealLeft, window.innerWidth - popWidth - 16));
      setPopoverCoords({ top, left });
    } else if (openPopover === "visitors") {
      const popWidth = 300;
      const idealLeft = barRect.right + window.scrollX - popWidth;
      const left = Math.max(16, Math.min(idealLeft, window.innerWidth - popWidth - 16));
      setPopoverCoords({ top, left });
    }
  }, [openPopover]);

  useEffect(() => {
    if (!openPopover) {
      setPopoverCoords(null);
      return;
    }
    updatePopoverCoords();
    const handleReposition = () => updatePopoverCoords();
    window.addEventListener("scroll", handleReposition, { passive: true });
    window.addEventListener("resize", handleReposition, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleReposition);
      window.removeEventListener("resize", handleReposition);
    };
  }, [openPopover, updatePopoverCoords]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        searchBarRef.current &&
        !searchBarRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setOpenPopover(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const totalGuests = adults + children;

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    // Monday-first offset: Sun(0) -> 6, Mon(1) -> 0 ...
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [calendarMonth]);

  const handleDateClick = (day: Date) => {
    const clicked = startOfDay(day);
    if (!checkInDate || (checkInDate && checkOutDate)) {
      setCheckInDate(clicked);
      setCheckOutDate(null);
      setActiveField("checkout");
    } else {
      if (clicked < checkInDate) {
        return; // disabled
      }
      if (isSameDay(clicked, checkInDate)) {
        return;
      }
      setCheckOutDate(clicked);
      setActiveField("visitors");
      setGuestsTouched(true);
      setOpenPopover("visitors");
    }
  };

  // Stays section intersection reveal + filter
  const staysSectionRef = useRef<HTMLElement | null>(null);
  const [staysRevealed, setStaysRevealed] = useState(false);

  useEffect(() => {
    const el = staysSectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStaysRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { user, logout } = useAuth();
  const { stays: apiStays } = useStays();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { bookings, bookStay, cancelStay } = useBookings();

  // Combine live MongoDB stays with initial STAYS as instant fallback
  const platformStays = apiStays.length > 0 ? apiStays : STAYS;

  const displayedStays = useMemo(() => {
    if (selectedDistrict === "All Bangkok") return platformStays;
    const filtered = platformStays.filter((s) => s.district === selectedDistrict);
    return filtered.length > 0 ? filtered : platformStays;
  }, [selectedDistrict, platformStays]);

  // Favorites, Currency, Bookings, Ratings
  const likedIds = favoriteIds;
  const [currency, setCurrency] = useState<"USD" | "THB">("USD");
  const [detailGuests, setDetailGuests] = useState(2);
  const [ratingCountMap, setRatingCountMap] = useState<Record<string, number>>({});
  const [userRatedMap, setUserRatedMap] = useState<Record<string, number>>({});
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [pendingStars, setPendingStars] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Sync confirmed bookings from MongoDB
  const bookedStayIds = useMemo(() => {
    const map: Record<string, boolean> = {};
    bookings.forEach((b) => {
      if (b.bookingStatus === "confirmed" && b.stay) {
        map[b.stay.id || b.stay.legacyId || (b.stay as any)._id || ""] = true;
      }
    });
    return map;
  }, [bookings]);

  const toggleLike = useCallback(
    async (id: string) => {
      if (!user) {
        setAuthModalOpen(true);
        return;
      }
      try {
        await toggleFavorite(id);
      } catch (err: any) {
        console.error("Toggle like error:", err.message);
      }
    },
    [user, toggleFavorite]
  );

  // Detail page + shared-element flight
  const [selectedStay, setSelectedStay] = useState<Stay | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailContentReady, setDetailContentReady] = useState(false);
  const [flightDone, setFlightDone] = useState(false);
  const [highResLoaded, setHighResLoaded] = useState(false);
  const [activeGalleryModal, setActiveGalleryModal] = useState(false);
  const [activeDetailPhotoIndex, setActiveDetailPhotoIndex] = useState<number | null>(
    null
  );

  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const detailMainPhotoRef = useRef<HTMLDivElement | null>(null);
  const [flyingPhoto, setFlyingPhoto] = useState<{
    src: string;
    top: number;
    left: number;
    width: number;
    height: number;
    radius: number;
  } | null>(null);

  const openStayDetail = useCallback(
    (stay: Stay, startRect: DOMRect) => {
      setSelectedStay(stay);
      setDetailGuests(guestsTouched ? totalGuests : 2);
      setDetailVisible(true);
      setDetailContentReady(false);
      setFlightDone(false);
      setHighResLoaded(false);
      setActiveDetailPhotoIndex(null);

      // Lock background scroll cleanly
      document.body.style.overflow = "hidden";

      // Reset detail scroll to top if switching from Similar Places
      if (detailScrollRef.current) {
        detailScrollRef.current.scrollTop = 0;
      }

      // Initialize floating copy at card's exact rect
      setFlyingPhoto({
        src: stay.photo700,
        top: startRect.top,
        left: startRect.left,
        width: startRect.width,
        height: startRect.height,
        radius: 12,
      });

      window.requestAnimationFrame(() => {
        setDetailContentReady(true);
        const targetEl = detailMainPhotoRef.current;
        if (!targetEl) {
          setFlightDone(true);
          setFlyingPhoto(null);
          return;
        }
        const targetRect = targetEl.getBoundingClientRect();
        const startTime = performance.now();
        const duration = 900;

        const step = (now: number) => {
          const raw = Math.min(1, (now - startTime) / duration);
          const p = easeInOutCubic(raw);
          setFlyingPhoto({
            src: stay.photo700,
            top: startRect.top + (targetRect.top - startRect.top) * p,
            left: startRect.left + (targetRect.left - startRect.left) * p,
            width: startRect.width + (targetRect.width - startRect.width) * p,
            height: startRect.height + (targetRect.height - startRect.height) * p,
            radius: 12 - 2 * p,
          });
          if (raw < 1) {
            window.requestAnimationFrame(step);
          } else {
            setFlightDone(true);
            setFlyingPhoto(null);
          }
        };
        window.requestAnimationFrame(step);
      });
    },
    [guestsTouched, totalGuests]
  );

  const closeDetail = useCallback(() => {
    setDetailVisible(false);
    setFlyingPhoto(null);
    setRateModalOpen(false);
    setActiveGalleryModal(false);
    document.body.style.overflow = "";
    window.setTimeout(() => {
      setSelectedStay(null);
      setFlightDone(false);
      setDetailContentReady(false);
    }, 550);
  }, []);

  // Preload w=1400 when stay selected
  useEffect(() => {
    if (!selectedStay) return;
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.onload = () => setHighResLoaded(true);
    img.src = selectedStay.photo1400;
  }, [selectedStay]);

  // Nav modals & menus
  const [visitorsMenuOpen, setVisitorsMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [hostSubmitted, setHostSubmitted] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [myBookingsModalOpen, setMyBookingsModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  // Forms state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactLoading, setContactLoading] = useState(false);

  const [hostPropName, setHostPropName] = useState("");
  const [hostDistrict, setHostDistrict] = useState("");
  const [hostEmail, setHostEmail] = useState("");
  const [hostLoading, setHostLoading] = useState(false);

  const scrollToStays = () => {
    if (detailVisible) {
      closeDetail();
      window.setTimeout(() => {
        staysSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 250);
    } else {
      staysSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleGoHome = () => {
    if (detailVisible) {
      closeDetail();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleWhereToGo = () => {
    if (detailVisible) {
      closeDetail();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    goToSlide(2);
  };

  // Detail dates (use hero dates or default Dec 22 & Dec 27, 2026)
  const effectiveCheckIn = checkInDate ?? new Date(2026, 11, 22);
  const effectiveCheckOut = checkOutDate ?? new Date(2026, 11, 27);

  // Similar stays (4 other properties)
  const similarStays = useMemo(() => {
    if (!selectedStay) return [];
    return platformStays.filter((s) => s.id !== selectedStay.id).slice(0, 4);
  }, [selectedStay, platformStays]);

  // Cursor visual dimensions
  const cursorSize = isRecMode
    ? cursorPressed
      ? 62
      : cursorHover
        ? 58
        : 50
    : cursorPressed
      ? 44
      : cursorHover
        ? 38
        : 26;

  const cursorBorderWidth = cursorPressed ? (isRecMode ? 7 : 5) : 0;

  return (
    <div className="relative min-h-screen w-full font-urbanist text-[#1d1a1c]">
      {/* Custom Grey Dot Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="krung-cursor"
        style={{
          opacity: cursorVisible ? 1 : 0,
          width: `${cursorSize}px`,
          height: `${cursorSize}px`,
          marginLeft: `${-cursorSize / 2}px`,
          marginTop: `${-cursorSize / 2}px`,
          backgroundColor: cursorPressed
            ? "transparent"
            : cursorHover
              ? "rgba(72, 62, 68, 0.35)"
              : "rgba(72, 62, 68, 0.55)",
          borderStyle: "solid",
          borderWidth: `${cursorBorderWidth}px`,
          borderColor: cursorPressed ? "rgba(20, 16, 18, 0.9)" : "transparent",
        }}
      />

      {/* Fixed Navigation Bar (74px tall) */}
      <header
        className="fixed top-0 left-0 right-0 z-50 h-[74px] flex items-center justify-between transition-[background-color,color,border-color] duration-500"
        style={{
          paddingLeft: "clamp(20px, 9.5vw, 170px)",
          paddingRight: "clamp(20px, 9.5vw, 170px)",
          backgroundColor:
            navSolid || detailVisible
              ? "rgba(247, 217, 198, 0.86)"
              : "transparent",
          backdropFilter:
            navSolid || detailVisible ? "blur(14px)" : "none",
          WebkitBackdropFilter:
            navSolid || detailVisible ? "blur(14px)" : "none",
          color:
            navSolid || detailVisible ? "#1d1a1c" : "rgba(255, 255, 255, 0.92)",
          borderBottom: `1px solid ${navSolid || detailVisible
            ? "rgba(29, 26, 28, 0.08)"
            : "rgba(255, 255, 255, 0.28)"
            }`,
        }}
      >
        {/* Left: Logo + 1x42px divider + Visitors */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleGoHome}
            className="text-[22px] sm:text-[26px] font-light tracking-[-0.01em] whitespace-nowrap shrink-0 text-left focus:outline-none"
          >
            Bhajarangi Travel
          </button>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block w-[1px] h-[42px] opacity-45 bg-current mx-[18px] lg:mx-[28px] shrink-0"
          />

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setVisitorsMenuOpen((v) => !v);
                setAccountMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-[12.5px] font-normal whitespace-nowrap shrink-0 opacity-95 hover:opacity-100 focus:outline-none"
            >
              <span>Visitors</span>
              <ChevronDown className="w-[12px] h-[12px] opacity-80" strokeWidth={1.8} />
            </button>

            {visitorsMenuOpen && (
              <div className="popover-drop absolute left-0 top-[calc(100%+14px)] w-[210px] rounded-[14px] bg-white text-[#1d1a1c] p-2 shadow-[0_18px_48px_rgba(60,30,30,0.18)] border border-[#1d1a1c]/5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setVisitorsMenuOpen(false);
                    handleGoHome();
                  }}
                  className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] font-medium hover:bg-[#fbe7da]/60 transition-colors"
                >
                  Visitors &amp; Travelers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisitorsMenuOpen(false);
                    setHostModalOpen(true);
                    setHostSubmitted(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] text-[#5c5156] hover:bg-[#fbe7da]/60 hover:text-[#1d1a1c] transition-colors"
                >
                  Property Hosts
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center: 3 links with 44px gap + wipe underline */}
        <nav className="hidden lg:flex items-center gap-[44px] text-[14.5px] font-normal">
          <button
            type="button"
            onClick={scrollToStays}
            className="nav-wipe-link whitespace-nowrap shrink-0 focus:outline-none"
          >
            Apartments
          </button>
          <button
            type="button"
            onClick={handleWhereToGo}
            className="nav-wipe-link whitespace-nowrap shrink-0 focus:outline-none"
          >
            Where to go
          </button>
          <button
            type="button"
            onClick={() => {
              setContactSubmitted(false);
              setContactModalOpen(true);
            }}
            className="nav-wipe-link whitespace-nowrap shrink-0 focus:outline-none"
          >
            Contact Us
          </button>
        </nav>

        {/* Right: Become a host + Globe + Pill button */}
        <div className="flex items-center gap-4 sm:gap-5 shrink-0 relative">
          <button
            type="button"
            onClick={() => {
              setHostSubmitted(false);
              setHostModalOpen(true);
            }}
            className="hidden md:inline-block text-[14px] font-normal whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus:outline-none"
          >
            Become a host
          </button>

          <button
            type="button"
            aria-label="Toggle currency USD or THB"
            title={`Currency: ${currency}`}
            onClick={() =>
              setCurrency((prev) => (prev === "USD" ? "THB" : "USD"))
            }
            className="flex items-center gap-1 p-1 hover:opacity-80 transition-opacity focus:outline-none"
          >
            <Globe className="w-[18px] h-[18px]" strokeWidth={1.4} />
          </button>

          <button
            type="button"
            aria-label="Open menu and saved stays"
            onClick={() => {
              setAccountMenuOpen((v) => !v);
              setVisitorsMenuOpen(false);
            }}
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-[9px] border-[1.5px] border-current transition-opacity hover:opacity-85 focus:outline-none"
          >
            <Menu className="w-[15px] h-[15px]" strokeWidth={1.7} />
            <span className="w-[22px] h-[22px] rounded-full bg-current flex items-center justify-center">
              <User
                className="w-[13px] h-[13px]"
                style={{
                  color: navSolid || detailVisible ? "#f7d9c6" : "#54404a",
                }}
                strokeWidth={2}
              />
            </span>
          </button>

          {accountMenuOpen && (
            <div className="popover-drop absolute right-0 top-[calc(100%+14px)] w-[240px] rounded-[16px] bg-white text-[#1d1a1c] p-3 shadow-[0_20px_54px_rgba(60,30,30,0.2)] border border-[#1d1a1c]/5 z-50">
              <div className="px-2 py-1.5 text-[12px] font-medium text-[#8a7f83] flex items-center justify-between">
                <span>Bhajarangi Travel Account</span>
                <span className="tabular-nums">{currency}</span>
              </div>
              <div className="h-[1px] bg-[#1d1a1c]/8 my-1.5" />
              <div className="lg:hidden flex flex-col gap-0.5 mb-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    scrollToStays();
                  }}
                  className="text-left px-2.5 py-2 rounded-[9px] text-[13.5px] hover:bg-[#fbe7da]/60"
                >
                  Apartments
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    handleWhereToGo();
                  }}
                  className="text-left px-2.5 py-2 rounded-[9px] text-[13.5px] hover:bg-[#fbe7da]/60"
                >
                  Where to go
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setContactSubmitted(false);
                    setContactModalOpen(true);
                  }}
                  className="text-left px-2.5 py-2 rounded-[9px] text-[13.5px] hover:bg-[#fbe7da]/60"
                >
                  Contact Us
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setHostSubmitted(false);
                    setHostModalOpen(true);
                  }}
                  className="text-left px-2.5 py-2 rounded-[9px] text-[13.5px] hover:bg-[#fbe7da]/60"
                >
                  Become a host
                </button>
                <div className="h-[1px] bg-[#1d1a1c]/8 my-1" />
              </div>

              {/* User identity & sign in / out */}
              {user ? (
                <div className="mb-2 p-2 bg-[#fbe7da]/40 rounded-[10px] border border-[#1d1a1c]/5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[13px] text-[#1d1a1c] truncate">{user.name}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded uppercase bg-[#1d1a1c] text-[#fbe7da]">{user.role}</span>
                  </div>
                  <span className="text-[11px] text-[#8a7f83] truncate block mt-0.5">{user.email}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="w-full mb-2 py-2 px-3 rounded-[10px] bg-[#f39419] hover:bg-[#e1850e] text-white text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(243,148,25,0.25)]"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In / Register</span>
                </button>
              )}

              {user && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setMyBookingsModalOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-[9px] text-[13px] hover:bg-[#fbe7da]/60 flex items-center justify-between mb-0.5"
                  >
                    <span className="text-[#1d1a1c] font-medium">My Reservations</span>
                    <span className="text-[11.5px] font-bold text-[#f39419] bg-[#f39419]/10 px-1.5 py-0.5 rounded-full">{bookings.length}</span>
                  </button>
                  {user.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setAdminModalOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-[9px] text-[13px] text-purple-900 bg-purple-50 hover:bg-purple-100 font-semibold flex items-center gap-1.5 mb-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                      <span>Mission Control Admin</span>
                    </button>
                  )}
                </>
              )}

              <div className="px-2.5 py-1.5 text-[13px] flex items-center justify-between">
                <span className="text-[#5c5156]">Saved villas</span>
                <span className="font-semibold tabular-nums">
                  {likedIds.length}
                </span>
              </div>
              <div className="px-2.5 py-1.5 text-[13px] flex items-center justify-between">
                <span className="text-[#5c5156]">Confirmed bookings</span>
                <span className="font-semibold tabular-nums">
                  {bookings.filter((b) => b.bookingStatus === 'confirmed').length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrency((c) => (c === "USD" ? "THB" : "USD"));
                }}
                className="mt-1.5 w-full text-left px-2.5 py-2 rounded-[9px] text-[13px] text-[#1d1a1c] hover:bg-[#fbe7da]/60 flex items-center justify-between"
              >
                <span>Display Currency</span>
                <span className="font-semibold">
                  {currency === "USD" ? "USD ($)" : "THB (฿)"}
                </span>
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setAccountMenuOpen(false);
                  }}
                  className="mt-1 w-full text-left px-2.5 py-1.5 rounded-[9px] text-[12.5px] text-red-600 hover:bg-red-50 flex items-center gap-1.5 transition-colors border-t border-[#1d1a1c]/5 pt-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* HERO (100vh, min-height 680px, overflow hidden) */}
      <section className="relative w-full h-screen min-h-[680px] overflow-hidden">
        {/* Slide stack with scroll lag */}
        <div
          ref={slideStackRef}
          className="absolute inset-0 will-change-transform"
        >
          {SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              ref={(el) => {
                slideElsRef.current[idx] = el;
              }}
              style={{
                zIndex: idx === 0 ? 2 : 0,
                opacity: idx === 0 ? 1 : 0,
              }}
              className="absolute inset-0 overflow-hidden"
            >
              {/* Photo layer inset -3% */}
              <div
                ref={(el) => {
                  photoElsRef.current[idx] = el;
                }}
                style={{
                  inset: "-3%",
                  backgroundImage: `url(${slide.photo})`,
                  backgroundSize: "cover",
                  backgroundPosition: slide.photoPosition,
                  transform: "scale(1.04)",
                }}
                className="absolute will-change-transform"
              />

              {/* Top mauve tint behind nav */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(84,64,74,0.42) 0%, rgba(84,64,74,0.08) 26%, transparent 46%)",
                }}
              />

              {/* Giant Title inside slide so wipe reveals photo + title together */}
              <h1
                className="absolute select-none pointer-events-none font-urbanist font-bold uppercase whitespace-nowrap"
                style={
                  slide.titleStyle === "compact"
                    ? {
                      fontSize: "9.6vw",
                      left: "7vw",
                      top: "calc(74px + 5vh)",
                      lineHeight: 0.95,
                      letterSpacing: "-0.015em",
                    }
                    : {
                      fontSize: "8.25vw",
                      left: "2.6vw",
                      top: "calc(74px + 3.2vh)",
                      lineHeight: 0.9,
                      letterSpacing: "-0.015em",
                    }
                }
              >
                {slide.twoLine ? (
                  <div className="flex flex-col">
                    {slide.words.map((word, wIdx) => (
                      <span
                        key={word}
                        className="inline-block overflow-hidden align-top"
                      >
                        <span
                          className="hero-title-word"
                          style={{
                            transform: introTitleReady
                              ? "translate3d(0, 0, 0)"
                              : "translate3d(0, 105%, 0)",
                            transition: `transform 1.15s var(--out) ${wIdx * 90
                              }ms`,
                          }}
                        >
                          {word}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-baseline gap-[0.26em]">
                    {slide.words.map((word, wIdx) => (
                      <span
                        key={word}
                        className="inline-block overflow-hidden align-top"
                      >
                        <span
                          className="hero-title-word"
                          style={{
                            transform: introTitleReady
                              ? "translate3d(0, 0, 0)"
                              : "translate3d(0, 105%, 0)",
                            transition: `transform 1.15s var(--out) ${wIdx * 90
                              }ms`,
                          }}
                        >
                          {word}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </h1>
            </div>
          ))}
        </div>

        {/* Soft misty blush-white band riding along the wipe edge */}
        <div
          ref={mistBandRef}
          aria-hidden="true"
          className="absolute top-[-5%] bottom-[-5%] w-[34vw] pointer-events-none z-[5]"
          style={{
            opacity: 0,
            filter: "blur(10px)",
            background:
              "radial-gradient(ellipse at center, rgba(255,236,226,0.75) 0%, rgba(255,236,226,0.38) 44%, rgba(255,236,226,0) 72%)",
          }}
        />

        {/* Top cloud layer (flipped vertically, fades in on scroll) */}
        <div
          ref={topCloudRef}
          aria-hidden="true"
          className="cloud-mask-top-flipped absolute left-[-4%] right-[-4%] top-[-30%] h-[80%] pointer-events-none z-[6]"
          style={{
            opacity: 0,
            mixBlendMode: "screen",
            transform: "scaleY(-1)",
            backgroundImage: `url(${CLOUD_IMAGE})`,
            backgroundSize: "cover",
            backgroundPosition: "center bottom",
          }}
        />

        {/* Bottom drifting volumetric cloud bank */}
        <div
          ref={cloudBankRef}
          aria-hidden="true"
          className="absolute left-[-4%] right-[-4%] bottom-[-6%] h-[78%] pointer-events-none z-[7] will-change-transform"
        >
          {/* Back copy */}
          <div
            className="cloud-back cloud-mask-bottom absolute inset-0"
            style={{
              opacity: 0.85,
              mixBlendMode: "screen",
              backgroundImage: `url(${CLOUD_IMAGE})`,
              backgroundSize: "cover",
              backgroundPosition: "center bottom",
            }}
          />
          {/* Front copy */}
          <div
            className="cloud-front cloud-mask-bottom absolute inset-0"
            style={{
              mixBlendMode: "screen",
              backgroundImage: `url(${CLOUD_IMAGE})`,
              backgroundSize: "cover",
              backgroundPosition: "center bottom",
            }}
          />
        </div>

        {/* Bottom 46% peach fade melting hero seamlessly into #f7d9c6 */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 bottom-0 h-[46%] pointer-events-none z-[8]"
          style={{
            background:
              "linear-gradient(180deg, rgba(247,217,198,0) 0%, rgba(247,217,198,0.45) 45%, rgba(247,217,198,0.92) 82%, #f7d9c6 100%)",
          }}
        />

        {/* Right Rail: Thumbnails, Concentric Rings, Connector & Caption */}
        <div
          ref={railWrapRef}
          className="absolute inset-0 pointer-events-none z-[12]"
        >
          {/* Inner Concentric Ring */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              width: `${railGeo.innerRingR * 2}px`,
              height: `${railGeo.innerRingR * 2}px`,
              left: `${railGeo.centerX - railGeo.innerRingR}px`,
              top: `${railGeo.activePos.centerY - railGeo.innerRingR}px`,
              borderRadius: "9999px",
              border: "1.6px solid rgba(255, 255, 255, 0.5)",
              opacity: introRingsReady ? 1 : 0,
              transition:
                "top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), height 0.9s var(--ease), opacity 0.9s var(--out)",
            }}
          />

          {/* Outer Concentric Ring */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              width: `${railGeo.outerRingR * 2}px`,
              height: `${railGeo.outerRingR * 2}px`,
              left: `${railGeo.centerX - railGeo.outerRingR}px`,
              top: `${railGeo.activePos.centerY - railGeo.outerRingR}px`,
              borderRadius: "9999px",
              border: "1.6px solid rgba(255, 255, 255, 0.5)",
              opacity: introRingsReady ? 1 : 0,
              transition:
                "top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), height 0.9s var(--ease), opacity 1.1s var(--out)",
            }}
          />

          {/* Three Round Thumbnails */}
          {railGeo.positions.map((pos, i) => (
            <button
              key={pos.id}
              type="button"
              aria-label={pos.label}
              onClick={() => goToSlide(pos.slideIndex)}
              className="group pointer-events-auto absolute rounded-full focus:outline-none"
              style={{
                top: `${pos.top}px`,
                left: `${pos.left}px`,
                width: `${pos.size}px`,
                height: `${pos.size}px`,
                border: "3px solid rgba(255, 255, 255, 0.92)",
                boxShadow: "0 10px 26px rgba(60, 30, 30, 0.28)",
                transform: introThumbsReady ? "scale(1)" : "scale(0)",
                transition: `top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease), height 0.9s var(--ease), transform 0.75s var(--out) ${introThumbsReady ? 0 : i * 140
                  }ms, box-shadow 0.3s ease`,
              }}
            >
              {/* Active 9px outer halo ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full transition-opacity duration-500"
                style={{
                  inset: "-12px",
                  border: "1.5px solid rgba(255, 255, 255, 0.55)",
                  opacity: pos.isActive ? 1 : 0,
                }}
              />
              <div className="w-full h-full rounded-full overflow-hidden transition-transform duration-300 group-hover:scale-[1.07] bg-[#d4a696]">
                <img
                  src={pos.image}
                  alt={pos.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </button>
          ))}

          {/* Horizontal 3px Connector Bar */}
          <div
            aria-hidden="true"
            className="hidden md:block"
            style={{
              position: "absolute",
              height: "3px",
              width: `${railGeo.connectorWidth}px`,
              left: `${railGeo.connectorLeft}px`,
              top: `${railGeo.activePos.centerY - 1.5}px`,
              backgroundColor: "#ffffff",
              borderRadius: "9999px",
              transformOrigin: "right center",
              transform: railCaptionVisible ? "scaleX(1)" : "scaleX(0)",
              transition:
                "transform 0.55s var(--out), top 0.9s var(--ease), left 0.9s var(--ease), width 0.9s var(--ease)",
            }}
          />

          {/* Caption Block (anchored by right edge left of connector) */}
          <div
            className="hidden md:flex items-center gap-4 pointer-events-none"
            style={{
              position: "absolute",
              right: `${viewport.w - railGeo.captionRightEdge}px`,
              top: `${railGeo.activePos.centerY}px`,
              transform: "translateY(-50%)",
              transition: "top 0.9s var(--ease), right 0.9s var(--ease)",
            }}
          >
            {/* 3px vertical white bar growing from top */}
            <div
              aria-hidden="true"
              style={{
                width: "3px",
                height: `${railGeo.verticalBarHeight}px`,
                backgroundColor: "#ffffff",
                borderRadius: "9999px",
                transformOrigin: "top center",
                transform: railCaptionVisible ? "scaleY(1)" : "scaleY(0)",
                transition: "transform 0.6s var(--out)",
              }}
            />

            {/* Heading + Description revealing left-to-right */}
            <div
              style={{
                clipPath: railCaptionVisible
                  ? "inset(0 0% 0 0)"
                  : "inset(0 100% 0 0)",
                transition: "clip-path 0.9s var(--out)",
              }}
            >
              <h2
                className="text-white font-light leading-[1.08] whitespace-nowrap"
                style={{
                  fontSize: "clamp(26px, 2.75vw, 40px)",
                  textShadow: "0 4px 20px rgba(45, 22, 24, 0.36)",
                }}
              >
                {SLIDES[activeSlide].captionHeading}
              </h2>
              <p
                className="mt-2 text-white/88 font-normal leading-[1.42] max-w-[250px]"
                style={{
                  fontSize: "clamp(12px, 1vw, 14.5px)",
                  textShadow: "0 2px 12px rgba(45, 22, 24, 0.3)",
                }}
              >
                {SLIDES[activeSlide].captionDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div
          ref={searchBarRef}
          className="absolute left-1/2 z-20"
          style={{
            width: "min(900px, calc(100% - 40px))",
            bottom: viewport.w < 768 ? "11vh" : "calc(20vh + 2px)",
            transform: introSearchReady
              ? "translate3d(-50%, 0, 0)"
              : "translate3d(-50%, 30px, 0)",
            opacity: introSearchReady ? 1 : 0,
            transition: "transform 1s var(--out), opacity 1s var(--out)",
          }}
        >
          <div
            className="w-full min-h-[90px] md:h-[90px] rounded-[26px] px-2.5 py-2 md:py-0 flex flex-col md:flex-row items-stretch md:items-center gap-1.5 md:gap-1"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.93)",
              boxShadow: "0 18px 60px rgba(120, 70, 60, 0.16)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
          >
            {/* Field 1: Bangkok (1.35x wider) */}
            <button
              type="button"
              onMouseEnter={() => setActiveField("destination")}
              onClick={() => {
                setActiveField("destination");
                setOpenPopover((prev) =>
                  prev === "destination" ? null : "destination"
                );
              }}
              className={`flex-[1.35] h-[64px] md:h-[72px] px-4 md:px-5 rounded-[14px] flex items-center gap-3 text-left transition-all duration-200 focus:outline-none ${activeField === "destination" || openPopover === "destination"
                ? "bg-white shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                : "hover:bg-white hover:shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                }`}
            >
              <MapPin
                className="w-[16px] h-[16px] text-[#1d1a1c] shrink-0"
                strokeWidth={1.6}
              />
              <div className="min-w-0">
                <div className="text-[18px] md:text-[21px] font-medium leading-[1.1] text-[#1d1a1c] whitespace-nowrap">
                  Bangkok
                </div>
                <div className="text-[13px] text-[#5c5156] truncate mt-0.5">
                  {selectedDistrict === "All Bangkok"
                    ? "Choose the destination"
                    : selectedDistrict}
                </div>
              </div>
            </button>

            <div className="hidden md:block w-[1px] h-[34px] bg-[#1d1a1c]/10 shrink-0" />

            {/* Field 2: Check in (starts raised) */}
            <button
              ref={checkInBtnRef}
              type="button"
              onMouseEnter={() => setActiveField("checkin")}
              onClick={() => {
                setActiveField("checkin");
                setOpenPopover((prev) =>
                  prev === "calendar" && activeField === "checkin"
                    ? null
                    : "calendar"
                );
              }}
              className={`flex-1 h-[64px] md:h-[72px] px-4 md:px-5 rounded-[14px] flex items-center gap-3 text-left transition-all duration-200 focus:outline-none ${activeField === "checkin"
                ? "bg-white shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                : "hover:bg-white hover:shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                }`}
            >
              <Calendar
                className="w-[16px] h-[16px] text-[#1d1a1c] shrink-0"
                strokeWidth={1.6}
              />
              <div className="min-w-0">
                <div className="text-[18px] md:text-[21px] font-medium leading-[1.1] text-[#1d1a1c] whitespace-nowrap">
                  Check in
                </div>
                <div className="text-[13px] text-[#5c5156] truncate mt-0.5 tabular-nums">
                  {checkInDate ? formatShortDate(checkInDate) : "Add date"}
                </div>
              </div>
            </button>

            <div className="hidden md:block w-[1px] h-[34px] bg-[#1d1a1c]/10 shrink-0" />

            {/* Field 3: Check out */}
            <button
              type="button"
              onMouseEnter={() => setActiveField("checkout")}
              onClick={() => {
                setActiveField("checkout");
                setOpenPopover((prev) =>
                  prev === "calendar" && activeField === "checkout"
                    ? null
                    : "calendar"
                );
              }}
              className={`flex-1 h-[64px] md:h-[72px] px-4 md:px-5 rounded-[14px] flex items-center gap-3 text-left transition-all duration-200 focus:outline-none ${activeField === "checkout"
                ? "bg-white shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                : "hover:bg-white hover:shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                }`}
            >
              <Calendar
                className="w-[16px] h-[16px] text-[#1d1a1c] shrink-0"
                strokeWidth={1.6}
              />
              <div className="min-w-0">
                <div className="text-[18px] md:text-[21px] font-medium leading-[1.1] text-[#1d1a1c] whitespace-nowrap">
                  Check out
                </div>
                <div className="text-[13px] text-[#5c5156] truncate mt-0.5 tabular-nums">
                  {checkOutDate ? formatShortDate(checkOutDate) : "Add date"}
                </div>
              </div>
            </button>

            <div className="hidden md:block w-[1px] h-[34px] bg-[#1d1a1c]/10 shrink-0" />

            {/* Field 4: Visitors + Send button */}
            <div className="flex-1 flex items-center justify-between gap-2">
              <button
                type="button"
                onMouseEnter={() => setActiveField("visitors")}
                onClick={() => {
                  setActiveField("visitors");
                  setOpenPopover((prev) =>
                    prev === "visitors" ? null : "visitors"
                  );
                }}
                className={`flex-1 h-[64px] md:h-[72px] px-4 md:px-5 rounded-[14px] flex items-center gap-3 text-left transition-all duration-200 focus:outline-none ${activeField === "visitors" || openPopover === "visitors"
                  ? "bg-white shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                  : "hover:bg-white hover:shadow-[0_8px_24px_rgba(120,80,70,0.14)]"
                  }`}
              >
                <Users
                  className="w-[16px] h-[16px] text-[#1d1a1c] shrink-0"
                  strokeWidth={1.6}
                />
                <div className="min-w-0">
                  <div className="text-[18px] md:text-[21px] font-medium leading-[1.1] text-[#1d1a1c] whitespace-nowrap">
                    Visitors
                  </div>
                  <div className="text-[13px] text-[#5c5156] truncate mt-0.5 tabular-nums">
                    {guestsTouched
                      ? `${totalGuests} ${totalGuests === 1 ? "guest" : "guests"}`
                      : "Add guests"}
                  </div>
                </div>
              </button>

              {/* Black 40px Send button */}
              <button
                type="button"
                aria-label="Search stays in Bangkok"
                onClick={() => {
                  setOpenPopover(null);
                  scrollToStays();
                }}
                className="w-[40px] h-[40px] mr-1.5 rounded-[11px] bg-[#1d1a1c] text-white flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-[1.1] hover:-rotate-[8deg] focus:outline-none"
              >
                <Send className="w-[17px] h-[17px]" strokeWidth={1.8} />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Popovers Portaled to Document Body (avoids hero overflow clipping & prevents section overlap) */}
      {typeof document !== "undefined" && openPopover && popoverCoords && createPortal(
        <div
          ref={popoverRef}
          style={{
            position: "absolute",
            top: `${popoverCoords.top}px`,
            left: `${popoverCoords.left}px`,
            zIndex: 9999,
          }}
        >
          {openPopover === "destination" && (
            <div className="popover-drop w-[290px] max-h-[380px] overflow-y-auto rounded-[18px] bg-white p-3 shadow-[0_26px_70px_rgba(80,45,40,0.22)] border border-[#1d1a1c]/6">
              <div className="px-3 py-1.5 text-[12px] font-semibold text-[#8a7f83] uppercase tracking-wider">
                Bangkok Districts
              </div>
              <div className="mt-1 grid grid-cols-1 gap-0.5">
                {[
                  "All Bangkok",
                  "Khlong San",
                  "Thonburi",
                  "Sathorn",
                  "Silom",
                  "Bang Rak",
                  "Sukhumvit",
                  "Charoen Krung",
                  "Bang Na",
                ].map((district) => (
                  <button
                    key={district}
                    type="button"
                    onClick={() => {
                      setSelectedDistrict(district);
                      setOpenPopover("calendar");
                      setActiveField("checkin");
                    }}
                    className={`w-full text-left px-3 py-2 rounded-[10px] text-[14px] flex items-center justify-between transition-colors ${selectedDistrict === district
                      ? "bg-[#fbe7da] font-semibold text-[#1d1a1c]"
                      : "text-[#5c5156] hover:bg-[#fdf0e7]"
                      }`}
                  >
                    <span>{district}</span>
                    {selectedDistrict === district && (
                      <Check className="w-4 h-4 text-[#1d1a1c]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {openPopover === "calendar" && (
            <div
              className="popover-drop rounded-[18px] bg-white p-5 shadow-[0_26px_70px_rgba(80,45,40,0.22)] border border-[#1d1a1c]/6"
              style={{
                width: "min(320px, calc(100vw - 32px))",
              }}
            >
              <div className="flex items-center justify-between mb-3.5">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setCalendarMonth(
                      (m) => new Date(m.getFullYear(), m.getMonth() - 1, 1)
                    )
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#1d1a1c] hover:bg-[#fbe7da]/60 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-[15px] font-semibold text-[#1d1a1c]">
                  {MONTH_NAMES[calendarMonth.getMonth()]}{" "}
                  {calendarMonth.getFullYear()}
                </div>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setCalendarMonth(
                      (m) => new Date(m.getFullYear(), m.getMonth() + 1, 1)
                    )
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#1d1a1c] hover:bg-[#fbe7da]/60 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Weekday headers (Monday first) */}
              <div className="grid grid-cols-7 mb-1">
                {WEEKDAYS.map((wd) => (
                  <div
                    key={wd}
                    className="w-[34px] h-[26px] flex items-center justify-center text-[11.5px] font-medium text-[#8a7f83]"
                  >
                    {wd}
                  </div>
                ))}
              </div>

              {/* 7 columns x 34px cells */}
              <div className="grid grid-cols-7 gap-y-1">
                {calendarDays.map((day, idx) => {
                  if (!day) {
                    return <div key={`empty-${idx}`} className="w-[34px] h-[34px]" />;
                  }
                  const isStart = isSameDay(day, checkInDate);
                  const isEnd = isSameDay(day, checkOutDate);
                  const isEndpoint = isStart || isEnd;
                  const inRange =
                    checkInDate &&
                    checkOutDate &&
                    day > checkInDate &&
                    day < checkOutDate;
                  const isDisabled =
                    Boolean(checkInDate && !checkOutDate && day < checkInDate);

                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleDateClick(day)}
                      className={`w-[34px] h-[34px] text-[13px] font-medium flex items-center justify-center tabular-nums transition-colors ${isEndpoint
                        ? "bg-[#1d1a1c] text-white rounded-[9px]"
                        : inRange
                          ? "bg-[#fbe7da] text-[#1d1a1c]"
                          : isDisabled
                            ? "text-[#8a7f83]/40"
                            : "text-[#1d1a1c] rounded-[9px] hover:bg-[#fdf0e7]"
                        }`}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#1d1a1c]/8 flex items-center justify-between text-[12px] text-[#5c5156]">
                <span>
                  {!checkInDate
                    ? "Select check-in date"
                    : !checkOutDate
                      ? "Select check-out date"
                      : `${formatShortDate(checkInDate)} – ${formatShortDate(
                        checkOutDate
                      )}`}
                </span>
                {(checkInDate || checkOutDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCheckInDate(null);
                      setCheckOutDate(null);
                      setActiveField("checkin");
                    }}
                    className="font-medium text-[#1d1a1c] hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {openPopover === "visitors" && (
            <div className="popover-drop w-[300px] rounded-[18px] bg-white p-5 shadow-[0_26px_70px_rgba(80,45,40,0.22)] border border-[#1d1a1c]/6">
              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-[15px] font-semibold text-[#1d1a1c]">
                    Adults
                  </div>
                  <div className="text-[12.5px] text-[#8a7f83]">Ages 13+</div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease adults"
                    disabled={adults <= 1}
                    onClick={() => {
                      setAdults((a) => Math.max(1, a - 1));
                      setGuestsTouched(true);
                    }}
                    className="w-8 h-8 rounded-full border border-[#1d1a1c]/20 flex items-center justify-center text-[#1d1a1c] disabled:opacity-30 hover:border-[#1d1a1c] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-[15px] font-semibold tabular-nums">
                    {adults}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase adults"
                    onClick={() => {
                      setAdults((a) => Math.min(12, a + 1));
                      setGuestsTouched(true);
                    }}
                    className="w-8 h-8 rounded-full border border-[#1d1a1c]/20 flex items-center justify-center text-[#1d1a1c] hover:border-[#1d1a1c] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="h-[1px] bg-[#1d1a1c]/8 my-2" />

              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-[15px] font-semibold text-[#1d1a1c]">
                    Children
                  </div>
                  <div className="text-[12.5px] text-[#8a7f83]">Ages 2–12</div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease children"
                    disabled={children <= 0}
                    onClick={() => {
                      setChildren((c) => Math.max(0, c - 1));
                      setGuestsTouched(true);
                    }}
                    className="w-8 h-8 rounded-full border border-[#1d1a1c]/20 flex items-center justify-center text-[#1d1a1c] disabled:opacity-30 hover:border-[#1d1a1c] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-[15px] font-semibold tabular-nums">
                    {children}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase children"
                    onClick={() => {
                      setChildren((c) => Math.min(8, c + 1));
                      setGuestsTouched(true);
                    }}
                    className="w-8 h-8 rounded-full border border-[#1d1a1c]/20 flex items-center justify-center text-[#1d1a1c] hover:border-[#1d1a1c] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}

      {/* "Recomended Places to Stay" Section (pulled up by -17vh into hero) */}
      <section
        ref={staysSectionRef}
        className="relative z-10 pb-24"
        style={{
          marginTop: "-17vh",
          paddingLeft: "clamp(20px, 9.5vw, 170px)",
          paddingRight: "clamp(20px, 9.5vw, 170px)",
        }}
      >
        <div className="flex items-center justify-between gap-4 mb-8">
          <h2
            className="font-serif-display text-[#1d1a1c] leading-[1.15]"
            style={{ fontSize: "clamp(26px, 2.45vw, 36px)" }}
          >
            Recomended Places to Stay
          </h2>

          <button
            type="button"
            onClick={() => {
              setSelectedDistrict("All Bangkok");
              staysSectionRef.current?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-5 py-2 rounded-[20px] border-[1.4px] border-[#1d1a1c] text-[13.5px] font-medium text-[#1d1a1c] whitespace-nowrap shrink-0 transition-colors duration-250 hover:bg-[#1d1a1c] hover:text-white focus:outline-none"
          >
            {selectedDistrict === "All Bangkok" ? "See All" : "See All (8)"}
          </button>
        </div>

        {/* 2 rows of 4 cards */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          style={{ gap: "clamp(14px, 2.2vw, 30px)" }}
        >
          {displayedStays.map((stay, idx) => (
            <StayCard
              key={stay.id}
              stay={stay}
              colIndex={idx}
              isLiked={likedIds.includes(stay.id)}
              currency={currency}
              revealed={staysRevealed}
              onToggleLike={toggleLike}
              onSelect={openStayDetail}
            />
          ))}
        </div>
      </section>

      {/* Quiet Footer */}
      <footer
        className="pb-12 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#5c5156]"
        style={{
          paddingLeft: "clamp(20px, 9.5vw, 170px)",
          paddingRight: "clamp(20px, 9.5vw, 170px)",
        }}
      >
        <span>© 2026 Bhajarangi Travel · Bangkok, Thailand</span>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={scrollToStays}
            className="hover:text-[#1d1a1c] transition-colors"
          >
            Stays
          </button>
          <button
            type="button"
            onClick={handleWhereToGo}
            className="hover:text-[#1d1a1c] transition-colors"
          >
            Explore Bangkok
          </button>
          <button
            type="button"
            onClick={() => {
              setContactSubmitted(false);
              setContactModalOpen(true);
            }}
            className="hover:text-[#1d1a1c] transition-colors"
          >
            Concierge
          </button>
        </div>
      </footer>

      {/* Shared-Element Detail Overlay */}
      {selectedStay && (
        <div
          ref={detailScrollRef}
          className="fixed inset-0 z-40 overflow-y-auto bg-white transition-opacity duration-[550ms]"
          style={{
            opacity: detailVisible ? 1 : 0,
            pointerEvents: detailVisible ? "auto" : "none",
          }}
        >
          {/* Top 290px Peach Band */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-[290px] bg-[#f7d9c6] pointer-events-none"
          />

          <div
            className="relative z-10 pt-[102px] pb-24"
            style={{
              paddingLeft: "clamp(20px, 9.5vw, 170px)",
              paddingRight: "clamp(20px, 9.5vw, 170px)",
            }}
          >
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#1d1a1c] mb-7"
              style={{
                opacity: detailContentReady ? 1 : 0,
                transform: detailContentReady
                  ? "translate3d(0,0,0)"
                  : "translate3d(0,26px,0)",
                transition:
                  "opacity 0.65s var(--out) 250ms, transform 0.65s var(--out) 250ms",
              }}
            >
              <button
                type="button"
                onClick={closeDetail}
                className="font-medium hover:underline focus:outline-none"
              >
                Home
              </button>
              <span aria-hidden="true" className="opacity-60">
                ›
              </span>
              <span>Type of places to stay</span>
              <span aria-hidden="true" className="opacity-60">
                ›
              </span>
              <span>{selectedStay.category}</span>
              <span aria-hidden="true" className="opacity-60">
                ›
              </span>
              <span className="text-[#8a7f83]">
                {selectedStay.name}, {selectedStay.area}
              </span>
            </nav>

            {/* Two columns: 1.18fr and 1fr */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.18fr_1fr] gap-10 lg:gap-12 items-start">
              {/* Left Column: Main photo + 3 square interior thumbnails */}
              <div>
                {/* Main photo container (NO translateY entrance so target rect is exact) */}
                <div
                  ref={detailMainPhotoRef}
                  className="relative w-full aspect-[512/445] rounded-[10px] overflow-hidden bg-[#e7baa3] shadow-[0_14px_38px_rgba(100,58,48,0.12)]"
                  style={{
                    opacity: flightDone ? 1 : 0,
                  }}
                >
                  {/* w=700 base */}
                  <img
                    src={
                      activeDetailPhotoIndex !== null
                        ? INTERIOR_THUMBNAILS[activeDetailPhotoIndex]
                        : selectedStay.photo700
                    }
                    alt={selectedStay.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {/* w=1400 layered on top when main photo selected */}
                  {activeDetailPhotoIndex === null && (
                    <img
                      src={selectedStay.photo1400}
                      alt={selectedStay.name}
                      referrerPolicy="no-referrer"
                      style={{ opacity: highResLoaded ? 1 : 0 }}
                      className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                    />
                  )}

                  {/* Heart button on detail main photo */}
                  <button
                    type="button"
                    aria-label={
                      likedIds.includes(selectedStay.id)
                        ? "Remove from saved"
                        : "Save stay"
                    }
                    onClick={() => toggleLike(selectedStay.id)}
                    className="absolute top-4 right-4 w-[36px] h-[36px] rounded-full bg-white flex items-center justify-center shadow-[0_6px_18px_rgba(30,15,15,0.18)] transition-transform duration-200 hover:scale-105"
                  >
                    <Heart
                      className={`w-[17px] h-[17px] transition-colors ${likedIds.includes(selectedStay.id)
                        ? "fill-[#ff4d5e] text-[#ff4d5e]"
                        : "fill-transparent text-[#1d1a1c]"
                        }`}
                      strokeWidth={1.8}
                    />
                  </button>

                  {activeDetailPhotoIndex !== null && (
                    <button
                      type="button"
                      onClick={() => setActiveDetailPhotoIndex(null)}
                      className="absolute bottom-3.5 left-3.5 px-3 py-1.5 rounded-[8px] bg-white/90 text-[12px] font-medium text-[#1d1a1c] shadow-sm"
                    >
                      Back to exterior
                    </button>
                  )}
                </div>

                {/* 3 Square Interior Thumbnails (16px gap) */}
                <div
                  className="mt-4 grid grid-cols-3 gap-[16px]"
                  style={{
                    opacity: detailContentReady ? 1 : 0,
                    transform: detailContentReady
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,26px,0)",
                    transition:
                      "opacity 0.65s var(--out) 320ms, transform 0.65s var(--out) 320ms",
                  }}
                >
                  {INTERIOR_THUMBNAILS.map((thumb, tIdx) => (
                    <button
                      key={thumb}
                      type="button"
                      onClick={() => {
                        if (tIdx === 2) {
                          setActiveGalleryModal(true);
                        } else {
                          setActiveDetailPhotoIndex((cur) =>
                            cur === tIdx ? null : tIdx
                          );
                        }
                      }}
                      className="relative aspect-square rounded-[10px] overflow-hidden bg-[#e7baa3] transition-transform duration-300 hover:-translate-y-1.5 shadow-[0_8px_20px_rgba(90,50,40,0.1)] focus:outline-none"
                    >
                      <img
                        src={thumb}
                        alt={`${selectedStay.name} interior ${tIdx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {tIdx === 2 && (
                        <div className="absolute inset-0 bg-[#1d1a1c]/55 flex items-center justify-center text-white text-[22px] font-semibold tracking-tight">
                          +9
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Info, Booking card, Rating row, Amenities */}
              <div>
                {/* Title + Host */}
                <div
                  style={{
                    opacity: detailContentReady ? 1 : 0,
                    transform: detailContentReady
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,26px,0)",
                    transition:
                      "opacity 0.65s var(--out) 320ms, transform 0.65s var(--out) 320ms",
                  }}
                >
                  <h1 className="font-serif-display text-[32px] sm:text-[38px] leading-[1.12] text-[#1d1a1c]">
                    {selectedStay.name}
                  </h1>
                  <div className="mt-2.5 flex items-center gap-2 text-[13.5px] text-[#5c5156]">
                    <span>Hosted by</span>
                    <img
                      src={HOST_AVATAR}
                      alt="Ploy Sirikul"
                      className="w-[20px] h-[20px] rounded-full object-cover"
                    />
                    <span className="font-medium text-[#1d1a1c]">
                      Ploy Sirikul
                    </span>
                  </div>
                </div>

                {/* About */}
                <div
                  className="mt-7"
                  style={{
                    opacity: detailContentReady ? 1 : 0,
                    transform: detailContentReady
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,26px,0)",
                    transition:
                      "opacity 0.65s var(--out) 390ms, transform 0.65s var(--out) 390ms",
                  }}
                >
                  <h2 className="font-serif-display text-[22px] text-[#1d1a1c]">
                    About {selectedStay.name}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#5c5156]">
                    {selectedStay.description}
                  </p>
                </div>

                {/* Booking Card (white, radius 18px, soft shadow) */}
                <div
                  className="mt-7 rounded-[18px] bg-white p-6 shadow-[0_14px_44px_rgba(90,50,40,0.1)] border border-[#1d1a1c]/5"
                  style={{
                    opacity: detailContentReady ? 1 : 0,
                    transform: detailContentReady
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,26px,0)",
                    transition:
                      "opacity 0.65s var(--out) 460ms, transform 0.65s var(--out) 460ms",
                  }}
                >
                  <div className="flex items-baseline gap-1">
                    <span className="text-[26px] font-semibold text-[#1d1a1c] tabular-nums">
                      {formatPrice(selectedStay.price, currency)}
                    </span>
                    <span className="text-[14px] text-[#8a7f83]">/night</span>
                  </div>

                  {/* Pale grey Check In / Check Out box */}
                  <div className="mt-4 rounded-[12px] bg-[#f5f3f2] p-3.5 grid grid-cols-2 gap-3">
                    <div className="border-r border-[#1d1a1c]/10 pr-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7f83]">
                        Check In
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[#1d1a1c] tabular-nums">
                        {formatFullDate(effectiveCheckIn)}
                      </div>
                    </div>
                    <div className="pl-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7f83]">
                        Check Out
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[#1d1a1c] tabular-nums">
                        {formatFullDate(effectiveCheckOut)}
                      </div>
                    </div>
                  </div>

                  {/* Guests row with - / + steppers */}
                  <div className="mt-4 flex items-center justify-between px-1">
                    <span className="text-[14px] font-medium text-[#1d1a1c]">
                      Guests
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease guests"
                        disabled={detailGuests <= 1}
                        onClick={() =>
                          setDetailGuests((g) => Math.max(1, g - 1))
                        }
                        className="w-7 h-7 rounded-full border border-[#1d1a1c]/20 flex items-center justify-center text-[#1d1a1c] disabled:opacity-30 hover:border-[#1d1a1c] transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[14.5px] font-semibold text-[#1d1a1c] tabular-nums min-w-[60px] text-center">
                        {detailGuests} {detailGuests === 1 ? "guest" : "guests"}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase guests"
                        onClick={() =>
                          setDetailGuests((g) => Math.min(12, g + 1))
                        }
                        className="w-7 h-7 rounded-full border border-[#1d1a1c]/20 flex items-center justify-center text-[#1d1a1c] hover:border-[#1d1a1c] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Orange Book Now pill -> Green Booked ✓ */}
                  <button
                    type="button"
                    disabled={bookingLoading}
                    onClick={async () => {
                      if (!user) {
                        setAuthModalOpen(true);
                        return;
                      }
                      if (bookedStayIds[selectedStay.id]) {
                        setMyBookingsModalOpen(true);
                        return;
                      }
                      setBookingLoading(true);
                      try {
                        const booking = await bookStay({
                          stayId: selectedStay.id,
                          checkIn: effectiveCheckIn.toISOString(),
                          checkOut: effectiveCheckOut.toISOString(),
                          adults: detailGuests,
                          children: 0,
                        });
                        alert(
                          `Booking Confirmed!\nReservation Ref: ${booking.bookingReference}\nTotal Nights: ${booking.nights}\nAmount: ${formatPrice(booking.totalAmount, currency)}`
                        );
                      } catch (err: any) {
                        alert(err.message || "Failed to complete reservation");
                      } finally {
                        setBookingLoading(false);
                      }
                    }}
                    className={`mt-5 w-full py-3.5 rounded-full text-[15px] font-semibold text-white transition-all duration-300 focus:outline-none flex items-center justify-center gap-2 ${bookedStayIds[selectedStay.id]
                      ? "bg-[#22a06b] shadow-[0_10px_24px_rgba(34,160,107,0.28)] hover:opacity-90"
                      : "bg-[#f39419] hover:bg-[#e1850e] shadow-[0_10px_24px_rgba(243,148,25,0.28)]"
                      }`}
                  >
                    {bookingLoading
                      ? "Verifying Availability..."
                      : bookedStayIds[selectedStay.id]
                        ? "Booked ✓ (View Reservation)"
                        : "Book Now"}
                  </button>
                </div>

                {/* Rating row between hairlines */}
                <div
                  className="mt-7 py-5 border-y border-[#1d1a1c]/10 flex flex-wrap items-center justify-between gap-4"
                  style={{
                    opacity: detailContentReady ? 1 : 0,
                    transform: detailContentReady
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,26px,0)",
                    transition:
                      "opacity 0.65s var(--out) 530ms, transform 0.65s var(--out) 530ms",
                  }}
                >
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[20px] font-semibold text-[#1d1a1c] tabular-nums">
                        {userRatedMap[selectedStay.id]
                          ? (
                            (4.8 * 128 + userRatedMap[selectedStay.id]) /
                            129
                          ).toFixed(1)
                          : "4.8"}
                      </span>
                      <span className="text-[13px] text-[#8a7f83] tabular-nums">
                        ({128 + (ratingCountMap[selectedStay.id] ?? 0)} reviews)
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <Star
                          key={idx}
                          className="w-[12.5px] h-[12.5px] fill-[#ff4d5e] text-[#ff4d5e]"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Three overlapping 38px reviewer avatars */}
                  <div className="flex items-center">
                    {REVIEWER_AVATARS.map((avatar, aIdx) => (
                      <img
                        key={avatar}
                        src={avatar}
                        alt={`Reviewer ${aIdx + 1}`}
                        className={`w-[38px] h-[38px] rounded-full object-cover border-2 border-white shadow-sm ${aIdx > 0 ? "-ml-2.5" : ""
                          }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPendingStars(userRatedMap[selectedStay.id] ?? 5);
                      setRateModalOpen(true);
                    }}
                    className="px-4 py-1.5 rounded-full border border-[#1d1a1c]/30 text-[13px] font-medium text-[#1d1a1c] hover:bg-[#1d1a1c] hover:text-white transition-colors"
                  >
                    Rate Now
                  </button>
                </div>

                {/* Amenities 3x2 grid */}
                <div
                  className="mt-7"
                  style={{
                    opacity: detailContentReady ? 1 : 0,
                    transform: detailContentReady
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,26px,0)",
                    transition:
                      "opacity 0.65s var(--out) 600ms, transform 0.65s var(--out) 600ms",
                  }}
                >
                  <h3 className="font-serif-display text-[22px] text-[#1d1a1c] mb-4">
                    Amenities
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-5">
                    {[
                      { icon: Wifi, label: "Wi-Fi" },
                      { icon: Wine, label: "Personal Bar" },
                      { icon: Ship, label: "Private Pier" },
                      { icon: Crown, label: "Superhost" },
                      { icon: Film, label: "Own Cinema" },
                      { icon: UtensilsCrossed, label: "Room Service" },
                    ].map(({ icon: Icon, label }) => (
                      <div
                        key={label}
                        className="flex items-center gap-2.5 text-[14px] text-[#5c5156]"
                      >
                        <Icon
                          className="w-[18px] h-[18px] text-[#1d1a1c] shrink-0"
                          strokeWidth={1.5}
                        />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Similar Places to Stay */}
            <div
              className="mt-20"
              style={{
                opacity: detailContentReady ? 1 : 0,
                transform: detailContentReady
                  ? "translate3d(0,0,0)"
                  : "translate3d(0,26px,0)",
                transition:
                  "opacity 0.65s var(--out) 670ms, transform 0.65s var(--out) 670ms",
              }}
            >
              <h2
                className="font-serif-display text-[#1d1a1c] mb-7"
                style={{ fontSize: "clamp(24px, 2.2vw, 32px)" }}
              >
                Similar Places to Stay
              </h2>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                style={{ gap: "clamp(14px, 2.2vw, 30px)" }}
              >
                {similarStays.map((stay, idx) => (
                  <StayCard
                    key={stay.id}
                    stay={stay}
                    colIndex={idx}
                    isLiked={likedIds.includes(stay.id)}
                    currency={currency}
                    revealed={true}
                    onToggleLike={toggleLike}
                    onSelect={openStayDetail}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shared-Element Floating Photo Layer (flies 900ms over detail overlay) */}
      {flyingPhoto && (
        <div
          aria-hidden="true"
          className="fixed z-[45] overflow-hidden pointer-events-none shadow-[0_18px_46px_rgba(90,45,35,0.22)]"
          style={{
            top: `${flyingPhoto.top}px`,
            left: `${flyingPhoto.left}px`,
            width: `${flyingPhoto.width}px`,
            height: `${flyingPhoto.height}px`,
            borderRadius: `${flyingPhoto.radius}px`,
          }}
        >
          <img
            src={flyingPhoto.src}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Photo Gallery Modal (+9) */}
      {activeGalleryModal && selectedStay && (
        <div className="fixed inset-0 z-[60] bg-[#1d1a1c]/75 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="popover-drop bg-white rounded-[20px] max-w-[820px] w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-display text-[24px] text-[#1d1a1c]">
                {selectedStay.name} Gallery
              </h3>
              <button
                type="button"
                aria-label="Close gallery"
                onClick={() => setActiveGalleryModal(false)}
                className="w-9 h-9 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[68vh] overflow-y-auto pr-1">
              {[
                selectedStay.photo1400,
                ...INTERIOR_THUMBNAILS,
                ...SLIDES.map((s) => s.photo),
              ].map((imgSrc, i) => (
                <div
                  key={`${imgSrc}-${i}`}
                  className="aspect-[4/3] rounded-[10px] overflow-hidden bg-[#f7d9c6]"
                >
                  <img
                    src={imgSrc}
                    alt={`${selectedStay.name} view ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Rate Now Modal */}
      {rateModalOpen && selectedStay && (
        <div className="fixed inset-0 z-[60] bg-[#1d1a1c]/55 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="popover-drop bg-white rounded-[20px] max-w-[400px] w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif-display text-[22px] text-[#1d1a1c]">
                Rate {selectedStay.name}
              </h3>
              <button
                type="button"
                aria-label="Close rating dialog"
                onClick={() => setRateModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13.5px] text-[#5c5156] mb-4">
              Share your stay experience in {selectedStay.area}.
            </p>
            <div className="flex items-center gap-2 mb-5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPendingStars(num)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-7 h-7 ${num <= pendingStars
                      ? "fill-[#f7c325] text-[#f7c325]"
                      : "text-[#8a7f83]/40"
                      }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Write a brief review comment (optional)..."
              className="w-full px-3 py-2 rounded-[10px] border border-[#1d1a1c]/15 text-[13px] mb-4 focus:outline-none focus:border-[#1d1a1c]"
            />
            <button
              type="button"
              disabled={reviewSubmitting}
              onClick={async () => {
                if (!user) {
                  setAuthModalOpen(true);
                  return;
                }
                setReviewSubmitting(true);
                try {
                  await reviewApi.createReview(selectedStay.id, {
                    rating: pendingStars,
                    comment: reviewComment,
                  });
                  setUserRatedMap((prev) => ({
                    ...prev,
                    [selectedStay.id]: pendingStars,
                  }));
                  setRatingCountMap((prev) => ({
                    ...prev,
                    [selectedStay.id]: (prev[selectedStay.id] ?? 0) + 1,
                  }));
                  setRateModalOpen(false);
                  setReviewComment("");
                  alert("Thank you! Your rating and review have been submitted.");
                } catch (err: any) {
                  alert(err.message || "Failed to submit rating");
                } finally {
                  setReviewSubmitting(false);
                }
              }}
              className="w-full py-3 rounded-full bg-[#1d1a1c] text-white text-[14px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {reviewSubmitting ? "Submitting..." : "Submit Rating"}
            </button>
          </div>
        </div>
      )}

      {/* Contact Us Modal */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-[60] bg-[#1d1a1c]/55 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="popover-drop bg-white rounded-[20px] max-w-[440px] w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif-display text-[26px] text-[#1d1a1c]">
                Bangkok Concierge
              </h3>
              <button
                type="button"
                aria-label="Close contact dialog"
                onClick={() => setContactModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {contactSubmitted ? (
              <div className="py-6 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#22a06b]/15 text-[#22a06b] flex items-center justify-center mb-3">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-[16px] font-semibold text-[#1d1a1c]">
                  Inquiry received
                </p>
                <p className="mt-1 text-[13.5px] text-[#5c5156]">
                  Our Bangkok travel team will reply within 2 hours.
                </p>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setContactLoading(true);
                  try {
                    await inquiryApi.createInquiry({
                      name: contactName,
                      email: contactEmail,
                      message: contactMessage,
                    });
                    setContactSubmitted(true);
                    setContactName("");
                    setContactEmail("");
                    setContactMessage("");
                  } catch (err: any) {
                    alert(err.message || "Failed to send message");
                  } finally {
                    setContactLoading(false);
                  }
                }}
                className="space-y-3"
              >
                <p className="text-[13.5px] text-[#5c5156]">
                  Need river transfers, private longtail boats, or custom stays?
                </p>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#1d1a1c]/15 text-[14px] focus:outline-none focus:border-[#1d1a1c]"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#1d1a1c]/15 text-[14px] focus:outline-none focus:border-[#1d1a1c]"
                />
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can we help plan your Bangkok stay?"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#1d1a1c]/15 text-[14px] focus:outline-none focus:border-[#1d1a1c]"
                />
                <button
                  type="submit"
                  disabled={contactLoading}
                  className="w-full py-3 rounded-full bg-[#f39419] text-white text-[14.5px] font-semibold hover:bg-[#e1850e] transition-colors disabled:opacity-70"
                >
                  {contactLoading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Become a Host Modal */}
      {hostModalOpen && (
        <div className="fixed inset-0 z-[60] bg-[#1d1a1c]/55 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="popover-drop bg-white rounded-[20px] max-w-[440px] w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif-display text-[26px] text-[#1d1a1c]">
                Host with Bhajarangi Travel
              </h3>
              <button
                type="button"
                aria-label="Close host dialog"
                onClick={() => setHostModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {hostSubmitted ? (
              <div className="py-6 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#22a06b]/15 text-[#22a06b] flex items-center justify-center mb-3">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-[16px] font-semibold text-[#1d1a1c]">
                  Application submitted
                </p>
                <p className="mt-1 text-[13.5px] text-[#5c5156]">
                  We will schedule a Bangkok property walkthrough shortly.
                </p>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setHostLoading(true);
                  try {
                    await hostApi.apply({
                      propertyName: hostPropName,
                      district: hostDistrict,
                      email: hostEmail,
                      hostName: user?.name,
                    });
                    setHostSubmitted(true);
                    setHostPropName("");
                    setHostDistrict("");
                    setHostEmail("");
                  } catch (err: any) {
                    alert(err.message || "Failed to submit host application");
                  } finally {
                    setHostLoading(false);
                  }
                }}
                className="space-y-3"
              >
                <p className="text-[13.5px] text-[#5c5156]">
                  List your Bangkok teak house, riverside villa, or penthouse.
                </p>
                <input
                  type="text"
                  required
                  value={hostPropName}
                  onChange={(e) => setHostPropName(e.target.value)}
                  placeholder="Property name"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#1d1a1c]/15 text-[14px] focus:outline-none focus:border-[#1d1a1c]"
                />
                <input
                  type="text"
                  required
                  value={hostDistrict}
                  onChange={(e) => setHostDistrict(e.target.value)}
                  placeholder="District (e.g. Khlong San, Thonburi)"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#1d1a1c]/15 text-[14px] focus:outline-none focus:border-[#1d1a1c]"
                />
                <input
                  type="email"
                  required
                  value={hostEmail}
                  onChange={(e) => setHostEmail(e.target.value)}
                  placeholder="Host email"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#1d1a1c]/15 text-[14px] focus:outline-none focus:border-[#1d1a1c]"
                />
                <button
                  type="submit"
                  disabled={hostLoading}
                  className="w-full py-3 rounded-full bg-[#1d1a1c] text-white text-[14.5px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-70"
                >
                  {hostLoading ? "Submitting..." : "Apply to Host"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      {/* My Bookings Modal */}
      <MyBookingsModal
        isOpen={myBookingsModalOpen}
        onClose={() => setMyBookingsModalOpen(false)}
        bookings={bookings}
        currency={currency}
        onCancelBooking={async (id) => {
          await cancelStay(id);
        }}
      />

      {/* Admin Dashboard Modal */}
      <AdminDashboardModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        currency={currency}
      />
    </div>
  );
}
