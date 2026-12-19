import { problem } from "@/content";
import { Eyebrow } from "./Eyebrow";

export function Problem() {
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto flex max-w-[1344px] flex-col gap-11 px-8 py-[88px]">
        <Eyebrow>{problem.eyebrow}</Eyebrow>
        <h2 className="m-0 max-w-[900px] text-[clamp(36px,4.5vw,60px)] leading-none font-extrabold tracking-[-1.5px]">
          {problem.title}
        </h2>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-px border border-line bg-line p-0">
          {problem.items.map((item) => (
            <li key={item.label} data-reveal="glitch" className="flex flex-col gap-3.5 bg-surface p-8">
              <h3 className="glitch pixel m-0 text-[22px] leading-[normal] text-accent">{item.label}</h3>
              <p className="m-0 font-mono text-sm leading-[1.7] text-fg-2">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
