/* The NERVA mark: the ring, face on, with one stress response running
   through it. Traced from Ryan's artwork (the still at the end of the
   outro film). It takes the colour of the text beside it. The favicons in
   public/ are the same drawing in the sun orange. */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg className="brand__mark" width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="50" cy="50" r="44.73" strokeWidth="10.54" />
      <path strokeWidth="7.57" d="M5.27 50H27.63A4.55 4.55 0 0 0 32.12 46.18L33.15 39.84A5.56 5.56 0 0 1 43.52 38.08L56.48 61.92A5.56 5.56 0 0 0 66.85 60.16L67.88 53.82A4.55 4.55 0 0 1 72.37 50H94.73" />
    </svg>
  )
}
