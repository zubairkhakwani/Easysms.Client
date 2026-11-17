//React
import { useEffect, useState } from "react";

//Services
import { getProvidersInfo } from "../../../../services/Provider/ProviderService";
import { getDasboardOverview } from "../../../../services/Dashboard/DashboardService";

//Helper
import { FormatterHelper } from "../../../../helper/FormatterHelper";
import { getAdminProviderLabel } from "../../../../helper/UtilityHelper";
import { getRolePermissions } from "../../../../services/Auth/AuthService";
import { Permissions } from "../../../../data/Admin/Static";

//Toaster
import { errorToast } from "../../../../helper/Toaster";

//Components
import StatCard from "../StatCard/StatCard";

//Css
import "./Overview.css";

function toDateString(d) {
  return d.toISOString().slice(0, 10);
}

function getBalanceLevel(bal) {
  if (bal < 1000) return "low";
  if (bal < 10000) return "medium";
  return "";
}

const toDS = (d) => d.toISOString().slice(0, 10);
const today = new Date();
const twoWeeks = new Date(
  today.getFullYear(),
  today.getMonth(),
  today.getDate() - 14,
);

export default function Overview() {
  const canViewFinancials = getRolePermissions().includes(
    Permissions.ViewOverviewFinancials,
  );

  //Providers overview
  const [overview, setOverView] = useState([]);

  //Provider Balances
  const [balances, setBalances] = useState([]);

  //Loading
  const [isOverviewLoading, setIsOverviewLoading] = useState(false);

  //Filters
  const [startDate, setStartDate] = useState(toDS(twoWeeks));
  const [endDate, setEndDate] = useState(toDS(today));

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState(
    FormatterHelper.formatDateToLocal(new Date()),
  );

  //Providers Info
  async function getProvidersData() {
    try {
      let response = await getProvidersInfo();
      if (response.isSuccess) {
        const allProviders = [
          ...(response.data.tempNumberProviders ?? []),
          ...(response.data.proxyProviders ?? []),
        ];

        setBalances(allProviders);
      }
    } catch {
      errorToast("Failed to load providers data");
    }
  }

  async function getDashboardOverviewData() {
    setIsOverviewLoading(true);
    try {
      let response = await getDasboardOverview({ startDate, endDate });
      if (response.isSuccess) {
        setOverView(response.data);
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to load dasboard overview");
    } finally {
      setIsOverviewLoading(false);
    }
  }

  useEffect(() => {
    getProvidersData();
  }, []);

  useEffect(() => {
    getDashboardOverviewData();
  }, []);

  const handleApply = () => {
    getDashboardOverviewData();
  };

  const handleReset = () => {
    setStartDate(toDS(twoWeeks));
    setEndDate(toDS(today));
  };

  const handleGetLatest = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await getProvidersData();
    setLastSynced(FormatterHelper.formatDateToLocal(new Date()));
    setIsRefreshing(false);
  };
  const totalBalance = (balances ?? [])
    .filter((b) => !b.isPhysicalNumber)
    .reduce((s, b) => s + (b.balance ?? 0), 0);

  const activeCount = balances?.filter((b) => b.status === "Online").length;
  const lowBalCount = balances?.filter((b) => (b.balance ?? 0) < 10).length;

  return (
    <div className="overview-page">
      <div className="filters-bar">
        <span className="filters-label">🔍 Filters</span>
        <div className="filter-divider" />
        <div className="filters-group">
          <div className="filter-field">
            <label>From Date</label>
            <input
              type="date"
              className="filter-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate}
            />
          </div>
          <div className="filter-field">
            <label>To Date</label>
            <input
              type="date"
              className="filter-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              max={toDateString(today)}
            />
          </div>
        </div>
        <div className="filter-actions">
          <button className="filter-reset-btn" onClick={handleReset}>
            Reset
          </button>
          <button
            className="ph-apply-btn"
            onClick={handleApply}
            disabled={isOverviewLoading}
          >
            {isOverviewLoading ? (
              <>
                <span
                  className="btn-spinner"
                  style={{
                    width: 13,
                    height: 13,
                    borderTopColor: "#000",
                    borderColor: "rgba(0,0,0,0.25)",
                  }}
                />{" "}
                Fetching…
              </>
            ) : (
              "✦ Apply"
            )}
          </button>
        </div>
      </div>

      {canViewFinancials && (
        <>
          <div>
            <div className="section-header">
              <span className="section-header-title">
                Overall Proxies Breakdown
              </span>
            </div>
            <div
              className={`stats-grid${isOverviewLoading ? " refreshing" : ""}`}
              style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
            >
              <StatCard
                label="Total Sold"
                value={FormatterHelper.formatNumber(
                  overview?.totalProxiesSold ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Revenue"
                value={FormatterHelper.formatCurrency(
                  overview?.totalProxiesRevenue ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Cost"
                value={FormatterHelper.formatCurrency(
                  overview?.totalProxiesCost ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Profit"
                value={FormatterHelper.formatCurrency(
                  overview?.totalProxiesRevenue
                    ? overview.totalProxiesRevenue - overview.totalProxiesCost
                    : 0,
                )}
                trendUp={true}
                accent="accent-purple"
              />
            </div>
          </div>

          <div>
            <div className="section-header">
              <span className="section-header-title">
                Overall Temp mails Breakdown
              </span>
            </div>
            <div
              className={`stats-grid${isOverviewLoading ? " refreshing" : ""}`}
              style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
            >
              <StatCard
                label="Total Sold"
                value={FormatterHelper.formatNumber(
                  overview?.totalTempMailSold ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Revenue"
                value={FormatterHelper.formatCurrency(
                  overview?.totalTempMailRevenue ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Cost"
                value={FormatterHelper.formatCurrency(
                  overview?.totalTempMailCost ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Profit"
                value={FormatterHelper.formatCurrency(
                  overview?.totalTempMailRevenue
                    ? overview.totalTempMailRevenue -
                        overview?.totalTempMailCost
                    : 0,
                )}
                trendUp={true}
                accent="accent-purple"
              />
            </div>
          </div>

          <div>
            <div className="section-header">
              <span className="section-header-title">
                Overall Accounts Breakdown
              </span>
            </div>
            <div
              className={`stats-grid${isOverviewLoading ? " refreshing" : ""}`}
              style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
            >
              <StatCard
                label="Total Sold"
                value={FormatterHelper.formatNumber(
                  overview?.totalAccountSold ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Revenue"
                value={FormatterHelper.formatCurrency(
                  overview?.totalAccountRevenue ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Cost"
                value={FormatterHelper.formatCurrency(
                  overview?.totalAccountCost ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Profit"
                value={FormatterHelper.formatCurrency(
                  overview?.totalAccountRevenue
                    ? overview.totalAccountRevenue - overview?.totalAccountCost
                    : 0,
                )}
                trendUp={true}
                accent="accent-purple"
              />
            </div>
          </div>

          <div>
            <div className="section-header">
              <span className="section-header-title">
                Overall Temp Numbers Breakdown
              </span>
            </div>
            <div
              className={`stats-grid${isOverviewLoading ? " refreshing" : ""}`}
              style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
            >
              <StatCard
                label="Total Sold"
                value={FormatterHelper.formatNumber(
                  overview?.totalTempNumberSold ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Revenue"
                value={FormatterHelper.formatCurrency(
                  overview?.totalTempNumberRevenue ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Cost"
                value={FormatterHelper.formatCurrency(
                  overview?.totalTempNumberCost ?? 0,
                )}
                accent="accent-purple"
              />
              <StatCard
                label="Total Profit"
                value={FormatterHelper.formatCurrency(
                  overview?.totalTempNumberRevenue
                    ? overview.totalTempNumberRevenue -
                        overview?.totalTempNumberCost
                    : 0,
                )}
                trendUp={true}
                accent="accent-purple"
              />
            </div>
          </div>

          {overview?.providersOverview?.map((o, i) => (
            <div key={i + 1}>
              <div className="section-header">
                <span className="section-header-title">
                  {" "}
                  {o.provider} Breakdown
                </span>
              </div>
              <div
                className={`stats-grid${isOverviewLoading ? " refreshing" : ""}`}
                style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
              >
                <StatCard
                  label="Total Sold"
                  value={FormatterHelper.formatNumber(o.overview.totalSold)}
                  accent="accent-purple"
                />
                <StatCard
                  label="Total Revenue"
                  value={FormatterHelper.formatCurrency(
                    o.overview.totalRevenue,
                  )}
                  trendUp={o.overview.totalRevenue > o.overview.totalCost}
                  accent="accent-purple"
                />
                <StatCard
                  label="Total Cost"
                  value={FormatterHelper.formatCurrency(o.overview.totalCost)}
                  trendUp={o.overview.totalRevenue < o.overview.totalCost}
                  accent="accent-purple"
                />
                <StatCard
                  label="Total Profit"
                  value={FormatterHelper.formatCurrency(
                    o.overview.totalRevenue - o.overview.totalCost,
                  )}
                  accent="accent-purple"
                />
              </div>
            </div>
          ))}
        </>
      )}

      {/* ── Provider Balances — independent of filters ── */}
      <div className="balances-section">
        <div className="balances-header">
          <div className="balances-header-left">
            <div className="balances-title-row">
              <span className="balances-title">Provider Balances</span>
              <span className="balances-count-pill">
                {balances?.length} Providers
              </span>
            </div>
            <span className="balances-subtitle">
              Live wallet balances · not affected by date filters
              {lastSynced && (
                <span className="last-synced"> · Synced {lastSynced}</span>
              )}
            </span>
          </div>
          <button
            className={`get-latest-btn${isRefreshing ? " loading" : ""}`}
            onClick={handleGetLatest}
          >
            <span className="get-latest-icon">↻</span>
            {isRefreshing ? "Fetching…" : "Get Latest"}
          </button>
        </div>

        <div className="balances-summary">
          <div className="balance-summary-card">
            <div className="balance-summary-icon">◈</div>
            <div className="balance-summary-info">
              <span className="balance-summary-value">{balances?.length}</span>
              <span className="balance-summary-label">Total Providers</span>
            </div>
          </div>
          <div className="balance-summary-card">
            <div className="balance-summary-icon">⊛</div>
            <div className="balance-summary-info">
              <span className="balance-summary-value">
                {FormatterHelper.formatCurrency(totalBalance)}
              </span>
              <span className="balance-summary-label">Combined Balance</span>
            </div>
          </div>
          <div className="balance-summary-card">
            <div className="balance-summary-icon">◉</div>
            <div className="balance-summary-info">
              <span className="balance-summary-value">
                {activeCount} active
                {lowBalCount > 0 && (
                  <span
                    style={{
                      color: "var(--error)",
                      marginLeft: 8,
                      fontSize: "0.75rem",
                    }}
                  >
                    · {lowBalCount} low
                  </span>
                )}
              </span>
              <span className="balance-summary-label">Provider Status</span>
            </div>
          </div>
        </div>

        <div className="balances-grid">
          {balances?.map((b, i) => {
            const providerLabel = getAdminProviderLabel(b);
            return (
            <div
              key={i}
              className={`balance-card${isRefreshing ? " refreshing" : ""}`}
              style={{ animationDelay: `${i * 55}ms` }}
            >
              <div className="balance-card-shimmer" />

              {/* Top row: avatar + Active badge */}
              <div className="balance-card-top">
                <div
                  className="balance-provider-avatar-img"
                  style={{ borderColor: b.color + "44" }}
                >
                  <img
                    src={b.avatar}
                    alt={providerLabel}
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                  <div
                    className="balance-provider-avatar-fallback"
                    style={{ background: b.color + "22", color: b.color }}
                  >
                    {providerLabel?.slice(0, 2).toUpperCase()}
                  </div>
                </div>
                <span className={`balance-status-dot ${b.status}`}>
                  {b.status}
                </span>
              </div>

              {/* Body: name, message, balance */}
              <div className="balance-card-body">
                <p className="balance-provider-name">{providerLabel}</p>
                <p className="balance-message">{b.message}</p>
                <p className={`balance-amount ${getBalanceLevel(b.balance)}`}>
                  {b.balance}
                </p>
              </div>

              {/* Footer: ID tag */}
              <div className="balance-footer">
                <span className="balance-id-tag">ID #{b.id}</span>
                <span
                  className={`balance-level-tag ${getBalanceLevel(b.balance) || "normal"}`}
                >
                  {b.balance < 1000
                    ? "Low"
                    : b.balance < 10000
                      ? "Medium"
                      : "Healthy"}
                </span>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
