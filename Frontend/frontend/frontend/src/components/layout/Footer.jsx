export default function Footer() {
  return (
    <footer className="no-print border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-8 text-sm text-ink-3 sm:px-8">
        <p className="max-w-2xl">
          Flight data comes from AviationStack and hotel results from Tavily web search. The plan
          itself is written by an AI model, so check prices, dates and availability with the
          provider before you book.
        </p>
      </div>
    </footer>
  );
}
