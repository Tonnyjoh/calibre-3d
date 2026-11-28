import { ContactForm } from "../ContactForm";

export function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="h-contact">
      <div className="plate contact-inner">
        <div className="contact-form-col">
          <h2 id="h-contact" className="statement">
            Décrivez la pièce à mesurer.
          </h2>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
