import { IntroGate } from "@/components/IntroGate";
import { Monitor } from "@/components/terminal/Monitor";
import { Terminal } from "@/components/terminal/Terminal";
import { StaticSite } from "@/components/terminal/views";

export default function Home() {
  return (
    <IntroGate>
      <Monitor>
        <Terminal />
      </Monitor>
      <noscript>
        <StaticSite />
      </noscript>
    </IntroGate>
  );
}
