import { Behaviors } from "@/components/Behaviors";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { CallFrame } from "@/components/sections/CallFrame";
import { Contact } from "@/components/sections/Contact";
import { Projects } from "@/components/sections/Projects";
import { Shape } from "@/components/sections/Shape";
import { Skills } from "@/components/sections/Skills";
import { Writeups } from "@/components/sections/Writeups";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Projects />
        <Shape />
        <CallFrame />
        <Writeups />
        <Skills />
        <About />
        <Contact />
      </main>
      <Behaviors />
    </>
  );
}
