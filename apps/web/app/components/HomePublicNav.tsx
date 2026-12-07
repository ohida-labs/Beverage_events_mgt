
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

export default function HomePublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        navRef.current &&
        !navRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return <nav ref={navRef} className="sticky top-0 z-20 flex items-center justify-between
      gap-6 border-b border-stout-2 bg-inherit
      px-[clamp(20px,5vw,64px)] py-5"
    >
      
      <Link
        to="/"
        onClick={closeMenu}
        className="flex shrink-0 items-center gap-x-2.5"
      >
        <img src="/favicon.ico" width={32} height={32} alt="Logo" />
        <h1>Guinness</h1>
      </Link>

      {/* Desktop navigation */}
      <nav className="hidden items-center gap-6 md:flex">
        <Link to="/signup" className="btn btn-gold">
          Register
        </Link>

        <Link to="/login" className="btn btn-outline">
          Sign in
        </Link>
      </nav>

      {/* Mobile menu toggle */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="btn btn-outline md:hidden"
        aria-expanded={menuOpen}
        aria-controls="public-mobile-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
      >
        {menuOpen ? "Close" : "Menu"}
      </button>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav
          id="public-mobile-menu"
          className="absolute left-0 top-full z-30 flex w-full
          flex-col gap-y-4 border-b border-stout-2
          bg-inherit px-12 py-6 shadow-lg md:hidden"
        >
          <Link
            to="/signup"
            onClick={closeMenu}
            className="w-fit cursor-pointer border-b-2
            border-b-primary pb-1"
          >
            Register Now
          </Link>

          <Link
            to="/login"
            onClick={closeMenu}
            className="w-fit cursor-pointer border-b-2
            border-b-primary pb-1"
          >
            Sign in
          </Link>
        </nav>
      )}
    </nav>
}
