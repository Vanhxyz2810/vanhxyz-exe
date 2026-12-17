import { Fragment } from "react";
import { Mentions } from "@/components/ui/Mentions";
import { about, timeline } from "@/data/portfolio-data";

export function About() {
  return (
    <section id="about" className="page section">
      <h2 className="title">About</h2>
      <div className="about">
        <div className="about-story">
          {about.story.map((paragraph) => (
            <p key={paragraph}>
              <Mentions>{paragraph}</Mentions>
            </p>
          ))}
        </div>
        <div className="about-side">
          <p className="about-stats">
            So far:{" "}
            {about.stats.map((stat, i) => (
              <Fragment key={stat.label}>
                <span className="whitespace-nowrap">
                  <b>{stat.value}</b> {stat.label}
                </span>
                {i < about.stats.length - 1 ? ", " : "."}
              </Fragment>
            ))}
          </p>
          <div>
            <h3>Learning now</h3>
            <ul>
              {about.learning.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <h3 className="subtitle">How I got here</h3>
      <ol className="timeline" data-track>
        {timeline.map((event) => (
          <li key={event.year} data-item>
            <span className="timeline-year">{event.year}</span>
            <div>
              <h4>{event.title}</h4>
              <p>{event.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
