// Seatable API integration
const SEATABLE_API_TOKEN = "e3bd22ec79ae7b78d327860b38d665640f2257ab";
const SEATABLE_BASE_URL = "https://cloud.seatable.io";
const TABLE_NAME = "Aerospace Map Data";

export interface AerospaceOrganization {
  _id: string;
  Unit_Name?: string;
  Name: string;
  Short_Summary?: string;
  Description?: string;
  Type_of_Stakeholder?: string;
  Domain?: string;
  Core_Aerospace?: string;
  Aerospace_Support_Enabling_Services?: string;
  Aerospace_Applications_End_Users?: string;
  Company_Address?: string;
  Federal_States?: string;
  Latitude?: number;
  Longitude?: number;
  Company_Website?: string;
  Website?: string;
  [key: string]: any;
}

interface BaseTokenResponse {
  access_token: string;
  dtable_uuid: string;
  dtable_server: string;
  dtable_socket: string;
  workspace_id: number;
  dtable_name: string;
}

let cachedBaseInfo: { 
  token: string; 
  baseUuid: string; 
  dtableServer: string;
  expiresAt: number 
} | null = null;

async function getBaseTokenAndUuid(): Promise<{ token: string; baseUuid: string; dtableServer: string }> {
  // Return cached info if still valid (with 5 min buffer)
  if (cachedBaseInfo && cachedBaseInfo.expiresAt > Date.now() + 5 * 60 * 1000) {
    return {
      token: cachedBaseInfo.token,
      baseUuid: cachedBaseInfo.baseUuid,
      dtableServer: cachedBaseInfo.dtableServer,
    };
  }

  try {
    // Use GET request with the API token to get base access token
    const response = await fetch(`${SEATABLE_BASE_URL}/api/v2.1/dtable/app-access-token/`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${SEATABLE_API_TOKEN}`,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get base token: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data: BaseTokenResponse = await response.json();
    
    // Cache token and base info (valid for ~3 hours, we'll use 2.5 hours to be safe)
    cachedBaseInfo = {
      token: data.access_token,
      baseUuid: data.dtable_uuid,
      dtableServer: data.dtable_server,
      expiresAt: Date.now() + 2.5 * 60 * 60 * 1000,
    };

    return {
      token: data.access_token,
      baseUuid: data.dtable_uuid,
      dtableServer: data.dtable_server,
    };
  } catch (error) {
    console.error("Error getting base token:", error);
    throw error;
  }
}

export async function fetchOrganizations(): Promise<AerospaceOrganization[]> {
  try {
    const { token, baseUuid, dtableServer } = await getBaseTokenAndUuid();
    
    // Fetch rows from the table using the api-gateway endpoint
    const url = new URL(`${SEATABLE_BASE_URL}/api-gateway/api/v2/dtables/${baseUuid}/rows/`);
    url.searchParams.append('table_name', TABLE_NAME);
    url.searchParams.append('limit', '1000');
    url.searchParams.append('convert_keys', 'true');
    
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch organizations: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    
    console.log("Seatable response:", data);
    
    // Log first row to see actual data structure
    if (data.rows && data.rows.length > 0) {
      console.log("First organization row structure:", data.rows[0]);
    }
    
    // Map the rows to our AerospaceOrganization interface
    const organizations: AerospaceOrganization[] = (data.rows || []).map((row: any) => {
      // Extract coordinates
      const lat = parseFloat(row.Latitude || 0);
      const lng = parseFloat(row.Longitude || 0);

      return {
        _id: row._id,
        Unit_Name: row.Unit_Name || row["Unit Name"],
        Name: row.Unit_Name || row["Unit Name"] || row.Company_Name || row.Stakeholder || "Unknown Organization",
        Short_Summary: row.Short_Summary || row["Short Summary"] || "",
        Description: row.Description || "",
        Type_of_Stakeholder: row.Type_of_Stakeholder || row["Type of Stakeholder"] || "",
        Domain: row.Domain || "",
        Core_Aerospace: row.Core_Aerospace || row["Core Aerospace"] || "",
        Aerospace_Support_Enabling_Services: row.Aerospace_Support_Enabling_Services || row["Aerospace Support & Enabling Services"] || "",
        Aerospace_Applications_End_Users: row.Aerospace_Applications_End_Users || row["Aerospace Applications & End-Users"] || "",
        Company_Address: row.Company_Address || row["Company Address"] || "",
        Federal_States: row.Federal_States || row["Federal States"] || "",
        Location: row.Company_Address || row["Company Address"] || row.Federal_States || row["Federal States"] || "",
        Latitude: lat,
        Longitude: lng,
        Company_Website: row.Company_Website || row["Company Website"] || "",
        Website: row.Company_Website || row["Company Website"] || "",
        ...row, // Include all other fields for detailed view
      };
    });

    console.log(`Fetched ${organizations.length} organizations from Seatable`);
    return organizations;
  } catch (error) {
    console.error("Error fetching organizations from Seatable:", error);
    throw error;
  }
}

export async function searchOrganizations(
  query: string
): Promise<AerospaceOrganization[]> {
  const allOrgs = await fetchOrganizations();
  
  if (!query.trim()) {
    return allOrgs;
  }

  const lowerQuery = query.toLowerCase();
  return allOrgs.filter(
    (org) =>
      org.Name?.toLowerCase().includes(lowerQuery) ||
      org.Short_Summary?.toLowerCase().includes(lowerQuery) ||
      org.Description?.toLowerCase().includes(lowerQuery) ||
      org.Domain?.toLowerCase().includes(lowerQuery) ||
      org.Location?.toLowerCase().includes(lowerQuery)
  );
}
