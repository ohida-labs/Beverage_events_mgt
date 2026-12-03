import { useState } from "react";
import { data, Link } from "react-router";
import type { Route } from "./+types/landingpage";

//Load all beverages HERE!
export async function loader() {
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/beverages`);
  const result = await response.json();
  if (!response.ok || !result.status) {
    throw data(
      {
        error: result.error?.message || "Failed to load your drinks.",
      },
      { status: response.status },
    );
  }

  return {
    beverages: result.data as { drink_id: string,
       name: string,
        image_url?: string, 
        price_minor_units: number,
         is_available: boolean }[] ?? []
  };
}

const DRINKS = [
  { id: 1, name: "Guinness Foreign Extra Stout", category: "Stout", size: "600ml", price: 1500, stock: "in_stock", image: "" },
  { id: 2, name: "Guinness Smooth", category: "Stout", size: "450ml", price: 1300, stock: "in_stock", image: "" },
  { id: 3, name: "Harp Lager", category: "Lager", size: "600ml", price: 1200, stock: "low_stock", image: "" },
  { id: 4, name: "Satzenbrau", category: "Lager", size: "600ml", price: 1200, stock: "in_stock", image: "" },
  { id: 5, name: "Malta Guinness", category: "Malt", size: "330ml", price: 700, stock: "in_stock", image: "" },
  { id: 6, name: "Smirnoff Ice", category: "Ready to drink", size: "275ml", price: 900, stock: "out_of_stock", image: "" },
];

//const STOCK_LABEL = {
 // in_stock: "In stock",
 // out_of_stock: "Out of stock",
//};

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

function Pint() {
  return (
    <svg className="pint" viewBox="0 0 160 260" role="img" aria-label="A pint of stout with a creamy head">
      <path d="M22 20h116l-14 214a14 14 0 0 1-14 13H50a14 14 0 0 1-14-13L22 20z" fill="#1b1612" stroke="#c9a24a" strokeWidth="2" />
      <path d="M22 20h116l-2 30H24l-2-30z" fill="#f3ead6" />
      <path d="M24 50h112l-1 14H25l-1-14z" fill="#e4d6b4" />
      <path d="M40 90l4 120" stroke="#c9a24a" strokeOpacity=".18" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

function DrinkCard({ drink }) {
  return (
    <li className="card">
      <div className="card-img">
        {drink.image_url ? (
          <img src={drink.image_url} alt={drink.name} loading="lazy" />
        ) : (
          <span className="card-img-empty">No image</span>
        )}
      </div>

      <div className="card-body">
        <div className="card-top">
          <h3>{drink.name}</h3>
          {/*<span className={`badge badge-${drink.stock}`}>{STOCK_LABEL[drink.stock]}</span>*/}
        </div>
        {/*<p className="card-meta">{drink.category}, {drink.size}</p>*/}
        <p className="card-price">{naira(drink.price_minor_units / 100)}</p>
      </div>
    </li>
  );
}

export default function LandingPage({ loaderData }: Route.ComponentProps) {
  const categories = ["All", ...new Set(DRINKS.map((d) => d.category))];
  const [active, setActive] = useState("All");
  const drinks = loaderData.beverages;
  //const visible = active === "All" ? DRINKS : DRINKS.filter((d) => d.category === active);
  
  return (
    <div className="landing">
      <header className="nav">
        <Link to="/" className="flex items-center gap-x-2.5">
          <img src="/favicon.ico" width={32} height={32} alt="Logo" />
          <h1>Guinness</h1>
        </Link>
        <nav>
          <a href="#drinks">Drinks</a>
          <a className="btn btn-outline" href="/login">Sign in</a>
        </nav>
      </header>

      <main>
        {/* Section 1: Hero */}
        <section className="hero">
          <div className="hero-text">
            <h1>Book your drinks.<br />We'll have them ready.</h1>
            <p>Choose what you want and how many. No payment online, just pick and book.</p>
            <div className="hero-cta">
              <a className="btn btn-gold" href="#drinks">See available drinks</a>
              <a className="btn btn-outline" href="/login">Book Now</a>
            </div>
          </div>
          <Pint />
        </section>

        {/* Section 2: Available drinks */}
        <section className="relative drinks" id="drinks">
          <div className="drinks-head  sticky top-20 bg-[#0d0a08] py-4">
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

          <ul className="grid">
            {drinks.map((d) => (
              <DrinkCard key={d.drink_id} drink={d} />
            ))}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <p>Enjoy responsibly. For adults aged 18 and over only.</p>
        <p>© {new Date().getFullYear()} Guinness. All rights reserved.</p>
      </footer>
    </div>
  );
}