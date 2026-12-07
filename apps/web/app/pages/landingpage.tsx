import { Suspense, useState } from "react";
import { Await, data, Link } from "react-router";
import type { Route } from "./+types/landingpage";
import HomePublicNavbar from "../components/HomePublicNav";

//Load all beverages HERE!
async function loadBeverages() {
  //let response = new Promise((res) =>
  //setTimeout(() => res("non-critical"), 10 * 1000),
  //);
  // return  response 
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/beverages`);
const result = await response.json();
  if (!response.ok || !result.status) {
    throw data(
      {
        error: result.error?.message || "Failed to load your drinks.",
      },
      { status: response.status }
    );
  }

     return (result.data ?? []) as {
    drink_id: string;
    name: string;
    image_url?: string;
    price_minor_units: number;
    is_available: boolean;
  }[];

}

export async function loader() {
 return { 
  beverages: loadBeverages()
 }
}

const DRINKS = [
  {
    id: 1,
    name: "Guinness Foreign Extra Stout",
    category: "Stout",
    size: "600ml",
    price: 1500,
    stock: "in_stock",
    image: "",
  },
  {
    id: 2,
    name: "Guinness Smooth",
    category: "Stout",
    size: "450ml",
    price: 1300,
    stock: "in_stock",
    image: "",
  },
  {
    id: 3,
    name: "Harp Lager",
    category: "Lager",
    size: "600ml",
    price: 1200,
    stock: "low_stock",
    image: "",
  },
  {
    id: 4,
    name: "Satzenbrau",
    category: "Lager",
    size: "600ml",
    price: 1200,
    stock: "in_stock",
    image: "",
  },
  {
    id: 5,
    name: "Malta Guinness",
    category: "Malt",
    size: "330ml",
    price: 700,
    stock: "in_stock",
    image: "",
  },
  {
    id: 6,
    name: "Smirnoff Ice",
    category: "Ready to drink",
    size: "275ml",
    price: 900,
    stock: "out_of_stock",
    image: "",
  },
];

//const STOCK_LABEL = {
// in_stock: "In stock",
// out_of_stock: "Out of stock",
//};

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

//Drinks Skeleton
function DrinksSkeleton() {
  return (
    <ul className="grid">
      {Array.from({ length: 6 }).map((_, i) => (
        <li
          key={i}
          className="bg-stout border border-stout-2 rounded-[10px] overflow-hidden"
        >
          <div className="aspect-retro bg-stout-2 animate-pulse" />

          <div className="p-4 space-y-3">
            <div className="h-5 w-3/4 bg-stout-2 rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-stout-2 rounded animate-pulse" />
          </div>
        </li>
      ))}
    </ul>
  );
}


//Drink Hero
//Old
/*function Pint() {
  return (
    <svg
      className="pint"
      viewBox="0 0 160 260"
      role="img"
      aria-label="A pint of stout with a creamy head"
    >
      <path
        d="M22 20h116l-14 214a14 14 0 0 1-14 13H50a14 14 0 0 1-14-13L22 20z"
        fill="#1b1612"
        stroke="#c9a24a"
        strokeWidth="2"
      />
      <path d="M22 20h116l-2 30H24l-2-30z" fill="#f3ead6" />
      <path d="M24 50h112l-1 14H25l-1-14z" fill="#e4d6b4" />
      <path
        d="M40 90l4 120"
        stroke="#c9a24a"
        strokeOpacity=".18"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}*/

//nEW Animation
function Pint() {
  return (
    <svg
      className="pint animate-pint-enter"
      viewBox="0 0 160 260"
      role="img"
      aria-label="A pint of stout with a creamy head"
    >
      <defs>
        <clipPath id="glassClip">
          <path d="M22 20h116l-14 214a14 14 0 0 1-14 13H50a14 14 0 0 1-14-13L22 20z" />
        </clipPath>
      </defs>

      <g clipPath="url(#glassClip)">
        <rect
          className="animate-stout-rise"
          x="22"
          y="64"
          width="116"
          height="200"
          fill="#1b1612"
          style={{ transformOrigin: "bottom" }}
        />

        <rect
          className="animate-foam-settle"
          x="22"
          y="20"
          width="116"
          height="44"
          fill="#f3ead6"
        />
      </g>

      <path
        d="M22 20h116l-14 214a14 14 0 0 1-14 13H50a14 14 0 0 1-14-13L22 20z"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="2"
      />

      <path
        d="M22 20h116l-2 30H24l-2-30z"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="1.5"
      />

      <path
        d="M40 90l4 120"
        stroke="#c9a24a"
        strokeOpacity=".18"
        strokeWidth="6"
        strokeLinecap="round"
        className="animate-glass-shine"
      />
    </svg>
  );
}

function DrinksError({ retry }: { retry: () => void }) {
  return (
    <div className="py-12 text-center">
      <p className="text-cream mb-4">
        Unable to load beverages.
      </p>

      <button
        type="button"
        onClick={retry}
        className="btn btn-gold"
      >
        Try again
      </button>
    </div>
  );
}


function DrinkCard({ drink }) {
  return (
    <li className="bg-stout border border-stout-2 rounded-[10px] overflow-hidden flex flex-col ">
      <div className="bg-stout-2 place-items-center grid aspect-retro">
        {drink.image_url ? (
          <img className='h-full w-full object-contain' src={drink.image_url} alt={drink.name} loading="lazy" />
        ) : (
          <img src="/favicon.ico" alt={drink.name} loading="lazy" />
        )}
      </div>

      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <div className="flex gap-3 items-start justify-between">
          <h3
            className="text-[1.1rem] line-clamp-1"
          >
            {drink.name}
          </h3>
          {/*<span className={`badge badge-${drink.stock}`}>{STOCK_LABEL[drink.stock]}</span>*/}
        </div>
        {/*<p className="text-cream-dim text-[0.92rem]">
          {drink.category}, {drink.size}
        </p>*/}
        <p
          className="m-[0_12px] text-[1.25rem] font-600 text-gold
        "
        >
          {naira(drink.price_minor_units / 100)}
        </p>
      </div>
    </li>
  );
}

export default function LandingPage({ loaderData }: Route.ComponentProps) {
  const categories = ["All", ...new Set(DRINKS.map((d) => d.category))];
  const [active, setActive] = useState("All");
  const [drinks, setdrinks] = useState(loaderData.beverages);

  function retry(){
    setdrinks(loadBeverages())
  }

  return (
    <div className="bg-bg_black text-cream line-clamp-1.5">
      
  <HomePublicNavbar/>
      <main className="relative mt-0">
        {/* Section 1: Hero */}
        <section className="hero">
          <div className="hero-text">
            <h1>
              Book your drinks.
              <br />
              We'll have them ready.
            </h1>
            <p>
              Choose what you want and how many. No payment online, just pick
              and book.
            </p>
            <div className="hero-cta">
              <a className="btn btn-gold" href="#drinks">
                See available drinks
              </a>
              <a className="btn btn-outline" href="/login">
                Book Now
              </a>
            </div>
          </div>
          <Pint />
        </section>

        {/* Section 2: Available drinks */}
        <section className="relative drinks" id="drinks">
          <div className="drinks-head">
            <h2>Available drinks</h2>
            
            <div className="chips" role="group" aria-label="Filter by category">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip ${active === c ? "chip-active" : ""}`}
                  aria-pressed={active === c}
                  onClick={() => setActive(c)}
                >
                  {c}
                </button>
              ))}
            </div>
        
        
          </div>

  <Suspense fallback={<DrinksSkeleton />}>
            <Await
            resolve={drinks}
                 errorElement={<DrinksError retry={retry} />}
            >
              {drinks => (
                <ul className="grid">
                  {drinks.map((drink) => (
                    <DrinkCard
                      key={drink.drink_id}
                      drink={drink}
                    />
                  ))}
                </ul>
              )}
            </Await>
          </Suspense>
        
          
        </section>
      </main>

      <footer className="footer">
        <p>Enjoy responsibly. For adults aged 18 and over only.</p>
        <p>© {new Date().getFullYear()} Guinness. All rights reserved.</p>
      </footer>
    </div>
  );
}