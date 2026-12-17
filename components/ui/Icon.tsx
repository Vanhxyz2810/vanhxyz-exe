import type { IconName } from "@/lib/icons.generated";

export interface IconProps {
  name: IconName;
  /** Width and height. Follows the surrounding font size by default. */
  size?: number | string;
  className?: string;
  /** Accessible name. Leave it out when the icon sits next to its own text label. */
  title?: string;
}

/** Draws one icon from the sprite, in the current text colour. */
export function Icon({ name, size = "1em", className, title }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={{ flexShrink: 0 }}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <use href={`/icons/sprite.svg#${name}`} />
    </svg>
  );
}
