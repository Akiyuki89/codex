import { HeroDiagram } from "./hero-diagram";
import { MeshWave } from "./mesh-wave";

export function Hero() {
  return (
    <section
      aria-labelledby="titulo-inicial"
      className="@container relative -mx-(--margem) px-(--margem) overflow-x-clip pt-5 pb-8 xl:pb-[10px]"
    >
      <div className="flex flex-col gap-9 @min-[900px]:gap-3 @min-[900px]:flex-row @min-[900px]:items-start @min-[900px]:justify-between">
        <div className="relative z-10 xl:pl-4">
          <p className="inline-flex h-[30px] items-center rounded-full border border-verde px-3 text-[12px] font-bold tracking-[0.04em] text-verde md:text-[14px]">
            BIBLIOTECA DE CONHECIMENTO
          </p>
          <h1
            id="titulo-inicial"
            className="mt-[9px] text-[clamp(26px,7.2vw,48px)] leading-[1.04] font-extrabold tracking-[-0.018em]"
          >
            Entenda a programação.
            <span className="block text-verde">De verdade.</span>
          </h1>
          <p className="mt-[11px] max-w-[660px] text-[17px] leading-7 text-texto-2 md:text-[17px] @min-[1250px]:text-[18.5px]">
            Explore os conceitos por trás do código, da lógica à arquitetura de sistemas.
          </p>
        </div>
        <div className="relative @min-[900px]:mr-0 @min-[900px]:min-w-[300px] @min-[900px]:flex-1 @min-[1250px]:mr-[88px]">
          <MeshWave className="absolute -inset-x-(--margem) -bottom-6 h-[210px] w-[calc(100%+2*var(--margem))] max-w-none @min-[900px]:-bottom-8 @min-[900px]:-left-12 @min-[900px]:w-[calc(100%+48px+var(--margem))] @min-[1250px]:w-[calc(100%+136px+var(--margem))]" />
          <HeroDiagram className="relative mx-auto max-w-[394px] @min-[900px]:mr-0" />
        </div>
      </div>
    </section>
  );
}
