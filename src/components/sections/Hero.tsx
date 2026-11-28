export function Hero() {
  return (
    <section id="accueil" className="section hero" aria-labelledby="h-hero">
      <div className="plate hero-text">
        <h1 id="h-hero" className="display">
          Mesurer au
          <br />
          millième.
        </h1>
        <p className="lead">
          Calibre fabrique des micromètres en laiton et en acier, réglés à la main dans un atelier de métrologie.
        </p>
        <div className="actions">
          <a className="btn btn-primary" href="#contact">
            Écrire à l&apos;atelier
          </a>
          <a className="text-link" href="#anatomie">
            Voir l&apos;anatomie
          </a>
        </div>
      </div>
      <div className="ruler hero-ruler" aria-hidden="true" />
    </section>
  );
}
