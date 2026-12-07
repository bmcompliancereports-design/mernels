import { useEffect } from "react";
import Opening from "../sections/Opening";
import Closing from "../sections/Closing";
import Celebration from "../sections/Celebration";
import Collection from "../sections/Collection";
import Configurator from "../sections/Configurator";
import People from "../sections/People";
import Pickup from "../sections/Pickup";
import PromoVideo from "../sections/PromoVideo";
import Place from "../sections/Place";
import { ScrollTrigger } from "../lib/motion";

export default function Home() {
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => {
      clearTimeout(t);
      window.removeEventListener("load", onLoad);
    };
  }, []);
  return (
    <main>
      <Opening />
      <PromoVideo />
      <Place />
      <Celebration />
      <People />
      <Collection />
      <Configurator />
      <Pickup />
      <Closing />
    </main>
  );
}
