"use client";

import { OVERVIEW_COPY } from "@/lib/overview-copy";
import { useStartLoaderDone } from "@/lib/start-loader-store";

const REVEAL =
  "motion-safe:animate-[visuals-fade-up_0.55s_ease-out_backwards]";

function revealDelay(index: number) {
  return { animationDelay: `${index * 70}ms` };
}

export function OverviewStatement() {
  const startDone = useStartLoaderDone();

  return (
    <section
      data-reveal-gate={startDone ? "open" : "closed"}
      className="w-full"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:gap-12 lg:gap-16">
        <h1 className="text-[clamp(1.65rem,3.1vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.035em] text-foreground">
          <span className={`block md:whitespace-nowrap ${REVEAL}`} style={revealDelay(0)}>
            {OVERVIEW_COPY.lineOne}
          </span>
          <span
            className={`mt-1 block md:whitespace-nowrap ${REVEAL}`}
            style={revealDelay(1)}
          >
            {OVERVIEW_COPY.lineTwoLead}{" "}
            <span className="text-muted">{OVERVIEW_COPY.lineTwoAccent}</span>
          </span>
        </h1>
        <p
          className={`max-w-[22rem] pb-1 text-sm font-normal leading-relaxed tracking-normal text-muted md:max-w-[16rem] lg:max-w-[18rem] ${REVEAL}`}
          style={revealDelay(2)}
        >
          {OVERVIEW_COPY.body}
        </p>
      </div>
    </section>
  );
}
