import { Fragment } from "react";

const TOKEN = /\b([re](?:ax|cx|dx|di|si|bp|sp))\b|(0x[0-9A-F]+|\b\d+\b)|\b(traced|decode|exit)\b/g;

/** Colours operands, and names registers so eax and rax highlight together. */
export function Operands({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [whole, register, number, label] = match;
    parts.push(
      text.slice(last, match.index),
      <span
        key={match.index}
        className={register ? "t-reg" : number ? "t-num" : "t-label"}
        data-tok={register ? register.slice(1) : (number ?? label)}
      >
        {whole}
      </span>,
    );
    last = match.index + whole.length;
  }
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
      {text.slice(last)}
    </>
  );
}
