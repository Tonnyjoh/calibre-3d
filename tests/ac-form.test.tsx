import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ContactForm } from "@/components/ContactForm";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const submitBtn = () => screen.getByRole("button", { name: /envoyer/i }) as HTMLButtonElement;
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fillValid = () => {
  type("Nom", "Lea Martin");
  type("Adresse e-mail", "lea@exemple.fr");
  type("Message", "Une piece de douze millimetres a controler.");
};

describe("AC-9: invalid e-mail disables submit and shows a precise error under the field", () => {
  for (const bad of ["abc", "abc@", "@exemple.fr", "a b@exemple.fr", "nom@exemple", "nom@exemple.f", "nom@@exemple.fr"]) {
    it(`AC-9 rejects "${bad}"`, () => {
      render(<ContactForm />);
      fillValid();
      type("Adresse e-mail", bad);
      expect(submitBtn().disabled).toBe(true);
      const err = document.getElementById("e-email")!;
      expect(err.textContent!.trim().length).toBeGreaterThan(10);
      // error sits after the input inside the same field wrapper (under the field)
      const input = screen.getByLabelText("Adresse e-mail");
      expect(input.parentElement!.contains(err)).toBe(true);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(input.getAttribute("aria-describedby")).toContain("e-email");
    });
  }
  it("AC-9 message is specific to the problem (missing @ differs from incomplete domain)", () => {
    render(<ContactForm />);
    type("Adresse e-mail", "abc");
    const a = document.getElementById("e-email")!.textContent;
    type("Adresse e-mail", "abc@exemple");
    const b = document.getElementById("e-email")!.textContent;
    expect(a).not.toBe(b);
    expect(a).toMatch(/@/);
  });
  it("AC-9 empty e-mail also disables the button", () => {
    render(<ContactForm />);
    expect(submitBtn().disabled).toBe(true);
  });
  it("AC-9 enabled once e-mail becomes valid, error cleared", () => {
    render(<ContactForm />);
    fillValid();
    expect(submitBtn().disabled).toBe(false);
    expect(document.getElementById("e-email")!.textContent).toBe("");
  });
});

describe("AC-10: valid submit gives a local success state with no network request", () => {
  it("AC-10 success state, no fetch, no XHR, no sendBeacon", () => {
    const fetchSpy = vi.fn();
    const beacon = vi.fn();
    const xhr = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("XMLHttpRequest", xhr);
    Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
    render(<ContactForm />);
    fillValid();
    fireEvent.click(submitBtn());
    expect(screen.getByRole("status")).toBeTruthy();
    expect(document.querySelector("form")).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });
  it("AC-10 form has no action URL pointing outside", () => {
    render(<ContactForm />);
    const form = document.querySelector("form")!;
    expect(form.getAttribute("action")).toBeNull();
    expect(form.getAttribute("method")).toBeNull();
  });
  it("edge: valid e-mail but empty name and message does not reach success", () => {
    render(<ContactForm />);
    type("Adresse e-mail", "lea@exemple.fr");
    fireEvent.submit(document.querySelector("form")!);
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("edge: whitespace-only name or short message does not reach success", () => {
    render(<ContactForm />);
    type("Nom", "   ");
    type("Adresse e-mail", "lea@exemple.fr");
    type("Message", "court");
    fireEvent.submit(document.querySelector("form")!);
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("edge: all fields have an associated label (AC-11 support)", () => {
    render(<ContactForm />);
    for (const l of ["Nom", "Adresse e-mail", "Message"]) expect(screen.getByLabelText(l)).toBeTruthy();
  });
});
