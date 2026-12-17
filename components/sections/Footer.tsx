import { profile } from "@/data/portfolio-data";
import { program } from "@/lib/program";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page flex flex-col gap-x-12 gap-y-2 py-8 md:flex-row md:justify-between">
        <p className="whitespace-nowrap">© 2026 {profile.name}</p>
        <p className="max-w-[68ch]">
          The {program.bytes.length}-byte program on the front page is assembled from the same data as
          the rest of the site. Logos belong to their owners; the GDB fish is by Jamie
          Guinan and Andreas Arnez, CC BY-SA 3.0 US.{" "}
          <a href="/icons/credits.txt" className="link">
            All icon credits
          </a>
        </p>
      </div>
    </footer>
  );
}
