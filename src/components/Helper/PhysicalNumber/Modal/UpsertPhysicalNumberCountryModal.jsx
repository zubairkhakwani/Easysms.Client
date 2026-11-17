import { useState } from "react";
import "../../ContactUs/Modal/ToggleMessageReadModal.css";
import "./UpsertPhysicalNumberCountryModal.css";

export default function UpsertPhysicalNumberCountryModal({
  country,
  isLoading,
  onClose,
  onConfirm,
}) {
  const isEdit = Boolean(country?.id);

  const [form, setForm] = useState({
    code: country?.code ?? "",
    name: country?.countryName ?? "",
    phoneCode: country?.phoneCode != null ? String(country.phoneCode) : "1",
    nationalNumberLength:
      country?.nationalNumberLength != null
        ? String(country.nationalNumberLength)
        : "10",
    sellingPrice:
      country?.sellingPrice != null ? String(country.sellingPrice) : "0.09",
    isActive: country?.physicalLinksActive ?? true,
  });

  const [error, setError] = useState("");

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError("");
  }

  function handleSubmit() {
    const code = form.code.trim().toUpperCase();
    const name = form.name.trim();
    const phoneCode = Number(form.phoneCode);
    const nationalNumberLength = Number(form.nationalNumberLength);
    const sellingPrice = Number(form.sellingPrice);

    if (!code || !name) {
      setError("Code and name are required.");
      return;
    }
    if (!Number.isFinite(phoneCode) || phoneCode <= 0) {
      setError("Enter a valid phone code.");
      return;
    }
    if (!Number.isFinite(nationalNumberLength) || nationalNumberLength <= 0) {
      setError("Enter a valid national number length.");
      return;
    }
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      setError("Selling price must be greater than zero.");
      return;
    }

    onConfirm({
      code,
      name,
      phoneCode,
      nationalNumberLength,
      sellingPrice,
      isActive: form.isActive,
    });
  }

  return (
    <div className="cm-overlay" onClick={onClose}>
      <div
        className="cm-modal pnc-upsert-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`cm-icon-wrap ${isEdit ? "success" : "read"}`}>
          <span className="cm-icon">{isEdit ? "✏️" : "🌍"}</span>
        </div>

        <h2 className="cm-title">
          {isEdit ? "Edit country" : "Add country"}
        </h2>
        <p className="cm-sub">
          {isEdit
            ? "Update the display name, dialing details, selling price, or availability."
            : "Add a country you sell physical numbers for, and set what customers pay."}
        </p>

        <div className="pnc-form">
          <label className="pnc-label">
            Country code
            <input
              className="pnc-input"
              value={form.code}
              onChange={(e) => setField("code", e.target.value)}
              placeholder="e.g. USA"
              disabled={isEdit || isLoading}
              autoFocus={!isEdit}
            />
          </label>

          <label className="pnc-label">
            Country name
            <input
              className="pnc-input"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder="e.g. United States"
              disabled={isLoading}
              autoFocus={isEdit}
            />
          </label>

          <div className="pnc-row">
            <label className="pnc-label">
              Phone code
              <input
                className="pnc-input"
                type="number"
                value={form.phoneCode}
                onChange={(e) => setField("phoneCode", e.target.value)}
                disabled={isLoading}
              />
            </label>
            <label className="pnc-label">
              Number length
              <input
                className="pnc-input"
                type="number"
                value={form.nationalNumberLength}
                onChange={(e) =>
                  setField("nationalNumberLength", e.target.value)
                }
                disabled={isLoading}
              />
            </label>
          </div>

          <label className="pnc-label">
            Selling price (USD)
            <input
              className="pnc-input"
              type="number"
              step="0.01"
              min="0.01"
              value={form.sellingPrice}
              onChange={(e) => setField("sellingPrice", e.target.value)}
              disabled={isLoading}
            />
          </label>

          <label className="pnc-check">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setField("isActive", e.target.checked)}
              disabled={isLoading}
            />
            <span>Available for purchase (physical links)</span>
          </label>

          {error && <p className="pnc-error">{error}</p>}
        </div>

        <div className="cm-actions">
          <button
            className="cm-btn ghost"
            onClick={onClose}
            disabled={isLoading}
            type="button"
          >
            Cancel
          </button>
          <button
            className="cm-btn success"
            onClick={handleSubmit}
            disabled={isLoading}
            type="button"
          >
            {isLoading ? (
              <span className="cm-spinner" />
            ) : isEdit ? (
              "Save changes"
            ) : (
              "Add country"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
