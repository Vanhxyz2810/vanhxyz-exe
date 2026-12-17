import { profile, projects } from "@/data/portfolio-data";
import { buildElf } from "@/lib/elf";

/** The hero executable, assembled from the same data the page renders. */
export const program = buildElf({
  name: profile.name,
  role: profile.role,
  email: profile.email,
  projects,
});

const asHex = program.bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Recreates and runs the file on x86-64 Linux. */
export const shellCommand =
  `echo ${asHex} | xxd -r -p > vanhxyz.elf && chmod +x vanhxyz.elf && ./vanhxyz.elf`;
