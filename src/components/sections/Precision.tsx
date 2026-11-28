import { Readout } from "../Readout";

export function Precision() {
  return (
    <section id="precision" className="section precision" aria-labelledby="h-precision">
      <div className="plate precision-text">
        <h2 id="h-precision" className="statement">
          Chaque Calibre est contrôlé à 20 °C : lecture au <strong className="fig">0,001 mm</strong>, répétabilité de{" "}
          <strong className="fig">0,002 mm</strong>, écart sur cale de 5 mm limité à{" "}
          <strong className="fig">0,003 mm</strong>.
        </h2>
        <Readout />
        <div className="ruler" aria-hidden="true" />
      </div>
    </section>
  );
}
