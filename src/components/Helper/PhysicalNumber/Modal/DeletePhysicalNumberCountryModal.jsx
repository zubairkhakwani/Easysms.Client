import "../../ContactUs/Modal/ToggleMessageReadModal.css";

export default function DeletePhysicalNumberCountryModal({
  country,
  isLoading,
  onClose,
  onConfirm,
}) {
  const name = country?.countryName || "this country";
  const code = country?.code || "";

  return (
    <div className="cm-overlay" onClick={onClose}>
      <div className="cm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cm-icon-wrap warning">
          <span className="cm-icon">🗑️</span>
        </div>

        <h2 className="cm-title">
          Delete <span className="accent-orange">{name}</span>?
        </h2>
        <p className="cm-sub">
          This removes <strong>{code}</strong> from the list of countries you
          sell. You can only delete a country if it has no physical numbers in
          stock.
        </p>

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
            className="cm-btn warning"
            onClick={onConfirm}
            disabled={isLoading}
            type="button"
          >
            {isLoading ? <span className="cm-spinner" /> : "Delete country"}
          </button>
        </div>
      </div>
    </div>
  );
}
