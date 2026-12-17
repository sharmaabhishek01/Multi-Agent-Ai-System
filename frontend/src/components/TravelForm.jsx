
import { useState } from "react";
import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  Sparkles,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function TravelForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    destination: "",
    departureCity: "",
    startDate: "",
    endDate: "",
    travelers: "1",
    budget: "",
    preferences: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      // Reset return date if it becomes earlier than departure date.
      if (
        name === "startDate" &&
        updated.endDate &&
        updated.endDate < value
      ) {
        updated.endDate = "";
      }

      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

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
      setError("Please enter both your destination and departure city.");
      return;
    }

    if (!startDate || !endDate) {
      setError("Please select both departure and return dates.");
      return;
    }

    if (startDate < getLocalDate()) {
      setError("Departure date cannot be in the past.");
      return;
    }

    if (endDate < startDate) {
      setError("Return date cannot be earlier than departure date.");
      return;
    }

    if (!budget.trim()) {
      setError("Please enter your total travel budget.");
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

    onSubmit(userQuery);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass = "text-sm font-medium text-slate-300";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-xl sm:p-6 md:p-8"
    >
      {/* Header */}
      <div className="mb-7">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-500/10 p-2">
            <Sparkles className="text-blue-400" size={20} />
          </div>

          <h3 className="text-xl font-semibold text-white">
            Plan your next adventure
          </h3>
        </div>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Tell us where you want to go. Your AI travel assistant
          will help organize your journey.
        </p>
      </div>

      {/* Destination and Departure City */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="destination" className={labelClass}>
            <MapPin size={15} className="mr-1 inline text-blue-400" />
            Destination
          </label>

          <input
            id="destination"
            type="text"
            name="destination"
            value={formData.destination}
            onChange={handleChange}
            placeholder="e.g. Goa, India"
            className={inputClass}
            maxLength={100}
            autoComplete="off"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="departureCity" className={labelClass}>
            <Plane size={15} className="mr-1 inline text-blue-400" />
            Departure City
          </label>

          <input
            id="departureCity"
            type="text"
            name="departureCity"
            value={formData.departureCity}
            onChange={handleChange}
            placeholder="e.g. Delhi, India"
            className={inputClass}
            maxLength={100}
            autoComplete="off"
            required
            disabled={loading}
          />
        </div>
      </div>

      {/* Travel Dates */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="startDate" className={labelClass}>
            <CalendarDays size={15} className="mr-1 inline text-blue-400" />
            Departure Date
          </label>

          <input
            id="startDate"
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            min={getLocalDate()}
            className={inputClass}
            required
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="endDate" className={labelClass}>
            <CalendarDays size={15} className="mr-1 inline text-blue-400" />
            Return Date
          </label>

          <input
            id="endDate"
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            min={formData.startDate || getLocalDate()}
            className={inputClass}
            required
            disabled={loading}
          />
        </div>
      </div>

      {/* Travelers and Budget */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="travelers" className={labelClass}>
            <Users size={15} className="mr-1 inline text-blue-400" />
            Number of Travelers
          </label>

          <select
            id="travelers"
            name="travelers"
            value={formData.travelers}
            onChange={handleChange}
            className={inputClass}
            disabled={loading}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
              <option key={number} value={number}>
                {number} {number === 1 ? "Traveler" : "Travelers"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="budget" className={labelClass}>
            <Wallet size={15} className="mr-1 inline text-blue-400" />
            Total Budget
          </label>

          <input
            id="budget"
            type="text"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            placeholder="e.g. ₹50,000"
            className={inputClass}
            maxLength={50}
            required
            disabled={loading}
          />

          <p className="mt-2 text-xs text-slate-500">
            Enter your approximate total budget for all travelers.
          </p>
        </div>
      </div>

      {/* Additional Preferences */}
      <div className="mb-7">
        <label htmlFor="preferences" className={labelClass}>
          Additional Preferences
          <span className="ml-2 font-normal text-slate-500">
            (Optional)
          </span>
        </label>

        <textarea
          id="preferences"
          name="preferences"
          value={formData.preferences}
          onChange={handleChange}
          rows={4}
          placeholder="e.g. Beach hotels, adventure activities, vegetarian food, sightseeing..."
          className={`${inputClass} resize-none`}
          maxLength={1000}
          disabled={loading}
        />

        <p className="mt-2 text-right text-xs text-slate-500">
          {formData.preferences.length}/1000
        </p>
      </div>

      {/* Validation Error */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Planning your trip...
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Generate Travel Plan
            <ArrowRight size={18} />
          </>
        )}
      </button>

      <p className="mt-4 text-center text-xs text-slate-500">
        Your travel plan is AI-generated. Verify travel details before booking.
      </p>
    </form>
  );
}

export default TravelForm;
