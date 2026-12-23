import { FilingCabinet } from "@/components/FilingCabinet";
import { GiveHome } from "@/components/give/GiveHome";
import { TownGuides } from "@/components/TownGuides";

// The front page: pick what you're giving (pile or buttons), give a ZIP, and
// /find lists the places that take all of it. The filing cabinet of the
// site's other pages sits below.
export default function Home() {
  return (
    <>
      <GiveHome
        hero={
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
            <h1 id="give-title" className="hero-title reveal text-[clamp(3rem,1.6rem+5.5vw,6.5rem)]">
              Where can I donate this?
            </h1>
            <p className="lede reveal max-w-xl [animation-delay:120ms]">
              Tap what you&rsquo;re giving away, add your ZIP, and see the places near you that take all of it.
            </p>
          </div>
        }
      />
      <FilingCabinet />
      <TownGuides />
    </>
  );
}
