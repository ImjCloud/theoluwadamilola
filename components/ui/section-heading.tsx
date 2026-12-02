import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({ eyebrow, title, description, align = "left", className }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display mt-4 text-balance text-2xl leading-[1.15] text-ink sm:text-3xl lg:text-[2.35rem]">{title}</h2>
      {description ? <p className="mt-5 text-pretty text-base leading-7 text-muted sm:text-base">{description}</p> : null}
    </div>
  );
}
