import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { mainNavigation, navigationCta } from "@/config/navigation";
import { MobileNavigation } from "./mobile-navigation";
import { NavbarShell } from "./navbar-shell";
import { NavLinks } from "./nav-link";

export function Navbar() {
  return (
    <NavbarShell>
      <Logo eager className="h-5 w-auto sm:h-6" />
      <nav aria-label="Main" className="hidden lg:block">
        <NavLinks items={mainNavigation} />
      </nav>
      <div className="flex items-center gap-3">
        <span className="hidden sm:block">
          <ButtonLink href={navigationCta.href} size="sm">
            {navigationCta.label}
          </ButtonLink>
        </span>
        <MobileNavigation items={mainNavigation} cta={navigationCta} />
      </div>
    </NavbarShell>
  );
}
