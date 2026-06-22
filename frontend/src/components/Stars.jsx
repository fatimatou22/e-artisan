// Affichage d'une note sous forme d'étoiles.
export default function Stars({ note = 0, showValue = false }) {
  const full = Math.round(Number(note));
  return (
    <span className="stars" title={`${Number(note).toFixed(1)}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? '' : 'empty'}>★</span>
      ))}
      {showValue && <span className="muted" style={{ marginLeft: 6, fontSize: '.85rem' }}>
        {Number(note).toFixed(1)}/5
      </span>}
    </span>
  );
}
