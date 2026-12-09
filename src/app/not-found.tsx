import { ArrowLeft } from "lucide-react";
import { BrandCurves, GridBackdrop } from "@/components/brand/brand-curves";
import { LogoMark } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <GridBackdrop />
      <BrandCurves className="absolute -right-24 bottom-0 h-72 w-[760px] opacity-70" />
      <Container className="relative flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <LogoMark className="h-10" />
        <p className="mt-8 font-mono text-sm tracking-[0.2em] text-fg-accent">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">Page not found</h1>
        <p className="mt-4 max-w-md text-lg text-fg-secondary">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <ButtonLink href="/" className="mt-10" variant="secondary">
          <ArrowLeft aria-hidden />
          Back to home
        </ButtonLink>
      </Container>
    </section>
  );
}
