import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface OrganizationDialogProps {
  organization: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const OrganizationDialog = ({ organization: selectedOrg, open, onOpenChange }: OrganizationDialogProps) => {
  const { t } = useLanguage();
  const [logoError, setLogoError] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  
  const websiteUrl = selectedOrg?.Website || selectedOrg?.Company_Website;
  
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            {domain && !logoError ? (
              <div className="relative w-8 h-8 flex-shrink-0">
                {!logoLoaded && <Building2 className="w-8 h-8 text-primary absolute" />}
                <img
                  src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
                  alt={`${selectedOrg?.Unit_Name || selectedOrg?.Name} logo`}
                  className={`w-8 h-8 object-contain transition-opacity duration-200 ${logoLoaded ? 'opacity-100' : 'opacity-0'}`}
                  onLoad={() => setLogoLoaded(true)}
                  onError={() => setLogoError(true)}
                />
              </div>
            ) : (
              <Building2 className="w-8 h-8 text-primary" />
            )}
            {selectedOrg?.Unit_Name || selectedOrg?.Name}
          </DialogTitle>
        </DialogHeader>
        
        {selectedOrg && (
          <div className="space-y-6 pt-4">
            {/* Basic Info */}
            <div className="flex flex-wrap gap-2">
              {selectedOrg.Type_of_Stakeholder && (
                <Badge variant="secondary">{selectedOrg.Type_of_Stakeholder}</Badge>
              )}
              {selectedOrg.Sector && (
                <Badge variant="outline">{selectedOrg.Sector}</Badge>
              )}
            </div>

            {/* Short Summary */}
            {selectedOrg.Short_Summary && (
              <div>
                <h3 className="font-semibold mb-2">{t("dialog.summary")}</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{selectedOrg.Short_Summary}</p>
              </div>
            )}

            {/* Full Description */}
            {selectedOrg.Description && (
              <div>
                <h3 className="font-semibold mb-2">{t("dialog.description")}</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{selectedOrg.Description}</p>
              </div>
            )}

            {/* Contact Information */}
            <div className="space-y-3">
              <h3 className="font-semibold">{t("dialog.contact")}</h3>
              
              {selectedOrg.Company_Address && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{selectedOrg.Company_Address}</span>
                </div>
              )}
              
              {selectedOrg.Website && (
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <a
                    href={selectedOrg.Website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {selectedOrg.Website}
                  </a>
                </div>
              )}
            </div>

            {/* Additional Fields */}
            {Object.entries(selectedOrg)
              .filter(([key, value]) => 
                value && 
                !['_id', '_creator', '_ctime', '_last_modifier', '_mtime', '_archived', '_locked', '_locked_by',
                  'Unit_Name', 'Name', 'Company_Name', 'Stakeholder', 'Short_Summary', 'Description', 'Type_of_Stakeholder', 
                  'Sector', 'Domain', 'Company_Address', 'Company_Website', 'Website', 'Latitude', 'Longitude', 
                  'Location', 'Federal_States', 'Core_Aerospace', 'Aerospace_Support_Enabling_Services', 
                  'Aerospace_Applications_End_Users'].includes(key)
              )
              .map(([key, value]) => (
                <div key={key}>
                  <h3 className="font-semibold mb-2">{key.replace(/_/g, ' ')}</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{String(value)}</p>
                </div>
              ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
