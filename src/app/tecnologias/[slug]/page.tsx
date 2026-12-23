import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModuleList } from "@/components/module-list";
import { SectionTitle } from "@/components/section-title";
import { allTracks, domainHref, findTrack, linkTo, modulesOf } from "@/content/catalog";
import { domains } from "@/content/domains";

export const dynamicParams = false;

export function generateStaticParams() {
  return allTracks.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/tecnologias/[slug]">): Promise<Metadata> {
  const track = findTrack((await params).slug);
  return track ? { title: track.title, description: track.description } : {};
}

export default async function TrackPage({ params }: PageProps<"/tecnologias/[slug]">) {
  const track = findTrack((await params).slug);
  if (!track) notFound();
  const domain = domains[track.domain];

  return (
    <div className="mx-auto max-w-[1120px] py-6 md:py-9">
      <header className="max-w-[720px]">
        <Link
          href={domainHref(domain.slug)}
          className="inline-flex min-h-[30px] items-center rounded-full border border-verde px-3 text-[14px] font-semibold text-verde hover:bg-verde-fundo"
        >
          {domain.title}
        </Link>
        <h1 className="mt-3 text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">
          {track.title}
        </h1>
        <p className="mt-2 text-[19px] leading-7 text-verde">{track.description}</p>
        <p className="mt-5 text-[17px] leading-7 text-texto-2">{track.intro}</p>
        {track.prerequisites.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <p id="antes" className="font-semibold">Antes de começar, conheça:</p>
            <ul aria-labelledby="antes" className="flex flex-wrap gap-2">
              {track.prerequisites.map((slug) => {
                const { title, href } = linkTo(slug);
                return <li key={slug}><Link href={href} className="botao">{title}</Link></li>;
              })}
            </ul>
          </div>
        )}
      </header>

      <section aria-labelledby="modulos" className="mt-10">
        <SectionTitle id="modulos">Módulos</SectionTitle>
        <ModuleList modules={modulesOf(track.slug)} />
      </section>
    </div>
  );
}
