import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { Button } from "./ui";

type Props = {
  title: string;
  children: ReactNode;
  /** treść na pełną szerokość, np. lista projektów */
  extra?: ReactNode;
};

export default function SubPage({ title, children, extra }: Props) {
  return (
    <>
      <Header />
      <main id="tresc" className="sub container">
        <div className="sub__head">
          <h1>{title}</h1>
          <div className="sub__intro">
            <p className="lead">{children}</p>
            <Button href="/#portfolio" variant="quiet">
              Całe portfolio
            </Button>
          </div>
        </div>
        {extra}
      </main>
      <Footer />
    </>
  );
}
