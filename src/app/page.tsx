import { Nav } from "@/components/Nav";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SceneLayer } from "@/components/SceneLayer";
import { ScrollDriver } from "@/components/ScrollDriver";
import { Hero } from "@/components/sections/Hero";
import { Precision } from "@/components/sections/Precision";
import { Anatomy } from "@/components/sections/Anatomy";
import { Material } from "@/components/sections/Material";
import { Workshop } from "@/components/sections/Workshop";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/Footer";

export default function Page() {
  return (
    <>
      <noscript>
        <style>{`.loading-screen{display:none !important}.anatomy-sticky{position:static !important;height:auto !important}.anatomy{height:auto !important}.panel{opacity:1 !important;visibility:visible !important;position:static !important}.panel .crop{display:block !important}.anatomy-ruler{display:none !important}.anatomy-head{opacity:1 !important}@media (min-width:821px){.scene-layer{position:absolute !important;height:100svh !important}}`}</style>
      </noscript>
      <LoadingScreen />
      <div className="ground" aria-hidden="true" />
      <SceneLayer />
      <ScrollDriver />
      <Nav />
      <main id="contenu" tabIndex={-1}>
        <Hero />
        <Precision />
        <Anatomy />
        <Material />
        <Workshop />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
