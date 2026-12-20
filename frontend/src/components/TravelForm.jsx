import { useState } from "react";
import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  Sparkles,
  ArrowRight,
  ArrowLeftRight,
  AlertCircle,
  Minus,
  Plus,
  Check,
} from "lucide-react";

/* ---------- constants ---------- */

const INITIAL_FORM = {
  destination: "",
  departureCity: "",
  startDate: "",
  endDate: "",
  travelers: "1",
  budget: "",
  preferences: "",
};

const MIN_TRAVELERS = 1;
const MAX_TRAVELERS = 10;
const PREFERENCES_LIMIT = 1000;

const BUDGET_PRESETS = ["₹25,000", "₹50,000", "₹1,00,000", "₹2,00,000"];

const PREFERENCE_TAGS = [
  "Beach hotels",
  "Adventure activities",
  "Vegetarian food",
  "Sightseeing",
  "Nightlife",
  "Family friendly",
  "Budget stays",
  "Luxury stays",
];

/*
 * Compact 40px fields. text-base (16px) keeps iOS Safari from zooming when a
 * field is focused; min-w-0 stops date inputs overflowing narrow screens.
 */
const baseInput =
  "block h-10 w-full min-w-0 max-w-full rounded-lg border bg-white px-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const chipBase =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-green-600/20 disabled:cursor-not-allowed disabled:opacity-50";

/* ---------- helpers ---------- */

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Whole days between two YYYY-MM-DD strings (timezone safe)
function daysBetween(start, end) {
  if (!start || !end) return null;
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  const diff = Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd);
  if (Number.isNaN(diff) || diff < 0) return null;
  return Math.round(diff / 86400000);
}

function splitPreferences(text) {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/* ---------- small building blocks ---------- */

function Field({ id, label, required, children }) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1 block text-xs font-medium text-slate-600"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

function IconInput({ icon: Icon, invalid, className = "", ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
      )}
      <input
        aria-invalid={invalid ? "true" : undefined}
        className={`${baseInput} ${Icon ? "pl-9" : ""} ${
          invalid ? "border-red-400" : "border-slate-300"
        } ${className}`}
        {...props}
      />
    </div>
  );
}

/* ---------- main component ---------- */

function TravelForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [invalidFields, setInvalidFields] = useState([]);

  const today = getLocalDate();

  const clearError = () => {
    setError("");
    setInvalidFields([]);
  };

  const fail = (message, fields = []) => {
    setError(message);
    setInvalidFields(fields);
  };

  const setField = (name, value) => {
    clearError();

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // If the departure date moves past the return date, clear the return date
      if (name === "startDate" && updated.endDate && updated.endDate < value) {
        updated.endDate = "";
      }

      return updated;
    });
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const swapCities = () => {
    clearError();
    setFormData((prev) => ({
      ...prev,
      destination: prev.departureCity,
      departureCity: prev.destination,
    }));
  };

  const changeTravelers = (delta) => {
    const next = Math.min(
      MAX_TRAVELERS,
      Math.max(MIN_TRAVELERS, Number(formData.travelers) + delta)
    );
    setField("travelers", String(next));
  };

  const togglePreference = (tag) => {
    const items = splitPreferences(formData.preferences);
    const exists = items.some((i) => i.toLowerCase() === tag.toLowerCase());

    const nextItems = exists
      ? items.filter((i) => i.toLowerCase() !== tag.toLowerCase())
      : [...items, tag];

    setField("preferences", nextItems.join(", ").slice(0, PREFERENCES_LIMIT));
  };

  const hasPreference = (tag) =>
    splitPreferences(formData.preferences).some(
      (i) => i.toLowerCase() === tag.toLowerCase()
    );

  const handleSubmit = (e) => {
    e.preventDefault();

    // Guard against double submits
    if (loading) return;

    clearError();

    const {
      destination,
      departureCity,
      startDate,
      endDate,
      travelers,
      budget,
      preferences,
    } = formData;

    if (!destination.trim() || !departureCity.trim()) {
      fail(
        "Please enter both your destination and departure city.",
        [
          !departureCity.trim() && "departureCity",
          !destination.trim() && "destination",
        ].filter(Boolean)
      );
      return;
    }

    if (
      destination.trim().toLowerCase() === departureCity.trim().toLowerCase()
    ) {
      fail("Destination and departure city cannot be the same.", [
        "destination",
        "departureCity",
      ]);
      return;
    }

    if (!startDate || !endDate) {
      fail(
        "Please select both departure and return dates.",
        [!startDate && "startDate", !endDate && "endDate"].filter(Boolean)
      );
      return;
    }

    if (startDate < getLocalDate()) {
      fail("Departure date cannot be in the past.", ["startDate"]);
      return;
    }

    if (endDate < startDate) {
      fail("Return date cannot be earlier than departure date.", ["endDate"]);
      return;
    }

    if (!budget.trim()) {
      fail("Please enter your total travel budget.", ["budget"]);
      return;
    }

    if (!/\d/.test(budget)) {
      fail("Please enter your budget as a number, e.g. ₹50,000.", ["budget"]);
      return;
    }

    const userQuery = `
Plan a trip from ${departureCity.trim()} to ${destination.trim()}.

Travel dates: ${startDate} to ${endDate}.
Number of travelers: ${travelers}.
Total budget: ${budget.trim()}.

Additional preferences: ${preferences.trim() || "None"}.

Find suitable flight options, hotels, and create a detailed day-wise itinerary.
Include estimated costs and practical travel recommendations.
    `.trim();

    onSubmit(userQuery, { ...formData });
  };

  /* derived display values */
  const isInvalid = (name) => invalidFields.includes(name);
  const travelerCount = Number(formData.travelers);
  const nights = daysBetween(formData.startDate, formData.endDate);
  const tripLength =
    nights === null
      ? null
      : nights === 0
      ? "Day trip"
      : `${nights} ${nights === 1 ? "night" : "nights"}`;

  const summaryParts = [
    formData.departureCity.trim() && formData.destination.trim()
      ? `${formData.departureCity.trim()} to ${formData.destination.trim()}`
      : null,
    tripLength,
    `${travelerCount} ${travelerCount === 1 ? "traveler" : "travelers"}`,
    formData.budget.trim() || null,
  ].filter(Boolean);

  const stepperButton =
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-600 transition hover:bg-green-50 hover:text-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-600/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md shadow-slate-200/60"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="shrink-0 rounded-lg bg-green-600 p-1.5 text-white">
            <Sparkles size={16} />
          </div>
          <h3 className="truncate text-base font-semibold text-slate-900">
            Trip details
          </h3>
        </div>

        <p className="hidden shrink-0 text-xs text-slate-500 sm:block">
          <span className="text-red-500">*</span> Required
        </p>
      </div>

      {/* Body */}
      <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-5">
        {/* Row 1: route */}
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Field id="departureCity" label="From" required>
            <IconInput
              icon={Plane}
              id="departureCity"
              type="text"
              name="departureCity"
              value={formData.departureCity}
              onChange={handleChange}
              placeholder="e.g. Delhi, India"
              maxLength={100}
              autoComplete="off"
              invalid={isInvalid("departureCity")}
              disabled={loading}
            />
          </Field>

          <button
            type="button"
            onClick={swapCities}
            disabled={loading}
            aria-label="Swap departure city and destination"
            title="Swap cities"
            className="mx-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-500 transition hover:border-green-600 hover:text-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-600/20 disabled:cursor-not-allowed disabled:opacity-50 sm:mb-1"
          >
            <ArrowLeftRight size={14} className="rotate-90 sm:rotate-0" />
          </button>

          <Field id="destination" label="To" required>
            <IconInput
              icon={MapPin}
              id="destination"
              type="text"
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              placeholder="e.g. Goa, India"
              maxLength={100}
              autoComplete="off"
              invalid={isInvalid("destination")}
              disabled={loading}
            />
          </Field>
        </div>

        {/* Row 2: dates, travelers, budget */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field id="startDate" label="Departure date" required>
            <IconInput
              id="startDate"
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              min={today}
              invalid={isInvalid("startDate")}
              disabled={loading}
            />
          </Field>

          <Field id="endDate" label="Return date" required>
            <IconInput
              id="endDate"
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              min={formData.startDate || today}
              invalid={isInvalid("endDate")}
              disabled={loading}
            />
          </Field>

          <Field id="travelers" label="Travelers">
            <div
              role="group"
              aria-label="Number of travelers"
              className="flex h-10 items-center justify-between rounded-lg border border-slate-300 bg-white px-1"
            >
              <button
                type="button"
                onClick={() => changeTravelers(-1)}
                disabled={loading || travelerCount <= MIN_TRAVELERS}
                aria-label="Decrease travelers"
                className={stepperButton}
              >
                <Minus size={16} />
              </button>

              <div
                id="travelers"
                aria-live="polite"
                className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-slate-900"
              >
                <Users size={16} className="shrink-0 text-slate-400" />
                <span className="truncate">{travelerCount}</span>
              </div>

              <button
                type="button"
                onClick={() => changeTravelers(1)}
                disabled={loading || travelerCount >= MAX_TRAVELERS}
                aria-label="Increase travelers"
                className={stepperButton}
              >
                <Plus size={16} />
              </button>
            </div>
          </Field>

          <Field id="budget" label="Total budget" required>
            <IconInput
              icon={Wallet}
              id="budget"
              type="text"
              inputMode="text"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="e.g. ₹50,000"
              maxLength={50}
              autoComplete="off"
              invalid={isInvalid("budget")}
              disabled={loading}
            />
          </Field>
        </div>

        {/* Row 3: quick budget chips and trip length */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div
            className="flex flex-wrap items-center gap-1.5"
            aria-label="Budget shortcuts"
          >
            <span className="mr-1 text-xs text-slate-500">Quick budget</span>
            {BUDGET_PRESETS.map((preset) => {
              const active = formData.budget.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={loading}
                  onClick={() => setField("budget", preset)}
                  aria-pressed={active}
                  className={`${chipBase} ${
                    active
                      ? "border-green-600 bg-green-600 text-white"
                      : "border-slate-300 bg-white text-slate-600 hover:border-green-600 hover:text-green-700"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>

          {tripLength && (
            <p className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-800">
              <CalendarDays size={13} aria-hidden="true" />
              {tripLength}
            </p>
          )}
        </div>

        {/* Row 4: preferences */}
        <div className="border-t border-slate-100 pt-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="preferences"
              className="text-xs font-medium text-slate-600"
            >
              Preferences
              <span className="ml-1.5 font-normal text-slate-400">
                (optional)
              </span>
            </label>
            <span className="text-xs text-slate-400">
              {formData.preferences.length}/{PREFERENCES_LIMIT}
            </span>
          </div>

          <div
            className="mb-2 flex flex-wrap gap-1.5"
            aria-label="Preference shortcuts"
          >
            {PREFERENCE_TAGS.map((tag) => {
              const active = hasPreference(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  disabled={loading}
                  onClick={() => togglePreference(tag)}
                  aria-pressed={active}
                  className={`${chipBase} ${
                    active
                      ? "border-green-600 bg-green-50 text-green-800"
                      : "border-slate-300 bg-white text-slate-600 hover:border-green-600 hover:text-green-700"
                  }`}
                >
                  {active && <Check size={12} aria-hidden="true" />}
                  {tag}
                </button>
              );
            })}
          </div>

          <textarea
            id="preferences"
            name="preferences"
            value={formData.preferences}
            onChange={handleChange}
            rows={2}
            placeholder="Anything else we should know? e.g. near the beach, avoid early flights"
            maxLength={PREFERENCES_LIMIT}
            disabled={loading}
            className="block min-h-[4.5rem] w-full min-w-0 max-w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
          />
        </div>

        {/* ADD MORE SECTIONS HERE (e.g. flight class, hotel rating, meal plan).
            Keep each one as a new row inside this "space-y-4" body. */}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 break-words rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p className="min-w-0">{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-sm leading-5 text-slate-500">
              <span className="font-medium text-slate-700">Your trip:</span>{" "}
              {summaryParts.join(", ")}
            </p>
            <p className="mt-0.5 text-xs leading-4 text-slate-400">
              AI-generated plan. Verify travel details before booking.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-600/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>Planning your trip...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} className="shrink-0" />
                <span>Generate travel plan</span>
                <ArrowRight size={16} className="shrink-0" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export default TravelForm;