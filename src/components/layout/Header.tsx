import Link from "next/link";
import { Gamepad2 } from "lucide-react";

const Header = () => {
  return (
    <header className="bg-card border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-headline text-xl font-semibold">
            <Gamepad2 className="h-7 w-7 text-primary" />
            Phase Master
          </Link>
          <nav className="hidden md:flex items-center gap-2">
            {/* Navigation links can be added here */}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
