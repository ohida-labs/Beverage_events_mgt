
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";

type User = {
  user_id: string;
  role: string;
};

type Props = {
  user: User | null;
};

type NavItem = {
  label: string;
  to: string;
};

type RoleNavigation = {
  primary: NavItem[];
  manage?: NavItem[];
  account?: NavItem;
};

// Role-based navigation configuration
const navigationByRole: Record<string, RoleNavigation> = {
  consumer: {
    primary: [
      { label: "Home", to: "/home" },
      { label: "Events", to: "/events" },
      { label: "Create Event", to: "/events/new" },
    ],
    account: { label: "Account", to: "/settings" },
  },

  distribution_staff: {
    primary: [{ label: "Assigned Events", to: "/assigned_events" }],
    account: { label: "Account", to: "/settings" },
  },

  booking_manager: {
    primary: [{ label: "Events", to: "/events" }],
    account: { label: "Account", to: "/settings" },
  },

  admin: {
    primary: [
      { label: "Dashboard", to: "/admin" },
      { label: "Events", to: "/events" },
    ],
    manage: [
      { label: "Users", to: "/admin/users" },
      { label: "Drinks", to: "/admin/beverages" },
    ],
    account: { label: "Account", to: "/settings" },
  },
};

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-2 text-sm transition-colors ${
    isActive
      ? "text-primary font-semibold"
      : "text-gray-600 hover:text-primary dark:text-gray-300"
  }`;

export default function NavigationBar({ user }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);

  const navRef = useRef<HTMLElement>(null);

  const navigation = user
    ? navigationByRole[user.role] ?? { primary: [] }
    : null;

  const closeMenus = () => {
    setMobileOpen(false);
    setManageOpen(false);
  };

  // Close navigation when clicking outside or pressing Escape
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        navRef.current &&
        !navRef.current.contains(event.target as Node)
      ) {
        closeMenus();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      className="relative flex w-full items-center justify-between 
      card px-4 py-3 sm:px-6 lg:px-[10%]"
    >
      {/* Logo */}
      <Link
        to="/"
        onClick={closeMenus}
        className="flex shrink-0 items-center gap-2.5"
      >
        <img
          src="/favicon.ico"
          width={32}
          height={32}
          alt="Guinness"
        />
        <h1 className="font-semibold">Guinness</h1>
      </Link>

      {/* Desktop navigation */}
      <div className="hidden items-center gap-5 md:flex">
        {!user ? (
          <>
            <Link to="/register" className={linkClass({ isActive: false })}>
              Sign Up
            </Link>
            <Link to="/login" className={linkClass({ isActive: false })}>
              Login
            </Link>
          </>
        ) : (
          <>
            {navigation?.primary.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}

            {/* Manage dropdown */}
            {navigation?.manage && navigation.manage.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setManageOpen((prev) => !prev)}
                  aria-expanded={manageOpen}
                  className="flex items-center gap-1 
                  rounded-md px-3 py-2 text-sm text-gray-600 
                  transition-colors hover:text-primary dark:text-gray-300"
                >
                  Manage
                  <span
                    className={`transition-transform ${
                      manageOpen ? "rotate-180" : ""
                    }`}
                  >
                    ⌄
                  </span>
                </button>

                {manageOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 min-w-44
                   rounded-lg border border-gray-200 bg-cream p-2 
                   shadow-lg dark:border-gray-700 dark:bg-neutral-900">
                    {navigation.manage.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end
                        onClick={closeMenus}
                        className={linkClass}
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )}

            {navigation?.account && (
              <NavLink
                to={navigation.account.to}
                end
                className={linkClass}
              >
                {navigation.account.label}
              </NavLink>
            )}
          </>
        )}
      </div>

      {/* Mobile menu toggle */}
      <button
        type="button"
        className="flex items-center justify-center rounded-md p-2 text-xl md:hidden"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={mobileOpen}
        aria-controls="mobile-navigation"
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="absolute left-0 top-full z-50 w-full border-t border-gray-200 bg-cream p-4 shadow-lg dark:border-gray-700 dark:bg-neutral-900 md:hidden"
        >
          {!user ? (
            <div className="flex flex-col gap-1">
              <Link
                to="/register"
                onClick={closeMenus}
                className={linkClass({ isActive: false })}
              >
                Sign Up
              </Link>
              <Link
                to="/login"
                onClick={closeMenus}
                className={linkClass({ isActive: false })}
              >
                Login
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {navigation?.primary.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  onClick={closeMenus}
                  className={linkClass}
                >
                  {item.label}
                </NavLink>
              ))}

              {navigation?.manage &&
                navigation.manage.length > 0 && (
                  <>
                    <div className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Manage
                    </div>

                    {navigation.manage.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end
                        onClick={closeMenus}
                        className={linkClass}
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </>
                )}

              {navigation?.account && (
                <>
                  <div className="my-2 border-t border-gray-200 dark:border-gray-700" />
                  <NavLink
                    to={navigation.account.to}
                    end
                    onClick={closeMenus}
                    className={linkClass}
                  >
                    {navigation.account.label}
                  </NavLink>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

