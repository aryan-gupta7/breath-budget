/** Rules card, never an engine action: no figure of any kind (spec 5.7). */
export function SafetyCard() {
  return (
    <section className="card safety" aria-labelledby="safety-h" data-testid="safety-card">
      <h2 id="safety-h" className="card__title">
        Stop the smoke source first
      </h2>
      <p>
        Stop or move the smoke source outdoors before anything else: incense, coils, smoking, wood,
        charcoal or a dung fire. Keep a window or exhaust open when cooking on solid fuel, and keep
        young children away from the smoke.
      </p>
      <p>
        Never burn charcoal, wood or coal in a closed room: it can cause carbon monoxide poisoning.
      </p>
      <p className="small muted">
        No percentage is shown for this card or for your plan, because the smoke rates involved are
        placeholders we cannot measure for your home.
      </p>
    </section>
  );
}
