import { countries, type Country } from "@/types";

/** Real flag image (emoji flags don't render on Windows). */
export const Flag = ({ country, size = 24 }: { country: Country; size?: number }) => (
  <img
    src={`/flags/${country}.png`}
    alt=""
    width={Math.round(size * 1.35)}
    height={size}
    loading="lazy"
    className="rounded-[3px] shadow-sm ring-1 ring-slate-200/60 object-cover"
    style={{ height: size }}
  />
);

export const countryLabel = (country: Country): string => countries[country].label;
