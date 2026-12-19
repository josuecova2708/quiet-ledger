import Image from "next/image";
import { instructor } from "@/content";
import { Eyebrow } from "./Eyebrow";

export function Instructor() {
  const { photo } = instructor;
  return (
    <section className="mx-auto flex max-w-[1344px] flex-wrap items-center gap-12 px-8 pb-24">
      <div className="flex aspect-square max-w-[420px] flex-[1_1_300px] items-center justify-center overflow-hidden border border-line-2 bg-panel font-mono text-xs text-hint">
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 768px) 420px, calc(100vw - 64px)"
            className="h-full w-full object-cover"
          />
        ) : (
          instructor.photoPlaceholder
        )}
      </div>
      <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-5">
        <Eyebrow>{instructor.eyebrow}</Eyebrow>
        <h2 className="m-0 text-[clamp(32px,3.6vw,48px)] leading-[1.05] font-extrabold tracking-[-1px]">
          {instructor.name}
        </h2>
        <p className="m-0 max-w-[620px] font-mono text-[15px] leading-[1.75] text-fg-2">{instructor.bio}</p>
      </div>
    </section>
  );
}
