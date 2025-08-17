import Link from "next/link";
import { Gamepad2, History, Trophy, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="bg-card border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-headline text-2xl font-semibold tracking-wider">
            <Gamepad2 className="h-8 w-8 text-primary" />
            Phase Master
          </Link>
          <nav className="hidden md:flex items-center gap-2">
            <Button variant="ghost" asChild>
                <Link href="/history">
                    <History className="mr-2 h-4 w-4" />
                    Historial
                </Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/stats">
                    <Trophy className="mr-2 h-4 w-4" />
                    Estadísticas
                </Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/instructions">
                    <HelpCircle className="mr-2 h-4 w-4" />
                    Indicaciones
                </Link>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;