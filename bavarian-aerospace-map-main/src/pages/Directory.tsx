import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import { OrganizationCard } from "@/components/OrganizationCard";
import { OrganizationDialog } from "@/components/OrganizationDialog";
import { ChatbotPopup } from "@/components/ChatbotPopup";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, X, MessageCircle } from "lucide-react";
import { fetchOrganizations } from "@/lib/seatable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";

const Directory = () => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [coreAerospaceFilter, setCoreAerospaceFilter] = useState<string>("all");
  const [supportServicesFilter, setSupportServicesFilter] = useState<string>("all");
  const [applicationsFilter, setApplicationsFilter] = useState<string>("all");

  const { data: organizations = [], isLoading, error } = useQuery({
    queryKey: ["organizations"],
    queryFn: fetchOrganizations,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Get unique values for filters - deduplicate and flatten arrays
  const types = Array.from(new Set(
    organizations
      .map(org => Array.isArray(org.Type_of_Stakeholder) ? org.Type_of_Stakeholder : [org.Type_of_Stakeholder])
      .flat()
      .filter(Boolean)
  ));
  const domains = Array.from(new Set(
    organizations
      .map(org => Array.isArray(org.Domain) ? org.Domain : [org.Domain])
      .flat()
      .filter(Boolean)
  ));
  const coreAerospace = Array.from(new Set(
    organizations
      .map(org => Array.isArray(org.Core_Aerospace) ? org.Core_Aerospace : [org.Core_Aerospace])
      .flat()
      .filter(Boolean)
  ));
  const supportServices = Array.from(new Set(
    organizations
      .map(org => Array.isArray(org.Aerospace_Support_Enabling_Services) ? org.Aerospace_Support_Enabling_Services : [org.Aerospace_Support_Enabling_Services])
      .flat()
      .filter(Boolean)
  ));
  const applications = Array.from(new Set(
    organizations
      .map(org => Array.isArray(org.Aerospace_Applications_End_Users) ? org.Aerospace_Applications_End_Users : [org.Aerospace_Applications_End_Users])
      .flat()
      .filter(Boolean)
  ));

  const filteredOrganizations = organizations.filter((org) => {
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        org.Name?.toLowerCase().includes(query) ||
        org.Short_Summary?.toLowerCase().includes(query) ||
        org.Description?.toLowerCase().includes(query) ||
        org.Domain?.toLowerCase().includes(query) ||
        org.Location?.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }
    
    // Helper function to check if a field (which might be array or string) matches a filter value
    const fieldMatches = (field: any, filterValue: string): boolean => {
      if (!field) return false;
      if (Array.isArray(field)) {
        return field.includes(filterValue);
      }
      return field === filterValue;
    };
    
    // Type filter
    if (typeFilter !== "all" && !fieldMatches(org.Type_of_Stakeholder, typeFilter)) {
      return false;
    }
    
    // Domain filter
    if (domainFilter !== "all" && !fieldMatches(org.Domain, domainFilter)) {
      return false;
    }
    
    // Advanced filters
    if (coreAerospaceFilter !== "all" && !fieldMatches(org.Core_Aerospace, coreAerospaceFilter)) {
      return false;
    }
    
    if (supportServicesFilter !== "all" && !fieldMatches(org.Aerospace_Support_Enabling_Services, supportServicesFilter)) {
      return false;
    }
    
    if (applicationsFilter !== "all" && !fieldMatches(org.Aerospace_Applications_End_Users, applicationsFilter)) {
      return false;
    }
    
    return true;
  });

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 container mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold mb-4">
            {t("directory.title")}
          </h1>
          <p className="text-xl text-muted-foreground">
            {t("directory.subtitle")}
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder={t("directory.searchPlaceholder")}
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t("directory.filterType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("map.allTypes")}</SelectItem>
                {types.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={domainFilter} onValueChange={setDomainFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t("directory.filterDomain")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("map.allDomains")}</SelectItem>
                {domains.map((domain) => (
                  <SelectItem key={domain} value={domain}>{domain}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={coreAerospaceFilter} onValueChange={setCoreAerospaceFilter}>
              <SelectTrigger className="w-[240px]">
                <SelectValue placeholder={t("directory.coreAerospace")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("map.allCoreAerospace")}</SelectItem>
                {coreAerospace.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={supportServicesFilter} onValueChange={setSupportServicesFilter}>
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder={t("directory.supportServices")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("map.allSupport")}</SelectItem>
                {supportServices.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={applicationsFilter} onValueChange={setApplicationsFilter}>
              <SelectTrigger className="w-[260px]">
                <SelectValue placeholder={t("directory.applications")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("map.allApplications")}</SelectItem>
                {applications.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(typeFilter !== "all" || domainFilter !== "all" || coreAerospaceFilter !== "all" || 
              supportServicesFilter !== "all" || applicationsFilter !== "all" || searchQuery) && (
              <Button 
                variant="ghost" 
                onClick={() => {
                  setTypeFilter("all");
                  setDomainFilter("all");
                  setCoreAerospaceFilter("all");
                  setSupportServicesFilter("all");
                  setApplicationsFilter("all");
                  setSearchQuery("");
                }}
              >
                <X className="w-4 h-4 mr-2" />
                {t("directory.clearFilters")}
              </Button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            {isLoading ? t("directory.loading") : `${t("directory.showing")} ${filteredOrganizations.length} ${t("directory.organizations")}`}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-destructive">{t("directory.error")}</p>
          </div>
        )}

        {/* Organizations Grid */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrganizations.map((org) => (
              <OrganizationCard
                key={org._id}
                organization={org}
                onClick={() => setSelectedOrg(org)}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredOrganizations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t("directory.noResults")}</p>
          </div>
        )}
      </div>

      <OrganizationDialog
        organization={selectedOrg}
        open={!!selectedOrg}
        onOpenChange={(open) => !open && setSelectedOrg(null)}
      />

      {/* Floating Chatbot Button */}
      {!chatOpen && (
        <Button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-40"
          size="icon"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      )}

      {/* Chatbot Popup */}
      {chatOpen && <ChatbotPopup onClose={() => setChatOpen(false)} />}
    </div>
  );
};

export default Directory;
