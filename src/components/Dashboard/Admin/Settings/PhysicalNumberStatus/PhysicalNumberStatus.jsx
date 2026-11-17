//React
import { useEffect, useState } from "react";

//Services
import {
  getPhysicalNumberStatus,
  configurePhysicalNumberStatus,
  addPhysicalNumberCountry,
  updatePhysicalNumberCountry,
  deletePhysicalNumberCountry,
} from "../../../../../services/Provider/ProviderService";

//Helper
import { errorToast, successTaost } from "../../../../../helper/Toaster";
import { FormatterHelper } from "../../../../../helper/FormatterHelper";
import { modalKeys } from "../../../../../data/Static";

//Modals
import UpsertPhysicalNumberCountryModal from "../../../../Helper/PhysicalNumber/Modal/UpsertPhysicalNumberCountryModal";
import DeletePhysicalNumberCountryModal from "../../../../Helper/PhysicalNumber/Modal/DeletePhysicalNumberCountryModal";

//Css
import "./PhysicalNumberStatus.css";

const COUNTRY_FLAGS = {
  USA: "🇺🇸",
  CAN: "🇨🇦",
  GBR: "🇬🇧",
  "USA VIRTUAL": "🇺🇸",
};

function Toggle({ checked, onChange, size, disabled }) {
  return (
    <button
      type="button"
      className={`pns-toggle ${checked ? "pns-toggle--on" : ""} ${
        size === "lg" ? "pns-toggle--lg" : ""
      }`}
      onClick={onChange}
      disabled={disabled}
      aria-pressed={checked}
    >
      <span className="pns-toggle-knob" />
    </button>
  );
}

export default function PhysicalNumberStatus() {
  const [premiumLinksActive, setPremiumLinksActive] = useState(false);
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingMaster, setIsSavingMaster] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modal, setModal] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(null);

  function applyStatus(data) {
    setPremiumLinksActive(data?.premiumNumberLinksActive ?? false);
    setCountries(
      (data?.countries ?? []).map((c) => ({
        ...c,
        sellingPrice: Number(c.sellingPrice ?? 0),
      })),
    );
  }

  async function loadStatus() {
    setIsLoading(true);
    try {
      const response = await getPhysicalNumberStatus();
      if (response.isSuccess) {
        applyStatus(response.data);
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to load physical number countries.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadStatus();
  }, []);

  function openAdd() {
    setSelectedCountry(null);
    setModal(modalKeys.physicalNumberCountryUpsert);
  }

  function openEdit(country) {
    setSelectedCountry(country);
    setModal(modalKeys.physicalNumberCountryUpsert);
  }

  function openDelete(country) {
    setSelectedCountry(country);
    setModal(modalKeys.physicalNumberCountryDelete);
  }

  function closeModal() {
    setModal("");
    setSelectedCountry(null);
  }

  async function handleMasterToggle() {
    const next = !premiumLinksActive;
    setIsSavingMaster(true);
    try {
      const response = await configurePhysicalNumberStatus({
        premiumNumberLinksActive: next,
        countries: countries.map((c) => ({
          id: c.id,
          physicalLinksActive: c.physicalLinksActive,
          sellingPrice: Number(c.sellingPrice),
        })),
      });
      if (response.isSuccess) {
        successTaost(
          next
            ? "Physical number links are now available."
            : "Physical number links are paused.",
        );
        applyStatus(response.data);
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to update physical number links.");
    } finally {
      setIsSavingMaster(false);
    }
  }

  async function handleUpsertConfirm(payload) {
    setIsSubmitting(true);
    try {
      const isEdit = Boolean(selectedCountry?.id);
      const response = isEdit
        ? await updatePhysicalNumberCountry({
            ...payload,
            id: selectedCountry.id,
          })
        : await addPhysicalNumberCountry(payload);

      if (response.isSuccess) {
        successTaost(response.message);
        applyStatus(response.data);
        closeModal();
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast(
        selectedCountry
          ? "Failed to update country."
          : "Failed to add country.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!selectedCountry?.id) return;
    setIsSubmitting(true);
    try {
      const response = await deletePhysicalNumberCountry(selectedCountry.id);
      if (response.isSuccess) {
        successTaost(response.message);
        applyStatus(response.data);
        closeModal();
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to delete country.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const activeCount = countries.filter((c) => c.physicalLinksActive).length;

  return (
    <div className="pns-page">
      <div className="pns-panel">
        <div className="pns-panel-header">
          <div>
            <h2 className="pns-title">Physical Number Countries</h2>
            <p className="pns-sub">
              Choose which countries you sell physical numbers for, set the
              customer price for each one, and turn countries on or off.
            </p>
          </div>
          <button
            type="button"
            className="pns-save-btn pns-save-btn--dirty"
            onClick={openAdd}
            disabled={isLoading}
          >
            Add country
          </button>
        </div>

        {isLoading ? (
          <div className="pns-state-row">
            <div className="ph-spinner" />
            <span className="pns-state-text">Loading countries…</span>
          </div>
        ) : (
          <>
            <div
              className={`pns-hero ${
                premiumLinksActive ? "pns-hero--on" : "pns-hero--off"
              }`}
            >
              <div className="pns-hero-icon">
                <i
                  className={`fa-solid ${
                    premiumLinksActive ? "fa-bolt" : "fa-pause"
                  }`}
                />
              </div>
              <div className="pns-hero-info">
                <div className="pns-hero-titles">
                  <span className="pns-hero-title">Physical number links</span>
                  <span
                    className={`pns-hero-status ${
                      premiumLinksActive
                        ? "pns-hero-status--on"
                        : "pns-hero-status--off"
                    }`}
                  >
                    {premiumLinksActive ? "On" : "Paused"}
                  </span>
                </div>
                <span className="pns-hero-desc">
                  {premiumLinksActive
                    ? "Customers can buy numbers with a link in countries that are turned on."
                    : "Number-with-link purchases are paused for every country."}
                </span>
              </div>
              <Toggle
                size="lg"
                checked={premiumLinksActive}
                disabled={isSavingMaster}
                onChange={handleMasterToggle}
              />
            </div>

            <div className="pns-countries-head">
              <span className="pns-section-label">Countries</span>
              <span className="pns-summary-chip">
                {activeCount} of {countries.length} available
              </span>
            </div>

            {countries.length === 0 ? (
              <div className="pns-empty">
                <div className="pns-empty-title">No countries yet</div>
                <p className="pns-empty-text">
                  Add the first country to start selling physical numbers there.
                </p>
                <button
                  type="button"
                  className="pns-save-btn pns-save-btn--dirty"
                  onClick={openAdd}
                >
                  Add country
                </button>
              </div>
            ) : (
              <div className="pns-country-grid">
                {countries.map((c) => (
                  <div
                    className={`pns-country-card ${
                      c.physicalLinksActive
                        ? "pns-country-card--on"
                        : "pns-country-card--off"
                    }`}
                    key={c.id}
                  >
                    <div className="pns-country-top">
                      <span className="pns-country-flag">
                        {COUNTRY_FLAGS[c.code] ?? "🏳️"}
                      </span>
                      <span
                        className={`pns-country-pill ${
                          c.physicalLinksActive
                            ? "pns-country-pill--on"
                            : "pns-country-pill--off"
                        }`}
                      >
                        {c.physicalLinksActive ? "Available" : "Hidden"}
                      </span>
                    </div>

                    <span className="pns-country-name">{c.countryName}</span>
                    <span className="pns-country-code">{c.code}</span>

                    <div className="pns-meta">
                      <div className="pns-meta-item">
                        <span className="pns-meta-label">Customer price</span>
                        <span className="pns-meta-value">
                          {FormatterHelper.formatCurrency(c.sellingPrice)}
                        </span>
                      </div>
                      <div className="pns-meta-item">
                        <span className="pns-meta-label">Dial code</span>
                        <span className="pns-meta-value">+{c.phoneCode}</span>
                      </div>
                    </div>

                    <div className="pns-country-actions">
                      <button
                        type="button"
                        className="pns-action-btn"
                        onClick={() => openEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="pns-action-btn pns-action-btn--danger"
                        onClick={() => openDelete(c)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {modal === modalKeys.physicalNumberCountryUpsert && (
        <UpsertPhysicalNumberCountryModal
          country={selectedCountry}
          isLoading={isSubmitting}
          onClose={closeModal}
          onConfirm={handleUpsertConfirm}
        />
      )}

      {modal === modalKeys.physicalNumberCountryDelete && (
        <DeletePhysicalNumberCountryModal
          country={selectedCountry}
          isLoading={isSubmitting}
          onClose={closeModal}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}
