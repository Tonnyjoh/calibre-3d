const PROJECTS = [
  {
    name: "Banc de contrôle Aubrac",
    context: "Vérification de bielles pour un équipementier, tolérance de 0,005 mm.",
    cls: "row-a",
  },
  {
    name: "Cales Vellave",
    context: "Série de 24 cales étalons, livrée avec certificat à 20 °C.",
    cls: "row-b",
  },
  {
    name: "Jauge Morvan",
    context: "Jauge d'alésage pour un moulage de précision.",
    cls: "row-c",
  },
];

export function Workshop() {
  return (
    <section id="atelier" className="section workshop" aria-labelledby="h-workshop">
      <div className="plate workshop-inner">
        <h2 id="h-workshop" className="statement">
          Trois réalisations de l&apos;atelier.
        </h2>
        <ul className="projects">
          {PROJECTS.map((p) => (
            <li key={p.name} className={`project ${p.cls}`}>
              <div className="project-link">
                <span className="project-name">{p.name}</span>
                <span className="project-context">{p.context}</span>
              </div>
            </li>
          ))}
        </ul>
        <figure className="quote">
          <blockquote>
            <p className="statement">
              « Le micromètre est revenu sur la machine qui l&apos;attendait depuis dix ans. Il lisait le même chiffre
              qu&apos;au premier jour. »
            </p>
          </blockquote>
          <figcaption className="caption">Marc Delorme, responsable métrologie (témoignage fictif)</figcaption>
        </figure>
      </div>
    </section>
  );
}
