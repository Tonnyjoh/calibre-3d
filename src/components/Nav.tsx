export function Nav() {
  return (
    <header className="nav">
      <a className="wordmark" href="#accueil" aria-label="Calibre, retour en haut">
        Calibre
      </a>
      <nav aria-label="Navigation principale" className="nav-links">
        <a href="#anatomie">Anatomie</a>
        <a href="#atelier">Atelier</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="btn btn-outline nav-cta" href="#contact">
        Écrire à l&apos;atelier
      </a>
    </header>
  );
}
