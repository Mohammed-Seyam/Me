import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { EngineeringApproach } from "@/components/sections/EngineeringApproach";
import { EngineeringLab } from "@/components/sections/EngineeringLab";
import { Hero } from "@/components/sections/Hero";
import { SelectedSystems } from "@/components/sections/SelectedSystems";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SelectedSystems />
      <EngineeringApproach />
      <EngineeringLab />
      <About />
      <Contact />
    </>
  );
}
