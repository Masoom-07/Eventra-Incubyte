import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CalendarX,
  Lock,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { EventSearchFilters } from "../services/apiClient";
import { AuthUser, EventItem } from "../types";
import { formatINR } from "../utils/formatCurrency";
import { EventImage } from "./EventImage";

interface HomePageProps {
  events: EventItem[];
  loading: boolean;
  user: AuthUser | null;
  onSelectEvent: (event: EventItem) => void;
  onSearchEvents: (filters: EventSearchFilters) => Promise<void>;
  onResetSearch: () => Promise<void>;
  onOpenAuth: (mode: "login" | "signup") => void;
}

const categories = [
  { label: "Concerts", value: "concert" },
  { label: "Conferences", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
  { label: "Workshops", value: "workshop" },
  { label: "Exhibitions", value: "exhibition" },
  { label: "Other", value: "other" },
];

export const HomePage: React.FC<HomePageProps> = ({
  events,
  loading,
  user,
  onSelectEvent,
  onSearchEvents,
  onResetSearch,
  onOpenAuth,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [venueQuery, setVenueQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [draftCategory, setDraftCategory] = useState("All");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);

  const featuredEvents = useMemo(
    () => events.filter((event) => event.isFeatured),
    [events],
  );

  const executeServerSearch = async (category = selectedCategory) => {
    setSearchError(null);

    try {
      await onSearchEvents({
        name: searchQuery.trim(),
        venue: venueQuery.trim(),
        category,
        startDate,
        endDate,
        minPrice,
        maxPrice,
      });
    } catch (error) {
      setSearchError(
        error instanceof Error ? error.message : "Unable to search events.",
      );
    }
  };

  const handleSearchSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSelectedCategory(draftCategory);
    await executeServerSearch(draftCategory);

    document.getElementById("explore")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleCategoryClick = async (category: string) => {
    setSelectedCategory(category);
    setDraftCategory(category);
    await executeServerSearch(category);
  };

  const handleResetFilters = async () => {
    setSearchQuery("");
    setVenueQuery("");
    setSelectedCategory("All");
    setDraftCategory("All");
    setStartDate("");
    setEndDate("");
    setMinPrice("");
    setMaxPrice("");
    setSearchError(null);

    try {
      await onResetSearch();
    } catch (error) {
      setSearchError(
        error instanceof Error ? error.message : "Unable to reset events.",
      );
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(venueQuery) ||
    selectedCategory !== "All" ||
    Boolean(startDate) ||
    Boolean(endDate) ||
    Boolean(minPrice) ||
    Boolean(maxPrice);

  return (
    <div id="home" className="flex-1">
      <section className="bg-surface-container-lowest border-b border-outline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-champagne-tint text-on-champagne-gold border border-champagne-gold font-label text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Curated Live Experiences</span>
            </span>

            <h1 className="font-display text-[32px] leading-[40px] md:text-[48px] md:leading-[56px] font-bold tracking-[-0.02em] text-on-surface text-balance">
              Discover Events. Experience More.
            </h1>

            <p className="font-body text-base leading-6 text-on-surface-variant max-w-2xl text-pretty">
              Reserve seats at premier concerts, championship matches,
              technology summits, and cultural galas across India with
              transparent INR pricing and instant e-tickets.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="w-full max-w-3xl mt-4 bg-surface-container-low p-2 rounded-2xl border border-outline shadow-sm space-y-2"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                <label className="md:col-span-5 relative flex items-center bg-surface-container-lowest rounded-xl border border-outline focus-within:ring-2 focus-within:ring-primary">
                  <Search
                    className="w-4 h-4 absolute left-3 text-muted-grey pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search event name or code..."
                    aria-label="Search event name"
                    className="w-full bg-transparent border-0 pl-9 pr-3 py-3 font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none"
                  />
                </label>

                <label className="md:col-span-3 relative flex items-center bg-surface-container-lowest rounded-xl border border-outline focus-within:ring-2 focus-within:ring-primary">
                  <MapPin
                    className="w-4 h-4 absolute left-3 text-muted-grey pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={venueQuery}
                    onChange={(event) => setVenueQuery(event.target.value)}
                    placeholder="Venue or city"
                    aria-label="Venue or city"
                    className="w-full bg-transparent border-0 pl-9 pr-3 py-3 font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none"
                  />
                </label>

                <label className="md:col-span-2 relative flex items-center bg-surface-container-lowest rounded-xl border border-outline focus-within:ring-2 focus-within:ring-primary">
                  <select
                    value={draftCategory}
                    onChange={(event) => {
                      setDraftCategory(event.target.value);
                      setSelectedCategory(event.target.value);
                    }}
                    aria-label="Category"
                    className="w-full bg-transparent border-0 px-3 py-3 font-body text-sm text-on-surface focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="md:col-span-2 inline-flex items-center justify-center px-5 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  Search
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <button
                  type="button"
                  onClick={() =>
                    setShowAdvancedFilters((previous) => !previous)
                  }
                  className="inline-flex items-center gap-1.5 font-headline text-xs font-semibold text-primary hover:text-primary-hover cursor-pointer py-1"
                >
                  <SlidersHorizontal
                    className="w-3.5 h-3.5"
                    aria-hidden="true"
                  />
                  <span>
                    {showAdvancedFilters
                      ? "Hide Date & Price Filters"
                      : "Filter by Date & Price Range"}
                  </span>
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="font-headline text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                  >
                    Clear all filters
                  </button>
                )}
              </div>

              {showAdvancedFilters && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1 text-left">
                  <label className="bg-surface-container-lowest rounded-xl border border-outline px-3 py-2">
                    <span className="block font-label text-[11px] font-semibold text-muted-grey">
                      From Date
                    </span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      className="w-full bg-transparent font-body text-xs text-on-surface focus:outline-none mt-0.5"
                    />
                  </label>

                  <label className="bg-surface-container-lowest rounded-xl border border-outline px-3 py-2">
                    <span className="block font-label text-[11px] font-semibold text-muted-grey">
                      To Date
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="w-full bg-transparent font-body text-xs text-on-surface focus:outline-none mt-0.5"
                    />
                  </label>

                  <label className="bg-surface-container-lowest rounded-xl border border-outline px-3 py-2">
                    <span className="block font-label text-[11px] font-semibold text-muted-grey">
                      Min Price (₹)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={minPrice}
                      onChange={(event) => setMinPrice(event.target.value)}
                      placeholder="0"
                      className="w-full bg-transparent font-body text-xs text-on-surface focus:outline-none mt-0.5 tabular-nums"
                    />
                  </label>

                  <label className="bg-surface-container-lowest rounded-xl border border-outline px-3 py-2">
                    <span className="block font-label text-[11px] font-semibold text-muted-grey">
                      Max Price (₹)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(event.target.value)}
                      placeholder="10000"
                      className="w-full bg-transparent font-body text-xs text-on-surface focus:outline-none mt-0.5 tabular-nums"
                    />
                  </label>
                </div>
              )}
            </form>

            {!user && (
              <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-2 text-xs font-body text-on-surface-variant bg-surface-container-low border border-outline rounded-full px-4 py-1.5">
                <Lock
                  className="w-3.5 h-3.5 text-primary shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Browse live events freely.{" "}
                  <button
                    type="button"
                    onClick={() => onOpenAuth("login")}
                    className="font-headline font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>{" "}
                  or{" "}
                  <button
                    type="button"
                    onClick={() => onOpenAuth("signup")}
                    className="font-headline font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>{" "}
                  to reserve your tickets.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {featuredEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-champagne-gold uppercase tracking-wider">
                Editor&apos;s Selection
              </span>
              <h2 className="font-headline text-[28px] sm:text-[32px] leading-10 font-bold tracking-tight text-on-surface">
                Featured Events
              </h2>
            </div>
            <a
              href="#explore"
              className="inline-flex items-center gap-1.5 font-headline text-sm font-semibold text-primary hover:text-primary-hover transition-colors duration-150"
            >
              <span>Browse all events</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {featuredEvents.map((event) => {
              const isSoldOut = event.seatsAvailable <= 0;

              return (
                <article
                  key={`featured-${event.id}`}
                  className="bg-surface-container-lowest rounded-2xl border border-outline shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow duration-150"
                >
                  <div className="relative aspect-video overflow-hidden bg-surface-container-low">
                    <EventImage
                      src={event.imageUrl}
                      alt={event.name}
                      category={event.category}
                    />
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-champagne-tint text-on-champagne-gold border border-champagne-gold font-label text-xs font-semibold">
                        Upcoming
                      </span>
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container-lowest text-primary border border-outline font-label text-xs font-semibold">
                        {event.category}
                      </span>
                    </div>
                    <span className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-on-surface/75 text-white font-mono text-[11px] font-semibold">
                      {event.eventCode}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
                        {event.name}
                      </h3>
                      <p className="font-body text-sm leading-5 text-on-surface-variant line-clamp-2">
                        {event.description ||
                          `${event.category} event at ${event.venue}. Reserve your tickets with EVENTRA.`}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1.5 text-on-surface-variant">
                        <span className="inline-flex items-center gap-1.5 font-body text-sm">
                          <Calendar
                            className="w-4 h-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>{event.dateLabel}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-body text-sm">
                          <MapPin
                            className="w-4 h-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>{event.venue}</span>
                        </span>
                      </div>
                    </div>

                    <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
                      <div className="flex flex-col">
                        <span className="font-title text-xl font-semibold text-on-surface tabular-nums">
                          {formatINR(event.ticketPrice)}
                        </span>
                        <span
                          className={`font-label text-xs font-semibold ${
                            isSoldOut ? "text-on-error" : "text-on-success"
                          }`}
                        >
                          {isSoldOut
                            ? "Sold Out"
                            : `${event.seatsAvailable} seats available`}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onSelectEvent(event)}
                        className={`inline-flex items-center justify-center px-6 py-2.5 rounded-xl font-headline text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                          isSoldOut
                            ? "bg-surface-container-low text-on-surface-variant cursor-not-allowed opacity-75"
                            : "bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
                        }`}
                      >
                        {isSoldOut ? "Sold Out" : "View Event"}
                      </button>
                    </footer>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section id="explore" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-[28px] sm:text-[32px] leading-10 font-bold tracking-tight text-on-surface">
              Upcoming Events
            </h2>
            <p className="font-body text-sm text-on-surface-variant">
              Filter live events by category, name, venue, date or ticket price.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Event categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "All"}
              onClick={() => handleCategoryClick("All")}
              className={`px-4 py-2 rounded-full font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === "All"
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface hover:bg-primary-container"
              }`}
            >
              All
            </button>

            {categories.map((category) => {
              const isActive = selectedCategory === category.value;

              return (
                <button
                  key={category.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryClick(category.value)}
                  className={`px-4 py-2 rounded-full font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-low text-on-surface hover:bg-primary-container"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {searchError && (
          <div
            role="alert"
            className="mb-6 p-3.5 rounded-xl bg-error text-on-error text-sm font-body"
          >
            {searchError}
          </div>
        )}

        {loading && events.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((number) => (
              <div
                key={number}
                className="bg-surface-container-lowest rounded-2xl border border-outline overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-surface-container-low" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-surface-container-low rounded w-3/4" />
                  <div className="h-4 bg-surface-container-low rounded w-1/2" />
                  <div className="h-4 bg-surface-container-low rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {events.map((event) => {
              const isSoldOut = event.seatsAvailable <= 0;

              return (
                <article
                  key={event.id}
                  className="bg-surface-container-lowest rounded-2xl border border-outline shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow duration-150"
                >
                  <div
                    onClick={() => onSelectEvent(event)}
                    className="relative aspect-video bg-surface-container-low overflow-hidden cursor-pointer group"
                  >
                    <EventImage
                      src={event.imageUrl}
                      alt={event.name}
                      category={event.category}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface-container-lowest text-primary border border-outline font-label text-xs font-semibold">
                      {event.category}
                    </span>
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-on-surface/75 text-white font-mono text-[11px] font-semibold">
                      {event.eventCode}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        className="text-left font-title text-xl font-semibold text-on-surface hover:text-primary transition-colors cursor-pointer"
                      >
                        {event.name}
                      </button>
                      <p className="font-body text-sm text-on-surface-variant">
                        {event.dateLabel}
                      </p>
                      <p className="font-body text-sm text-on-surface-variant">
                        {event.venue}
                      </p>
                    </div>

                    <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
                      <div className="flex flex-col">
                        <span className="font-title text-base font-semibold text-on-surface tabular-nums">
                          {formatINR(event.ticketPrice)}
                        </span>
                        <span
                          className={`font-label text-xs font-semibold ${
                            isSoldOut ? "text-on-error" : "text-on-success"
                          }`}
                        >
                          {isSoldOut
                            ? "Sold Out"
                            : `${event.seatsAvailable} seats left`}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onSelectEvent(event)}
                        className={`inline-flex items-center justify-center px-4 py-2 rounded-xl font-headline text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                          isSoldOut
                            ? "bg-surface-container-low text-on-surface-variant cursor-not-allowed opacity-75"
                            : "bg-primary text-on-primary hover:bg-primary-hover cursor-pointer"
                        }`}
                      >
                        {isSoldOut ? "Sold Out" : "View Event"}
                      </button>
                    </footer>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-2xl border border-outline p-12 text-center flex flex-col items-center gap-4 mt-4">
            <span className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
              <CalendarX className="w-6 h-6" aria-hidden="true" />
            </span>
            <h3 className="font-title text-xl font-semibold text-on-surface">
              No matching events found
            </h3>
            <p className="font-body text-sm text-on-surface-variant max-w-md">
              There are no upcoming events matching your filters. Try changing
              your search or browse all available events.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
