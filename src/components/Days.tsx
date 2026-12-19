import { days } from "@/content";
import { Eyebrow } from "./Eyebrow";

export function Days() {
  return (
    <section className="mx-auto flex max-w-[1344px] flex-col gap-11 px-8 py-24">
      <Eyebrow>{days.eyebrow}</Eyebrow>
      <h2 className="m-0 text-[clamp(36px,4.5vw,60px)] leading-none font-extrabold tracking-[-1.5px]">
        {days.title} <span className="pixel tracking-normal">{days.titleAccent}</span>
      </h2>
      <ol className="m-0 flex list-none flex-col border-t border-line-2 p-0">
        {days.items.map((item) => (
          <li
            key={item.day}
            data-reveal="row"
            className="flex flex-wrap items-baseline gap-x-10 gap-y-3 border-b border-line-2 py-7"
          >
            <span className="day-label pixel flex-[0_0_120px] text-xl leading-[normal] text-accent">{item.day}</span>
            <h3 className="m-0 flex-[1_1_280px] text-[26px] leading-[normal] font-bold tracking-[-.5px]">{item.title}</h3>
            <p className="m-0 flex-[1_1_320px] font-mono text-sm leading-[1.7] text-muted">{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
