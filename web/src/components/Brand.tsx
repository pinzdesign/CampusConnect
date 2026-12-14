export default function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 9l10-5 10 5-10 5L2 9z" />
          <path d="M6 11v6c3 3 9 3 12 0v-6" />
          <path d="M22 9v7" />
        </svg>
      </div>

      <div className="brand-text">
        <h1>CampusConnect</h1>
        <p>Your campus. Your community.</p>
      </div>
    </div>
  );
}