import { AnatomyGate } from "../AnatomyGate";
import { AnatomyPanels } from "../AnatomyPanels";
import { AnatomyRuler } from "../AnatomyRuler";

export function Anatomy() {
  return (
    <section id="anatomie" className="anatomy" aria-labelledby="h-anatomy">
      <AnatomyGate />
      <div className="anatomy-sticky">
        <div className="anatomy-head">
          <h2 id="h-anatomy" className="statement anatomy-title">
            Un seul axe, quatre repères.
          </h2>
        </div>
        <AnatomyRuler />
        <AnatomyPanels />
      </div>
    </section>
  );
}
