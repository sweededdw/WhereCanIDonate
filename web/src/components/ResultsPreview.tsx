// A picture of a real results page (winter coat, 02139) that tilts upright as
// you scroll. The pictures in public/preview are screenshots of /search with
// the site header hidden; retake them when the results page changes.
import Image from "next/image";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";

const ALT =
  "Search results for a winter coat near 02139: a list of places that take coats, with filters for condition and how to give.";

export function ResultsPreview() {
  return (
    <section className="overflow-x-clip">
      <ContainerScroll
        titleComponent={
          <div className="flex flex-col items-center gap-5 px-4 pb-20 md:pb-24">
            <h2 className="page-title">
              Know who takes it<br />before you load the car
            </h2>
            <p className="lede max-w-xl">
              Every place shows what it takes, what it turns away, and how far it is from you.
            </p>
          </div>
        }
      >
        <Image
          src="/preview/results-mobile.png"
          alt={ALT}
          width={1170}
          height={1560}
          sizes="100vw"
          draggable={false}
          className="h-full w-full object-cover object-top md:hidden"
        />
        <Image
          src="/preview/results-desktop.png"
          alt={ALT}
          width={2480}
          height={1520}
          sizes="1024px"
          draggable={false}
          className="hidden h-full w-full object-cover object-top md:block"
        />
      </ContainerScroll>
    </section>
  );
}
