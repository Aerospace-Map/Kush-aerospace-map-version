import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Navigation from "@/components/Navigation";
import { OrganizationDialog } from "@/components/OrganizationDialog";
import { fetchOrganizations } from "@/lib/seatable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronDown, X } from "lucide-react";
import { createRoot } from "react-dom/client";
import { OrganizationCard } from "@/components/OrganizationCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useLanguage } from "@/contexts/LanguageContext";

// Get marker color based on organization type
const getMarkerColor = (type: string | string[]): string => {
  const typeStr = Array.isArray(type) ? type[0] : type;
  const typeMap: Record<string, string> = {
    'Company': '#DC2626', // Red
    'Research Institute': '#2563EB', // Blue
    'Government / Authority': '#16A34A', // Green
    'University': '#9333EA', // Purple
    'Association': '#EA580C', // Orange
  };
  return typeMap[typeStr] || '#6B7280'; // Gray for others
};

const Map = () => {
  const { t } = useLanguage();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  
  // Filter states
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [coreAerospaceFilter, setCoreAerospaceFilter] = useState<string>("all");
  const [supportServicesFilter, setSupportServicesFilter] = useState<string>("all");
  const [applicationsFilter, setApplicationsFilter] = useState<string>("all");

  const { data: organizations = [] } = useQuery({
    queryKey: ["organizations"],
    queryFn: fetchOrganizations,
    staleTime: 5 * 60 * 1000,
  });

  // Get unique values for filters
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

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    try {
      console.log("Initializing map with inline OSM raster tiles...");
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: {
          version: 8,
          sources: {
            'osm-tiles': {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              maxzoom: 19,
              attribution: '© OpenStreetMap contributors'
            }
          },
          layers: [
            {
              id: 'osm-layer',
              type: 'raster',
              source: 'osm-tiles'
            }
          ]
        },
        center: [11.5820, 48.1351], // Munich, Germany
        zoom: 6,
        pitch: 0,
      });

      map.current.addControl(new maplibregl.NavigationControl(), "top-right");

      map.current.on("load", () => {
        console.log("Map loaded successfully with OSM tiles");
        setMapError(null);
      });

      map.current.on("error", (e) => {
        console.error("Map error:", e);
        setMapError("Failed to load map. Please refresh the page.");
      });
    } catch (error) {
      console.error("Error initializing map:", error);
      setMapError("Failed to initialize map.");
    }

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Filter organizations based on search and filters
  const filteredOrganizations = organizations.filter((org) => {
    // Must have coordinates
    if (!org.Latitude || !org.Longitude) return false;
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        org.Unit_Name?.toLowerCase().includes(query) ||
        org.Short_Summary?.toLowerCase().includes(query) ||
        org.Description?.toLowerCase().includes(query) ||
        (Array.isArray(org.Domain) ? org.Domain.join(' ') : org.Domain || '').toLowerCase().includes(query) ||
        (Array.isArray(org.Type_of_Stakeholder) ? org.Type_of_Stakeholder.join(' ') : org.Type_of_Stakeholder || '').toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }
    
    // Helper function to check if a field matches a filter value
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

  // Add markers to map
  useEffect(() => {
    if (!map.current || !organizations.length) return;

    // Wait for map to load
    const addMarkers = () => {
      // Clear existing markers
      markers.current.forEach((marker) => marker.remove());
      markers.current = [];

      filteredOrganizations.forEach((org) => {
        if (!org.Latitude || !org.Longitude) return;

        const markerColor = getMarkerColor(org.Type_of_Stakeholder);
        
        // Create marker element with color-coding
        const markerEl = document.createElement("div");
        markerEl.className = "custom-marker";
        markerEl.innerHTML = `
          <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 24 16 24s16-12 16-24c0-8.837-7.163-16-16-16z" fill="${markerColor}"/>
            <circle cx="16" cy="16" r="6" fill="white"/>
          </svg>
        `;
        markerEl.style.cursor = "pointer";
        markerEl.title = org.Unit_Name; // Tooltip on hover
        
        console.log(`Adding marker for ${org.Unit_Name} at [${org.Longitude}, ${org.Latitude}]`);
        
        // Create popup content container
        const popupContainer = document.createElement("div");
        popupContainer.style.width = "320px";
        popupContainer.style.maxWidth = "90vw";
        
        // Render React component in popup
        const root = createRoot(popupContainer);
        root.render(
          <div onClick={() => setSelectedOrg(org)}>
            <OrganizationCard organization={org} />
          </div>
        );

        const popup = new maplibregl.Popup({
          offset: 25,
          closeButton: true,
          closeOnClick: false,
          maxWidth: "none",
          className: "map-popup",
        }).setDOMContent(popupContainer);

        const marker = new maplibregl.Marker({ element: markerEl })
          .setLngLat([org.Longitude, org.Latitude])
          .setPopup(popup)
          .addTo(map.current!);

        markers.current.push(marker);
      });

      console.log(`Total markers added: ${markers.current.length}`);

      // Fit map to show all markers (always, not just when searching)
      if (markers.current.length > 0) {
        const bounds = new maplibregl.LngLatBounds();
        markers.current.forEach((marker) => {
          bounds.extend(marker.getLngLat());
        });
        map.current?.fitBounds(bounds, { padding: 100, maxZoom: 10 });
      }
    };

    if (map.current.loaded()) {
      addMarkers();
    } else {
      map.current.on("load", addMarkers);
    }
  }, [filteredOrganizations, searchQuery, organizations, typeFilter, domainFilter, coreAerospaceFilter, supportServicesFilter, applicationsFilter]);

  const locationsWithCoords = organizations.filter(
    (org) => org.Latitude && org.Longitude
  ).length;

  console.log(`Organizations with coordinates: ${locationsWithCoords}/${organizations.length}`);

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <div className="flex-1 flex pt-16">
        {/* Filter Sidebar */}
        <Collapsible 
          open={filtersOpen} 
          onOpenChange={setFiltersOpen}
          className="border-r border-border bg-card z-20"
        >
          <div className={`h-full flex flex-col transition-all duration-300 ${filtersOpen ? 'w-80' : 'w-12'}`}>
            {/* Toggle Button */}
            <CollapsibleTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="m-2 self-end"
              >
                <ChevronDown className={`w-5 h-5 transition-transform ${filtersOpen ? '-rotate-90' : 'rotate-90'}`} />
              </Button>
            </CollapsibleTrigger>

            {/* Sidebar Content */}
            <CollapsibleContent className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
              <div className="space-y-3">
                <h3 className="font-semibold text-sm">{t("map.filters")}</h3>
                
                {/* Search Input */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder={t("map.searchPlaceholder")}
                    className="pl-9 h-9 text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Type Filter */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">{t("map.type")}</label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue placeholder={t("map.allTypes")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("map.allTypes")}</SelectItem>
                      {types.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Domain Filter */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">{t("map.domain")}</label>
                  <Select value={domainFilter} onValueChange={setDomainFilter}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue placeholder={t("map.allDomains")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("map.allDomains")}</SelectItem>
                      {domains.map((domain) => (
                        <SelectItem key={domain} value={domain}>{domain}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Core Aerospace Filter */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">{t("map.coreAerospace")}</label>
                  <Select value={coreAerospaceFilter} onValueChange={setCoreAerospaceFilter}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue placeholder={t("map.allCoreAerospace")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("map.allCoreAerospace")}</SelectItem>
                      {coreAerospace.map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Support Services Filter */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">{t("map.supportServices")}</label>
                  <Select value={supportServicesFilter} onValueChange={setSupportServicesFilter}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue placeholder={t("map.allSupport")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("map.allSupport")}</SelectItem>
                      {supportServices.map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Applications Filter */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">{t("map.applications")}</label>
                  <Select value={applicationsFilter} onValueChange={setApplicationsFilter}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue placeholder={t("map.allApplications")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("map.allApplications")}</SelectItem>
                      {applications.map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear Filters Button */}
                {(typeFilter !== "all" || domainFilter !== "all" || coreAerospaceFilter !== "all" || 
                  supportServicesFilter !== "all" || applicationsFilter !== "all" || searchQuery) && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setTypeFilter("all");
                      setDomainFilter("all");
                      setCoreAerospaceFilter("all");
                      setSupportServicesFilter("all");
                      setApplicationsFilter("all");
                      setSearchQuery("");
                    }}
                    className="w-full h-9 text-sm"
                  >
                    <X className="w-4 h-4 mr-2" />
                    {t("map.clearAll")}
                  </Button>
                )}

                {/* Results Counter */}
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    {t("map.showing")} <span className="font-semibold">{filteredOrganizations.length}</span> {t("map.of")} {locationsWithCoords} {t("map.locations")}
                  </p>
                </div>
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Map Container */}
        <div className="flex-1 relative">
          {/* Map Legend */}
          <div className="absolute bottom-8 left-4 z-10 bg-card/95 backdrop-blur-sm border border-border shadow-lg rounded-lg p-3 max-w-[200px]">
            <h3 className="text-sm font-semibold mb-2">{t("map.legend")}</h3>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#DC2626' }} />
                <span>{t("map.company")}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2563EB' }} />
                <span>{t("map.research")}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#16A34A' }} />
                <span>{t("map.government")}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#9333EA' }} />
                <span>{t("map.university")}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#EA580C' }} />
                <span>{t("map.association")}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6B7280' }} />
                <span>{t("map.other")}</span>
              </div>
            </div>
          </div>

          {/* Map Error Message */}
          {mapError && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10 max-w-md">
              <div className="bg-destructive/90 text-destructive-foreground px-4 py-3 rounded-lg text-center">
                {mapError}
              </div>
            </div>
          )}

          {/* Map */}
          <div ref={mapContainer} className="w-full h-full" />
        </div>
      </div>

      {/* Organization Detail Dialog */}
      <OrganizationDialog
        organization={selectedOrg}
        open={!!selectedOrg}
        onOpenChange={(open) => !open && setSelectedOrg(null)}
      />

      <style>{`
        .custom-marker {
          width: 32px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s ease;
        }
        
        .custom-marker:hover {
          transform: scale(1.1);
        }
        
        .custom-marker svg {
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
        }

        .maplibregl-popup-content {
          background-color: hsl(220, 25%, 8%);
          border: 1px solid hsl(220, 20%, 18%);
          border-radius: 0.75rem;
          padding: 0;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }

        .maplibregl-popup-close-button {
          color: hsl(210, 40%, 98%);
          font-size: 24px;
          padding: 8px;
          right: 4px;
          top: 4px;
        }

        .maplibregl-popup-close-button:hover {
          background-color: hsl(220, 20%, 15%);
          border-radius: 0.5rem;
        }

        .maplibregl-popup-tip {
          border-top-color: hsl(220, 25%, 8%);
        }

        .map-popup .maplibregl-popup-content {
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Map;
