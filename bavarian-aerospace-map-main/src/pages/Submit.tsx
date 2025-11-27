import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Send } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";

const Submit = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    organizationName: "",
    website: "",
    sector: "",
    location: "",
    description: "",
    contactEmail: "",
    requestType: "new",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('submissions')
        .insert([
          {
            organization_name: formData.organizationName,
            website: formData.website || null,
            sector: formData.sector,
            location: formData.location,
            description: formData.description,
            contact_email: formData.contactEmail,
            request_type: formData.requestType as 'new' | 'update',
          }
        ]);

      if (error) throw error;

      toast({
        title: t("submit.successTitle"),
        description: t("submit.successDesc"),
      });
      
      setFormData({
        organizationName: "",
        website: "",
        sector: "",
        location: "",
        description: "",
        contactEmail: "",
        requestType: "new",
      });
    } catch (error) {
      console.error('Submission error:', error);
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your organization. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="pt-24 pb-12 px-4 container mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <PlusCircle className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h1 className="text-4xl font-display font-bold mb-4">
            {t("submit.title")}
          </h1>
          <p className="text-xl text-muted-foreground">
            {t("submit.subtitle")}
          </p>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>{t("submit.formTitle")}</CardTitle>
            <CardDescription>
              {t("submit.formDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Request Type */}
              <div className="space-y-2">
                <Label>{t("submit.submissionType")}</Label>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant={formData.requestType === "new" ? "default" : "outline"}
                    onClick={() => setFormData({ ...formData, requestType: "new" })}
                  >
                    {t("submit.newOrg")}
                  </Button>
                  <Button
                    type="button"
                    variant={formData.requestType === "update" ? "default" : "outline"}
                    onClick={() => setFormData({ ...formData, requestType: "update" })}
                  >
                    {t("submit.updateRequest")}
                  </Button>
                </div>
              </div>

              {/* Organization Name */}
              <div className="space-y-2">
                <Label htmlFor="organizationName">{t("submit.orgName")} *</Label>
                <Input
                  id="organizationName"
                  placeholder={t("submit.orgName")}
                  value={formData.organizationName}
                  onChange={(e) =>
                    setFormData({ ...formData, organizationName: e.target.value })
                  }
                  required
                />
              </div>

              {/* Website */}
              <div className="space-y-2">
                <Label htmlFor="website">{t("submit.website")}</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />
              </div>

              {/* Sector */}
              <div className="space-y-2">
                <Label htmlFor="sector">{t("submit.sector")} *</Label>
                <Input
                  id="sector"
                  placeholder={t("submit.sectorPlaceholder")}
                  value={formData.sector}
                  onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                  required
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">{t("submit.location")} *</Label>
                <Input
                  id="location"
                  placeholder={t("submit.locationPlaceholder")}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">{t("submit.description")} *</Label>
                <Textarea
                  id="description"
                  placeholder={t("submit.descriptionPlaceholder")}
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                />
              </div>

              {/* Contact Email */}
              <div className="space-y-2">
                <Label htmlFor="contactEmail">{t("submit.email")} *</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.contactEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, contactEmail: e.target.value })
                  }
                  required
                />
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full" size="lg">
                <Send className="w-4 h-4 mr-2" />
                {t("submit.submitBtn")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Submit;
