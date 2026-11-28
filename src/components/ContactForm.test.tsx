import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ContactForm } from "./ContactForm";

afterEach(cleanup);

describe("ContactForm e-mail error on blur", () => {
  it("shows the precise error after focus then blur while empty, and keeps submit disabled", () => {
    render(<ContactForm />);
    const email = screen.getByLabelText("Adresse e-mail");
    expect(screen.queryByText(/Saisissez votre adresse/)).toBeNull();
    fireEvent.focus(email);
    fireEvent.blur(email);
    expect(screen.getByText(/Saisissez votre adresse e-mail/)).toBeTruthy();
    const button = screen.getByRole("button", { name: "Envoyer le message" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-describedby")).toBe("form-hint");
  });
});
