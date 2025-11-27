import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, MapPin, List, MessageCircle, PlusCircle, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/contexts/LanguageContext";
import maeLogo from "@/assets/mae-logo.png";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();

  const navLinks = [
    { path: "/map", label: t("nav.map"), icon: MapPin },
    { path: "/directory", label: t("nav.directory"), icon: List },
    { path: "/submit", label: t("nav.submit"), icon: PlusCircle },
    { path: "/chat", label: t("nav.chat"), icon: MessageCircle },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 sm:h-20">
          {/* Logo Only - Left */}
          <Link to="/" className="flex items-center mr-8">
            <img src={maeLogo} alt="MAE Logo" className="h-8 sm:h-10 w-auto" />
          </Link>

          {/* Desktop Navigation - Center/Left-Center */}
          <div className="hidden md:flex items-center space-x-1 flex-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.path} to={link.path}>
                  <Button
                    variant={isActive(link.path) ? "default" : "ghost"}
                    className="flex items-center space-x-2"
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    <span>{link.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Language Toggle - Right */}
          <div className="hidden md:flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                  <Globe className="w-4 h-4" />
                  <span>{language === "en" ? "EN" : "DE"}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage("en")}>
                  🇬🇧 English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("de")}>
                  🇩🇪 Deutsch
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden ml-auto"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link key={link.path} to={link.path} onClick={() => setIsOpen(false)}>
                    <Button
                      variant={isActive(link.path) ? "default" : "ghost"}
                      className="w-full justify-start flex items-center space-x-2"
                    >
                      {Icon && <Icon className="w-4 h-4" />}
                      <span>{link.label}</span>
                    </Button>
                  </Link>
                );
              })}
              
              {/* Language Toggle in Mobile */}
              <div className="pt-2 border-t border-border">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>{language === "en" ? "English" : "Deutsch"}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-full">
                    <DropdownMenuItem onClick={() => setLanguage("en")}>
                      🇬🇧 English
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLanguage("de")}>
                      🇩🇪 Deutsch
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
