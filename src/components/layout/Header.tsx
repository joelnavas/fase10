import Link from "next/link";
import { Gamepad2, History, Trophy, HelpCircle, Menu, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";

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
             <Button variant="ghost" asChild>
                <Link href="/github">
                    <Github className="mr-2 h-4 w-4" />
                    GitHub
                </Link>
            </Button>
          </nav>
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Abrir menú</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[240px]">
                  <nav className="flex flex-col gap-4 mt-8">
                     <SheetClose asChild>
                        <Link href="/" className="flex items-center gap-2 font-headline text-2xl font-semibold mb-4">
                            <Gamepad2 className="h-8 w-8 text-primary" />
                            Phase Master
                        </Link>
                     </SheetClose>
                     <SheetClose asChild>
                        <Button variant="ghost" className="justify-start" asChild>
                            <Link href="/history">
                                <History className="mr-2 h-4 w-4" />
                                Historial
                            </Link>
                        </Button>
                     </SheetClose>
                     <SheetClose asChild>
                        <Button variant="ghost" className="justify-start" asChild>
                            <Link href="/stats">
                                <Trophy className="mr-2 h-4 w-4" />
                                Estadísticas
                            </Link>
                        </Button>
                     </SheetClose>
                     <SheetClose asChild>
                        <Button variant="ghost" className="justify-start" asChild>
                            <Link href="/instructions">
                                <HelpCircle className="mr-2 h-4 w-4" />
                                Indicaciones
                            </Link>
                        </Button>
                     </SheetClose>
                      <SheetClose asChild>
                        <Button variant="ghost" className="justify-start" asChild>
                            <Link href="/github">
                                <Github className="mr-2 h-4 w-4" />
                                GitHub
                            </Link>
                        </Button>
                     </SheetClose>
                  </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
