import { Arrow } from "@/components/ui/Arrow";
import { writeups } from "@/data/portfolio-data";

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export function Writeups() {
  return (
    <section id="writeups" className="page section">
      <h2 className="title">Write-ups</h2>
      <div className="projects">
        {writeups.map((writeup) => (
          <article key={writeup.slug} className="project writeup">
            <p className="project-meta">
              <time dateTime={writeup.date}>{formatDate(writeup.date)}</time>
              <span>{writeup.kind}</span>
            </p>
            <div>
              <h3 className="project-name">
                <a href={`/writeups/${writeup.slug}/`}>{writeup.title}</a>
              </h3>
              <p className="project-text">{writeup.summary}</p>
            </div>
            <Arrow to="out" size={18} />
          </article>
        ))}
      </div>
    </section>
  );
}
