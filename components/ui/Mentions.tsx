import { toolGroups } from "@/data/portfolio-data";

const names = toolGroups
  .flatMap((group) => group.tools.map((tool) => tool.name))
  // "C" and "Go" are also ordinary words and letters, so leave them alone.
  .filter((name) => name.length > 2)
  .sort((a, b) => b.length - a.length);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = new RegExp(`(?<!\\w)(${names.map(escape).join("|")})(?!\\w)`);

/** Text in which every tool name can be marked along with the tool itself. */
export function Mentions({ children }: { children: string }) {
  return children.split(pattern).map((part, i) =>
    i % 2 ? (
      <span key={i} data-tool={part}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
