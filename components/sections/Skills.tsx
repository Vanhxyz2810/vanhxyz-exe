import { SkillSignal } from "@/components/skills/SkillSignal";
import { ToolDust } from "@/components/skills/ToolDust";
import { Icon } from "@/components/ui/Icon";
import { Mentions } from "@/components/ui/Mentions";
import { skills, toolGroups, type Tool, type ToolGroup } from "@/data/portfolio-data";

const [primary, ...others] = toolGroups;
const rest = others.filter((group) => !group.secondary);
const folded = others.filter((group) => group.secondary);

export function Skills() {
  return (
    <section id="skills" className="page section">
      <h2 className="title">Skills</h2>
      <div className="skills-read">
        <SkillSignal />
        <dl className="skills">
          {skills.map((skill) => (
            <div key={skill.name}>
              <dt>{skill.name}</dt>
              <dd>
                <Mentions>{skill.detail}</Mentions>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <h3 className="subtitle">Tools</h3>
      <div className="tools-stage">
        <ul className="tools-primary">
          {primary.tools.map((tool) => (
            <li key={tool.name}>
              <ToolEntry tool={tool} size="2.25rem" />
            </li>
          ))}
        </ul>
        <ToolDust />
      </div>

      <ToolGroups groups={rest} />
      <details className="tools-more">
        <summary>{folded.map((group) => group.title).join(" and ").replace(/ M/, " m")}</summary>
        <ToolGroups groups={folded} />
      </details>
    </section>
  );
}

function ToolGroups({ groups }: { groups: ToolGroup[] }) {
  return (
    <dl className="tools-rest">
      {groups.map((group) => (
        <div key={group.title}>
          <dt>{group.title}</dt>
          <dd>
            <ul>
              {group.tools.map((tool) => (
                <li key={tool.name}>
                  <ToolEntry tool={tool} size="1.125rem" />
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Pointing at a tool marks it everywhere else it is mentioned. */
function ToolEntry({ tool, size }: { tool: Tool; size: string }) {
  return (
    <span className="tool" data-tool={tool.name}>
      {tool.icon && <Icon name={tool.icon} size={size} />}
      <span className="tool-name">{tool.name}</span>
    </span>
  );
}
