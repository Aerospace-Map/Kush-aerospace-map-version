import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Globe, Building2, Users, GraduationCap, TrendingUp, FlaskConical, Landmark, Briefcase, ExternalLink } from "lucide-react";

// Helper function to get icon based on organization type
const getTypeIcon = (type: any) => {
  const typeStr = Array.isArray(type) ? type[0] : String(type || "");
  const typeLower = typeStr.toLowerCase();
  if (typeLower.includes("company")) return Building2;
  if (typeLower.includes("association")) return Users;
  if (typeLower.includes("student") || typeLower.includes("club")) return GraduationCap;
  if (typeLower.includes("venture") || typeLower.includes("capital")) return TrendingUp;
  if (typeLower.includes("university") || typeLower.includes("research")) return FlaskConical;
  if (typeLower.includes("government")) return Landmark;
  return Briefcase;
};

interface OrganizationCardProps {
  organization: any;
  onClick?: () => void;
}

export const OrganizationCard = ({ organization: org, onClick }: OrganizationCardProps) => {
  const TypeIcon = getTypeIcon(org.Type_of_Stakeholder);
  const [logoError, setLogoError] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  
  const websiteUrl = org.Website || org.Company_Website;
  
  const getDomain = (url: string | undefined): string | null => {
    if (!url) return null;
    try {
      const urlWithProtocol = url.startsWith('http') ? url : `https://${url}`;
      return new URL(urlWithProtocol).hostname;
    } catch {
      return null;
    }
  };
  
  const domain = getDomain(websiteUrl);
  
  return (
    <Card
      className="group hover:border-primary transition-all duration-300 hover:shadow-glow-primary cursor-pointer"
      onClick={onClick}
    >
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between">
          {domain && !logoError ? (
            <div className="relative w-8 h-8 flex-shrink-0">
              {!logoLoaded && <TypeIcon className="w-8 h-8 text-primary absolute" />}
              <img
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
                alt={`${org.Unit_Name || org.Name} logo`}
                className={`w-8 h-8 object-contain transition-opacity duration-200 ${logoLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setLogoLoaded(true)}
                onError={() => setLogoError(true)}
              />
            </div>
          ) : (
            <TypeIcon className="w-8 h-8 text-primary flex-shrink-0" />
          )}
          {org.Domain && <Badge variant="secondary">{org.Domain}</Badge>}
        </div>
        
        <CardTitle className="text-xl">{org.Unit_Name || org.Name}</CardTitle>
        
        {org.Type_of_Stakeholder && (
          <CardDescription className="text-muted-foreground">
            {org.Type_of_Stakeholder}
          </CardDescription>
        )}
        
        {org.Short_Summary && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {org.Short_Summary}
          </p>
        )}
        
        {org.Company_Address && (
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{org.Company_Address}</span>
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        {(org.Website || org.Company_Website) && (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={(e) => {
              e.stopPropagation();
              window.open(org.Website || org.Company_Website, '_blank', 'noopener,noreferrer');
            }}
          >
            <Globe className="w-4 h-4 mr-2" />
            Website
            <ExternalLink className="w-3 h-3 ml-2" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
