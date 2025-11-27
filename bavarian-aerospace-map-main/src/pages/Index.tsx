import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin, List, MessageCircle, Sparkles, Building2, Users, Globe, Linkedin, Youtube, Mail } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import Navigation from "@/components/Navigation";

const Index = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen">
      <Navigation />
      
      {/* Hero Section with Enhanced Cinematic Effects */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Video Background with Parallax Effect */}
        <div className="absolute inset-0 z-0" style={{ transform: 'translateZ(0)' }}>
          <video 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover opacity-40"
            style={{ transform: 'scale(1.1)' }}
          >
            <source src="/hero-video.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/70 to-background" />
        </div>

        {/* Hero Content with Staggered Animations */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h1 
              className="text-5xl sm:text-6xl md:text-7xl font-display font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent"
              style={{
                animation: 'fadeInUp 1s ease-out',
                textShadow: '0 0 40px rgba(0, 188, 212, 0.3)',
              }}
            >
              {t("hero.title")}
            </h1>
            <p 
              className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto"
              style={{
                animation: 'fadeInUp 1s ease-out 0.2s both',
              }}
            >
              {t("hero.subtitle")}
            </p>
            <div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              style={{
                animation: 'fadeInUp 1s ease-out 0.4s both',
              }}
            >
              <Link to="/map">
                <Button size="lg" className="w-full sm:w-auto shadow-glow-primary hover:scale-105 transition-transform">
                  <MapPin className="w-5 h-5 mr-2" />
                  {t("hero.exploreMap")}
                </Button>
              </Link>
              <Link to="/directory">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto hover:scale-105 transition-transform">
                  <List className="w-5 h-5 mr-2" />
                  {t("hero.viewDirectory")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section with Reveal Animation */}
      <section className="py-20 bg-card border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2 hover:scale-105 transition-transform">
              <Building2 className="w-12 h-12 mx-auto text-primary mb-4" />
              <div className="text-4xl sm:text-5xl font-bold text-primary">500+</div>
              <div className="text-muted-foreground">{t("stats.organizations")}</div>
            </div>
            <div className="space-y-2 hover:scale-105 transition-transform">
              <Users className="w-12 h-12 mx-auto text-accent mb-4" />
              <div className="text-4xl sm:text-5xl font-bold text-accent">50+</div>
              <div className="text-muted-foreground">{t("stats.sectors")}</div>
            </div>
            <div className="space-y-2 hover:scale-105 transition-transform">
              <Sparkles className="w-12 h-12 mx-auto text-primary mb-4" />
              <div className="text-2xl sm:text-3xl font-bold text-primary">One Hub</div>
              <div className="text-muted-foreground">{t("stats.hub")}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              {t("features.title")}
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t("features.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Interactive Map Card */}
            <div className="group relative bg-gradient-card rounded-xl p-8 border border-border hover:border-primary transition-all duration-300 hover:shadow-glow-primary hover:scale-105">
              <div className="absolute inset-0 bg-primary/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <MapPin className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-display font-bold mb-3">{t("features.mapTitle")}</h3>
              <p className="text-muted-foreground mb-6">
                {t("features.mapDesc")}
              </p>
              <Link to="/map">
                <Button variant="outline" className="w-full">
                  {t("features.mapBtn")}
                </Button>
              </Link>
            </div>

            {/* Searchable Directory Card */}
            <div className="group relative bg-gradient-card rounded-xl p-8 border border-border hover:border-primary transition-all duration-300 hover:shadow-glow-primary hover:scale-105">
              <div className="absolute inset-0 bg-primary/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <List className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-display font-bold mb-3">{t("features.directoryTitle")}</h3>
              <p className="text-muted-foreground mb-6">
                {t("features.directoryDesc")}
              </p>
              <Link to="/directory">
                <Button variant="outline" className="w-full">
                  {t("features.directoryBtn")}
                </Button>
              </Link>
            </div>

            {/* AI Assistant Card */}
            <div className="group relative bg-gradient-card rounded-xl p-8 border border-border hover:border-accent transition-all duration-300 hover:shadow-glow-accent hover:scale-105">
              <div className="absolute inset-0 bg-accent/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <MessageCircle className="w-12 h-12 text-accent mb-4" />
              <h3 className="text-xl font-display font-bold mb-3">{t("features.chatTitle")}</h3>
              <p className="text-muted-foreground mb-6">
                {t("features.chatDesc")}
              </p>
              <Link to="/chat">
                <Button variant="outline" className="w-full">
                  {t("features.chatBtn")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
            {t("cta.title")}
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t("cta.subtitle")}
          </p>
          <Link to="/submit">
            <Button size="lg" className="shadow-glow-primary hover:scale-105 transition-transform">
              {t("cta.button")}
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4">
            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a 
                href="https://www.munich-aerospace.de/en/about/munich-aerospace/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Munich Aerospace Website"
              >
                <Globe className="w-5 h-5" />
              </a>
              <a 
                href="https://www.linkedin.com/company/munichaerospace/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Munich Aerospace LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a 
                href="https://www.youtube.com/@munichaerospace3495/featured" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Munich Aerospace YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a 
                href="mailto:info@munich-aerospace.de"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Email Munich Aerospace"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
            {/* Copyright */}
            <p className="text-center text-muted-foreground text-sm">{t("footer.copyright")}</p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Index;
