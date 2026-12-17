import { Arrow } from "@/components/ui/Arrow";
import { Icon } from "@/components/ui/Icon";
import { projects, toolIcon } from "@/data/portfolio-data";

export function Projects() {
  return (
    <section id="projects" className="page section">
      <h2 className="title">Selected projects</h2>
      <div className="projects" data-track>
        {projects.map((project) => (
          <article key={project.id} id={project.id} className="project" data-item>
            <p className="project-meta">
              <span>{project.year}</span>
              <span>{project.kind}</span>
            </p>
            <div>
              <h3 className="project-name">
                {project.url ? (
                  <a href={project.url}>
                    {project.slug}
                    <Arrow to="out" size={18} />
                  </a>
                ) : (
                  project.slug
                )}
                <span className="project-wire" aria-hidden="true" />
              </h3>
              <p className="project-text">{project.description}</p>
            </div>
            <ul className="project-stack" aria-label="Built with">
              {project.stack.map((tool, i) => {
                const icon = toolIcon(tool);
                return (
                  <li key={tool} data-tool={tool} style={{ "--i": i } as React.CSSProperties}>
                    {icon ? (
                      <Icon name={icon} size="1.125rem" />
                    ) : (
                      <span className="no-icon" aria-hidden="true" />
                    )}
                    {tool}
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
