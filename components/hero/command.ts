/** Lets other components, such as the command palette, operate the hero. */
export const PROGRAM_EVENT = "program";

export interface ProgramCommand {
  run?: "normal" | "traced";
  view?: "graph" | "assembly" | "hex";
}

export const sendToProgram = (command: ProgramCommand) =>
  window.dispatchEvent(new CustomEvent(PROGRAM_EVENT, { detail: command }));
