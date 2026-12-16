
import { useState } from "react";
import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  Sparkles,
  ArrowRight,
} from "lucide-react";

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const userQuery = `
Plan a trip from ${formData.departureCity} to ${formData.destination}.
Travel dates: ${formData.startDate} to ${formData.endDate}.
Number of travelers: ${formData.travelers}.
Budget: ${formData.budget}.
Additional preferences: ${formData.preferences || "None"}.

Find suitable flight options, hotels, and create a detailed day-wise itinerary.
    `.trim();

    onSubmit(userQuery);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500";

  const labelClass = "text-sm font-medium text-slate-300";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-xl md:p-8"
    >
      <div className="mb-7">
        <div className="flex items-center gap-2">
          <Sparkles className="text-blue-400" size={20} />
          <h3 className="text-xl font-semibold">
            Plan your next adventure
          </h3>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Share your preferences and let AI organize your journey.
        </p>
      </div>

      {/* Destination */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>
            <MapPin size={15} className="mr-1 inline" />
            Destination
          </label>

          <input
            type="text"
            name="destination"
            value={formData.destination}
            onChange={handleChange}
            placeholder="e.g. Goa, India"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            <Plane size={15} className="mr-1 inline" />
            Departure City
          </label>

          <input
            type="text"
            name="departureCity"
            value={formData.departureCity}
            onChange={handleChange}
            placeholder="e.g. Delhi, India"
            className={inputClass}
            required
          />
        </div>
      </div>

      {/* Travel Dates */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>
            <CalendarDays size={15} className="mr-1 inline" />
            Departure Date
          </label>

          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            <CalendarDays size={15} className="mr-1 inline" />
            Return Date
          </label>

          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            min={formData.startDate || new Date().toISOString().split("T")[0]}
            className={inputClass}
            required
          />
        </div>
      </div>

      {/* Travelers and Budget */}
      <div className="mb-5 grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>
            <Users size={15} className="mr-1 inline" />
            Number of Travelers
          </label>

          <select
            name="travelers"
            value={formData.travelers}
            onChange={handleChange}
            className={inputClass}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
              <option key={number} value={number}>
                {number} {number === 1 ? "Traveler" : "Travelers"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>
            <Wallet size={15} className="mr-1 inline" />
            Total Budget
          </label>

          <input
            type="text"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            placeholder="e.g. ₹50,000"
            className={inputClass}
            required
          />
        </div>
      </div>

      {/* Additional Preferences */}
      <div className="mb-7">
        <label className={labelClass}>
          Additional Preferences
        </label>

        <textarea
          name="preferences"
          value={formData.preferences}
          onChange={handleChange}
          rows={3}
          placeholder="e.g. Beach hotels, adventure activities, vegetarian food..."
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          "Planning your trip..."
        ) : (
          <>
            <Sparkles size={18} />
            Generate Travel Plan
            <ArrowRight size={18} />
          </>
        )}
      </button>
    </form>
  );
}

export default TravelForm;
