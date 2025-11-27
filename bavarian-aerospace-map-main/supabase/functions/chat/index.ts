import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Seatable API configuration
const SEATABLE_BASE_URL = "https://cloud.seatable.io";
const TABLE_NAME = "Aerospace Map Data";

interface BaseTokenResponse {
  access_token: string;
  dtable_uuid: string;
  dtable_server: string;
  dtable_socket: string;
  workspace_id: number;
  dtable_name: string;
}

// Fetch organizations from Seatable using the new API Gateway
async function fetchSeableData() {
  const SEATABLE_TOKEN = Deno.env.get("SEATABLE_API_TOKEN");
  
  if (!SEATABLE_TOKEN) {
    console.error("SEATABLE_API_TOKEN not configured");
    return null;
  }

  try {
    // Step 1: Get base access token
    console.log("Getting base access token...");
    const tokenResponse = await fetch(`${SEATABLE_BASE_URL}/api/v2.1/dtable/app-access-token/`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${SEATABLE_TOKEN}`,
        "Accept": "application/json",
      },
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Failed to get base token:", tokenResponse.status, errorText);
      return null;
    }

    const tokenData: BaseTokenResponse = await tokenResponse.json();
    console.log("Got base token successfully");

    // Step 2: Fetch rows using the base token and API Gateway
    const url = new URL(`${SEATABLE_BASE_URL}/api-gateway/api/v2/dtables/${tokenData.dtable_uuid}/rows/`);
    url.searchParams.append('table_name', TABLE_NAME);
    url.searchParams.append('limit', '1000');
    url.searchParams.append('convert_keys', 'true');
    
    console.log("Fetching organizations from API Gateway...");
    const dataResponse = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${tokenData.access_token}`,
        "Accept": "application/json",
      },
    });

    if (!dataResponse.ok) {
      const errorText = await dataResponse.text();
      console.error("Failed to fetch organizations:", dataResponse.status, errorText);
      return null;
    }

    const data = await dataResponse.json();
    return data.rows || [];
  } catch (error) {
    console.error("Error fetching Seatable data:", error);
    return null;
  }
}

// Tavily web search function
async function searchWeb(query: string) {
  const TAVILY_API_KEY = Deno.env.get("TAVILY_API_KEY");
  
  if (!TAVILY_API_KEY) {
    console.error("TAVILY_API_KEY not configured");
    return null;
  }

  try {
    console.log("Searching web with Tavily:", query);
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: TAVILY_API_KEY,
        query: query,
        search_depth: "basic",
        include_answer: true,
        max_results: 5,
      }),
    });

    if (!response.ok) {
      console.error("Tavily search failed:", response.status);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error searching web:", error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, useWebSearch } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Fetch aerospace organizations data
    console.log("Fetching Seatable data...");
    const organizations = await fetchSeableData();
    
    let databaseContext = "";
    if (organizations && organizations.length > 0) {
      console.log(`Fetched ${organizations.length} organizations from Seatable`);
      // Create a concise summary of the database
      databaseContext = `\n\nYou have access to the Bavaria Aerospace Map database containing ${organizations.length} organizations. Here is the complete list:\n\n`;
      
      organizations.forEach((org: any, index: number) => {
        const name = org.Unit_Name || org["Unit Name"] || org.Name || "Unknown";
        const type = org.Type_of_Stakeholder || org["Type of Stakeholder"] || "";
        const domain = org.Domain || "";
        const summary = org.Short_Summary || org["Short Summary"] || "";
        const location = org.Company_Address || org["Company Address"] || org.Federal_States || "";
        const website = org.Company_Website || org["Company Website"] || "";
        
        databaseContext += `${index + 1}. ${name}`;
        if (type) databaseContext += ` (${type})`;
        if (domain) databaseContext += ` - Domain: ${domain}`;
        if (location) databaseContext += ` - Location: ${location}`;
        if (summary) databaseContext += ` - ${summary}`;
        if (website) databaseContext += ` - Website: ${website}`;
        databaseContext += `\n`;
      });
      
      console.log("Database context prepared successfully");
    } else {
      console.warn("No organizations data available");
      databaseContext = "\n\nNote: Unable to fetch current database information. Please inform the user that you cannot access the database at this moment.";
    }

    // Web search context if enabled
    let webSearchContext = "";
    if (useWebSearch && messages.length > 0) {
      const lastUserMessage = messages[messages.length - 1];
      if (lastUserMessage.role === "user") {
        const searchResults = await searchWeb(lastUserMessage.content);
        if (searchResults && searchResults.results) {
          webSearchContext = `\n\nWeb Search Results:\n`;
          searchResults.results.forEach((result: any, index: number) => {
            webSearchContext += `${index + 1}. ${result.title}\n`;
            webSearchContext += `   Source: ${result.url}\n`;
            webSearchContext += `   ${result.content}\n\n`;
          });
          if (searchResults.answer) {
            webSearchContext += `Summary: ${searchResults.answer}\n`;
          }
        }
      }
    }

    // Enhanced system prompt with database context
    const systemPrompt = `You are an AI assistant for the Bavaria Aerospace Map, a comprehensive database of aerospace organizations in Bavaria, Germany.

Your role is to help users discover and learn about aerospace companies, research institutions, and industry players in the region.

${databaseContext}

${webSearchContext}

When answering questions:
- Be informative and professional
- Use the provided database information to answer specific questions about organizations
- You can search, filter, and summarize the data based on user queries
- If asked about specific organizations, provide details like their sector, location, and activities
- You can identify patterns, such as which sectors are most represented or which cities have the most organizations
- If web search is enabled and you have external sources, ALWAYS cite the sources with their URLs
- Encourage users to explore the interactive map and directory for more visual information
- If the user asks about information not in the database and web search is disabled, suggest enabling web search

Keep responses clear, concise, and helpful.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({
            error: "Payment required, please add funds to your Lovable AI workspace.",
          }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
