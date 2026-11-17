import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";

import { navItems } from "../../../../data/Admin/Static";
import {
  getRolePermissions,
  getUserRole,
} from "../../../../services/Auth/AuthService";
import { getCurrentUser as getJwtUser } from "../../../../services/User/CurrentUserService";
import { AuthContext } from "../../../../context/AuthContext";
import "./Sidebar.css";

const ROLE_LABELS = {
  Easyotps_Admin_99: "Administrator",
  Admin: "Administrator",
  Agent: "Agent",
};

const hasPermission = (permission) => {
  if (!permission) return true;
  return getRolePermissions().includes(permission);
};

function formatRole(role) {
  if (!role) return "User";
  return ROLE_LABELS[role] || role;
}

function getInitials(name) {
  if (!name || typeof name !== "string") return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getPendingCount(itemId, counts) {
  if (itemId === "ipReplacementLedger") return counts.unresolvedLedgerCount;
  if (itemId === "contactUs") return counts.unreadContactUsCount;
  if (itemId === "myTasks") return counts.myOpenTaskCount;
  return 0;
}

export default function Sidebar({
  activePage,
  setActivePage,
  isBarClosed,
  onSideBarClosed,
  unresolvedLedgerCount = 0,
  unreadContactUsCount = 0,
  myOpenTaskCount = 0,
}) {
  const navigate = useNavigate();
  const { currentUser, logout } = useContext(AuthContext);

  const [query, setQuery] = useState("");
  const [openSections, setOpenSections] = useState(() =>
    Object.fromEntries(navItems.map((s) => [s.section, true])),
  );

  const jwtUser = useMemo(() => getJwtUser(), []);
  const displayName = currentUser?.name || jwtUser?.name || "User";
  const displayRole = formatRole(getUserRole() || jwtUser?.role);
  const initials = getInitials(displayName);
  const isSearching = query.trim().length > 0;

  const badgeCounts = useMemo(
    () => ({
      unresolvedLedgerCount,
      unreadContactUsCount,
      myOpenTaskCount,
    }),
    [unresolvedLedgerCount, unreadContactUsCount, myOpenTaskCount],
  );

  const visibleSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return navItems
      .map((section) => {
        const items = section.items.filter((item) => {
          if (!hasPermission(item.permission)) return false;
          if (q && !item.label.toLowerCase().includes(q)) return false;
          return true;
        });
        return { ...section, items };
      })
      .filter((section) => section.items.length > 0);
  }, [query]);

  // Keep the section that contains the active page expanded
  useEffect(() => {
    const activeSection = navItems.find((section) =>
      section.items.some((item) => item.id === activePage),
    );
    if (!activeSection) return;
    setOpenSections((prev) =>
      prev[activeSection.section]
        ? prev
        : { ...prev, [activeSection.section]: true },
    );
  }, [activePage]);

  const toggleSection = useCallback((section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  return (
    <aside className={`sidebar ${isBarClosed ? "hidden" : ""}`}>
      <div className="sidebar-logo">
        <Link to="/" className="sidebar-logo-anchor">
          <div className="sidebar-logo-icon">A</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">AdminCore</span>
            <span className="sidebar-logo-tag">Dashboard</span>
          </div>
        </Link>
      </div>

      <div
        className="adm-close"
        aria-label="Close menu"
        onClick={onSideBarClosed}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onSideBarClosed?.();
        }}
      >
        <span className="adm-close-bar" />
        <span className="adm-close-bar" />
        <span className="adm-close-bar" />
      </div>

      <div className="sidebar-search">
        <SearchIcon className="sidebar-search-icon" fontSize="small" />
        <input
          type="search"
          className="sidebar-search-input"
          placeholder="Search menu…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search sidebar"
        />
        {query ? (
          <button
            type="button"
            className="sidebar-search-clear"
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            <CloseIcon fontSize="inherit" />
          </button>
        ) : null}
      </div>

      <nav className="sidebar-nav" aria-label="Admin">
        {visibleSections.length === 0 ? (
          <p className="sidebar-empty">No matching pages</p>
        ) : (
          visibleSections.map((section) => {
            const isOpen =
              isSearching || openSections[section.section] !== false;

            return (
              <div key={section.section} className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-toggle"
                  onClick={() => !isSearching && toggleSection(section.section)}
                  aria-expanded={isOpen}
                  disabled={isSearching}
                >
                  <span className="nav-section-label">{section.section}</span>
                  <ExpandMoreIcon
                    className={`sidebar-section-chevron ${isOpen ? "open" : ""}`}
                    fontSize="small"
                  />
                </button>

                {isOpen ? (
                  <div className="sidebar-section-items">
                    {section.items.map((item) => {
                      const pendingCount = getPendingCount(item.id, badgeCounts);
                      const showPendingBadge = pendingCount > 0;

                      return (
                        <Link key={item.id} to={item.url}>
                          <span
                            className={`nav-item ${
                              activePage === item.id ? "active" : ""
                            } ${showPendingBadge ? "nav-item--pending" : ""}`}
                            onClick={() => setActivePage(item.id)}
                          >
                            <span className="nav-item-icon">{item.icon}</span>
                            <span className="nav-item-label">{item.label}</span>

                            {showPendingBadge ? (
                              <span
                                className="nav-item-badge nav-item-badge--pending"
                                title={`${pendingCount} pending`}
                              >
                                {pendingCount > 99 ? "99+" : pendingCount}
                              </span>
                            ) : null}

                            {!showPendingBadge && item.badge ? (
                              <span className="nav-item-badge">{item.badge}</span>
                            ) : null}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name" title={displayName}>
              {displayName}
            </p>
            <p className="sidebar-user-role">{displayRole}</p>
          </div>
        </div>
        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
        >
          <LogoutIcon fontSize="small" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
