/** Small, task-specific SVGs; their moving parts share the site's icon weight. */
export function EditingIcon({ step }: { step: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {step === 0 && (
        <>
          <g className="edit-snip-a">
            <circle
              cx="5.5"
              cy="6"
              r="3"
              fill="currentColor"
              fillOpacity=".15"
            />
            <path d="m8 8 12 12" />
          </g>
          <g className="edit-snip-b">
            <circle
              cx="5.5"
              cy="18"
              r="3"
              fill="currentColor"
              fillOpacity=".15"
            />
            <path d="M8 16 20 4" />
          </g>
        </>
      )}
      {step === 1 && (
        <>
          <rect
            x="2"
            y="4"
            width="20"
            height="16"
            rx="4"
            fill="currentColor"
            fillOpacity=".12"
          />
          <path className="edit-caption-a" d="M6 10h8m3 0h1" />
          <path className="edit-caption-b" d="M6 15h3m3 0h6" />
        </>
      )}
      {step === 2 && (
        <>
          <rect
            x="7"
            y="7"
            width="10"
            height="10"
            rx="2"
            fill="currentColor"
            fillOpacity=".12"
            stroke="none"
          />
          <path className="edit-crop-a" d="M7 2v13a2 2 0 0 0 2 2h13" />
          <path className="edit-crop-b" d="M2 7h13a2 2 0 0 1 2 2v13" />
        </>
      )}
      {step === 3 && (
        <>
          <path
            d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
            fill="currentColor"
            fillOpacity=".12"
          />
          <path className="edit-publish-arrow" d="M12 16V3m-5 5 5-5 5 5" />
        </>
      )}
    </svg>
  );
}
