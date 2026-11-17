//React
import { useState } from "react";
import { useNavigate } from "react-router-dom";

//Service
import { submit } from "../../../services/ContactUs/ContactUsService";

//Toaster
import { successTaost, errorToast } from "../../../helper/Toaster";

//Static
import { ContactUsSubjects } from "../../../data/Static";

//Css
import "./ContactUs.css";
import SearchableSelect from "../../Shared/SearchableSelect/SearchableSelect";
import TurnstileWidget from "../../Shared/Turnstile/TurnstileWidget";

function validate(fields) {
  const errors = {};
  if (!fields.firstName.trim()) errors.firstName = "First name is required";
  if (!fields.lastName.trim()) errors.lastName = "Last name is required";
  if (!fields.email.trim()) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = "Enter a valid email address";
  }
  if (!fields.subject) errors.subject = "Please select a subject";
  if (!fields.message.trim()) {
    errors.message = "Message is required";
  } else if (fields.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters";
  }

  if (
    fields.whatsappNumber.trim() &&
    !/^\+?[\d\s\-().]{7,15}$/.test(fields.whatsappNumber)
  ) {
    errors.whatsappNumber = "Enter a valid phone number.";
  }

  return errors;
}

export default function ContactUs() {
  var navigate = useNavigate();
  const [fields, setFields] = useState({
    firstName: "",
    lastName: "",
    email: "",
    whatsappNumber: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async () => {
    const validationErrors = validate(fields);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (!captchaToken) {
      errorToast("Please complete the captcha verification.");
      return;
    }
    setLoading(true);
    try {
      var response = await submit({ ...fields, captchaToken });

      if (response.isSuccess) {
        successTaost(response.message);
        setFields({
          firstName: "",
          lastName: "",
          email: "",
          whatsappNumber: "",
          subject: "",
          message: "",
        });
        setCaptchaToken(null);
        setCaptchaReset((n) => n + 1);
        navigate("/thankyou");
      } else {
        errorToast(response.message);
        setCaptchaToken(null);
        setCaptchaReset((n) => n + 1);
      }
    } catch {
      errorToast("Failed to submit form, please try later.");
      setCaptchaToken(null);
      setCaptchaReset((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cf-page" id="contact-us">
      <div className="cf-wrapper">
        {/* Header */}
        <div className="cf-header">
          <h1 className="cf-title">
            Get in <span>touch</span>
          </h1>
          <p className="cf-subtitle">
            Have a question or need help? Fill out the form and we'll get back
            to you within 24 hours.
          </p>
        </div>

        {/* Card */}
        <div className="cf-card">
          <>
            {/* Name row */}
            <div className="cf-row">
              <div className="cf-field">
                <label className="cf-label">
                  First Name <span className="cf-label-required">*</span>
                </label>
                <div className="cf-input-wrap">
                  <span className="cf-input-icon">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    className={`cf-input${errors.firstName ? " error" : ""}`}
                    type="text"
                    name="firstName"
                    placeholder="John"
                    value={fields.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                  />
                </div>
                {errors.firstName && (
                  <span className="cf-error-msg">⚠ {errors.firstName}</span>
                )}
              </div>

              <div className="cf-field">
                <label className="cf-label">
                  Last Name <span className="cf-label-required">*</span>
                </label>
                <div className="cf-input-wrap">
                  <span className="cf-input-icon">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    className={`cf-input${errors.lastName ? " error" : ""}`}
                    type="text"
                    name="lastName"
                    placeholder="Doe"
                    value={fields.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                  />
                </div>
                {errors.lastName && (
                  <span className="cf-error-msg">⚠ {errors.lastName}</span>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="cf-field">
              <label className="cf-label">
                Email Address <span className="cf-label-required">*</span>
              </label>
              <div className="cf-input-wrap">
                <span className="cf-input-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M2 7l10 7 10-7" />
                  </svg>
                </span>
                <input
                  className={`cf-input${errors.email ? " error" : ""}`}
                  type="email"
                  name="email"
                  placeholder="john@example.com"
                  value={fields.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <span className="cf-error-msg">⚠ {errors.email}</span>
              )}
            </div>

            {/* Whatsapp Number */}
            <div className="cf-field">
              <label className="cf-label">Whatsapp Number</label>
              <div className="cf-input-wrap">
                <span className="cf-input-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012 .82h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7a2 2 0 011.72 2.03z" />
                  </svg>
                </span>
                <input
                  className={`cf-input`}
                  type="text"
                  name="whatsappNumber"
                  placeholder="+92333221221"
                  value={fields.whatsappNumber}
                  onChange={handleChange}
                />
              </div>
              {errors.whatsappNumber && (
                <span className="cf-error-msg">⚠ {errors.whatsappNumber}</span>
              )}
            </div>

            {/* Subject */}
            <div className="cf-field">
              <label className="cf-label">
                Subject <span className="cf-label-required">*</span>
              </label>
              <div className="cf-input-wrap cf-select-wrap">
                <span className="cf-input-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </span>
                <SearchableSelect
                  className={`cf-select${errors.subject ? " error" : ""}`}
                  name="subject"
                  value={fields.subject}
                  onChange={(val) => {
                    setFields((prev) => ({ ...prev, subject: val }));
                    if (errors.subject) {
                      setErrors((prev) => ({ ...prev, subject: "" }));
                    }
                  }}
                  placeholder="Select a subject…"
                  options={ContactUsSubjects.map((s) => ({
                    value: s.value,
                    label: s.label,
                  }))}
                />
              </div>
              {errors.subject && (
                <span className="cf-error-msg">⚠ {errors.subject}</span>
              )}
            </div>

            {/* Message */}
            <div className="cf-field">
              <label className="cf-label">
                Message <span className="cf-label-required">*</span>
              </label>
              <div className="cf-input-wrap">
                <span
                  className="cf-input-icon"
                  style={{ top: "14px", alignItems: "flex-start" }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                  </svg>
                </span>
                <textarea
                  className={`cf-textarea${errors.message ? " error" : ""}`}
                  name="message"
                  placeholder="Tell us how we can help you…"
                  value={fields.message}
                  onChange={handleChange}
                  rows={5}
                />
              </div>
              {errors.message && (
                <span className="cf-error-msg">⚠ {errors.message}</span>
              )}
            </div>

            <div className="cf-divider" />

            <TurnstileWidget onToken={setCaptchaToken} resetSignal={captchaReset} />

            {/* Submit */}
            <button
              className="cf-btn"
              onClick={handleSubmit}
              disabled={loading || !captchaToken}
            >
              {loading ? (
                <>
                  <span className="cf-btn-spinner" />
                  Sending…
                </>
              ) : (
                <>
                  Send Message
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                </>
              )}
            </button>
          </>
        </div>
      </div>
    </div>
  );
}
