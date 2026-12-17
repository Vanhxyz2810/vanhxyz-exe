import { CopyButton } from "@/components/CopyButton";
import { Arrow } from "@/components/ui/Arrow";
import { Icon } from "@/components/ui/Icon";
import { contact, profile } from "@/data/portfolio-data";

export function Contact() {
  return (
    <section id="contact" className="page section">
      <h2 className="title">Contact</h2>
      <p className="contact-intro">{contact.intro}</p>

      <p className="contact-mail">
        <a id="mail-address" href={`mailto:${profile.email}`} className="link">
          {profile.email}
        </a>
      </p>
      <div className="contact-actions">
        <CopyButton
          text={profile.email}
          label="Copy address"
          done="Address copied"
          selectId="mail-address"
          className="button button-main"
        />
        <p>
          Or start an email about a{" "}
          {contact.subjects.map((subject, i) => (
            <span key={subject}>
              <a
                className="link"
                href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}`}
              >
                {subject === "CTF team" ? subject : subject.toLowerCase()}
              </a>
              {i < contact.subjects.length - 2 ? ", a " : i === contact.subjects.length - 2 ? " or a " : "."}
            </span>
          ))}
        </p>
      </div>

      <ul className="socials">
        {contact.socials.map(({ platform, handle, url, icon }) => {
          const body = (
            <>
              {icon && <Icon name={icon} size="1.75rem" />}
              <span>
                <span className="block">
                  {platform}
                  {url && <Arrow to="out" size={14} />}
                </span>
                <span className="socials-handle">{handle}</span>
              </span>
            </>
          );
          return (
            <li key={platform}>
              {url ? (
                <a href={url} rel="me">
                  {body}
                </a>
              ) : (
                <div>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
