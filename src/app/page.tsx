import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Register from "@/components/Register";
import Stage from "@/components/Stage";
import { Button, DISCORD_URL } from "@/components/ui";

export default function Home() {
  return (
    <>
      <Header />
      <main id="tresc">
        {/* Model po prawej stoi w miejscu, a tekst po lewej prowadzi go przez etapy (data-stage). */}
        <div className="build container">
          <section className="hero" data-stage>
            <h1>
              <span>Strony,</span> <span>które</span> <span>zostają</span> <span>w pamięci</span>
            </h1>
            <p className="lead">Projektuję i programuję strony, sklepy i aplikacje, od szkicu po wdrożenie.</p>
            <div className="actions">
              <Button href={DISCORD_URL} external>
                Zamów projekt
              </Button>
              <Button href="/#portfolio" variant="quiet">
                Portfolio
              </Button>
            </div>
          </section>

          <Stage />

          <section className="steps" aria-label="Od szkicu po wdrożenie">
            <div className="step" data-stage>
              <h2>Szkic</h2>
              <p className="lead">Najpierw układ. Same linie, jeszcze bez koloru.</p>
            </div>
            <div className="step" data-stage>
              <h2>Projekt</h2>
              <p className="lead">Każdy przycisk, pole i karta dostaje swoje miejsce.</p>
            </div>
            <div className="step" data-stage>
              <h2>Wdrożenie</h2>
              <p className="lead">
                Gotowa strona w kodzie. To <Link href="/portfolio/panele">ZelekIcons</Link>, zbudowane w Next.js.
              </p>
            </div>
          </section>
        </div>

        <Register />
      </main>
      <Footer />
    </>
  );
}
