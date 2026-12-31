import Image from "next/image";
import { ProjectLink } from "@/components/project-link";
import type { ShowcaseProject } from "@/lib/showcase";

const BIG_COUNT = 2;

const BIG = {
  item: "lg:col-span-2",
  name: "text-3xl sm:text-4xl",
  sizes: "(min-width: 1024px) 620px, (min-width: 640px) 50vw, 100vw",
};

const SMALL = {
  item: "",
  name: "text-3xl sm:text-2xl",
  sizes: "(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw",
};

function ShowcaseItem({
  item: { project, screenshot },
  isBig,
}: {
  item: ShowcaseProject;
  isBig: boolean;
}) {
  const size = isBig ? BIG : SMALL;

  return (
    <li className={size.item}>
      <ProjectLink project={project} nameClassName={size.name}>
        <span className="mb-4 block aspect-3/2 w-full overflow-hidden rounded-2xl bg-white/5">
          <Image
            src={screenshot.image}
            alt=""
            sizes={size.sizes}
            preload={isBig}
            style={{ objectPosition: screenshot.position }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 group-focus-visible:scale-105"
          />
        </span>
      </ProjectLink>
    </li>
  );
}

/** The projects you can see, with the first two shown bigger. */
export function ProjectShowcase({ items }: { items: ShowcaseProject[] }) {
  return (
    <ul className="grid w-full gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, index) => (
        <ShowcaseItem
          key={item.project.id}
          item={item}
          isBig={index < BIG_COUNT}
        />
      ))}
    </ul>
  );
}
