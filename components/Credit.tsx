export function Credit({ className = "" }: { className?: string }) {
  return (
    <p className={`no-print text-sm text-soft ${className}`}>
      Built by <span className="font-semibold text-ink">Ansh Khurana</span>
      <a href="https://www.linkedin.com/in/ansh-khurana-b8288b315" target="_blank" rel="noopener noreferrer" aria-label="Ansh Khurana on LinkedIn (opens in a new tab)"
        className="block w-fit py-1 font-semibold underline underline-offset-4 hover:text-ink">
        LinkedIn <span aria-hidden="true">↗</span>
      </a>
    </p>
  );
}
