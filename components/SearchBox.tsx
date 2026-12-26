export function SearchBox() {
  return (
    <form action="/new" className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="app" className="sr-only">App name or website</label>
      <input
        id="app" name="app" required maxLength={80} autoComplete="off"
        placeholder="App name or website, like Trello"
        className="min-w-0 flex-1 rounded-lg border-2 border-soft bg-card px-4 py-3 text-lg placeholder:text-soft"
      />
      <button className="rounded-lg bg-ink px-6 py-3 text-lg font-semibold text-paper hover:bg-link">Get the guide</button>
    </form>
  );
}
