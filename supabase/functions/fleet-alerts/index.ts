import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { company_id, alert_types } = await req.json();
    // alert_types: optional array like ['fuel', 'maintenance', 'driver', 'compliance']

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Gather fleet data for analysis
    let fleetContext = "";
    if (company_id) {
      const { data: company } = await supabaseAdmin
        .from("client_companies")
        .select("*")
        .eq("id", company_id)
        .single();
      if (company) {
        fleetContext = `Analyzing fleet for ${company.name}: ${company.fleet_size} vehicles, ${company.drivers} drivers, ${company.tracking_devices} tracking devices, Country: ${company.country}, Plan: ${company.plan}`;
      }
    }

    if (!fleetContext) {
      const { data: companies } = await supabaseAdmin
        .from("client_companies")
        .select("*")
        .limit(20);
      if (companies && companies.length > 0) {
        fleetContext = `Platform-wide analysis across ${companies.length} companies. Total vehicles: ${companies.reduce((s, c) => s + c.fleet_size, 0)}. Total drivers: ${companies.reduce((s, c) => s + c.drivers, 0)}.`;
      } else {
        fleetContext = "No fleet data available yet. Generate sample alerts showing what the system will produce.";
      }
    }

    const typesFilter = alert_types?.length > 0
      ? `Focus on these alert categories: ${alert_types.join(", ")}.`
      : "Cover all categories: Fuel, Maintenance, Driver Safety, Compliance, Border/Transit, Finance.";

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are NEXUZ Ai fleet alert processor for the SADC region. Analyze fleet data and generate actionable alerts. Return a JSON array of alert objects. Each alert must have: category (string), severity (critical|high|medium|low), title (string), description (string), recommendation (string), vehicle_id (string, optional), driver_name (string, optional). Generate 5-10 realistic alerts based on the fleet data provided. Use realistic SADC route names (Lusaka-Harare, Durban-Maputo, etc).`,
          },
          {
            role: "user",
            content: `${fleetContext}. ${typesFilter}. Generate fleet alerts for the current period.`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_alerts",
              description: "Generate fleet management alerts",
              parameters: {
                type: "object",
                properties: {
                  alerts: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        category: { type: "string", enum: ["Fuel", "Maintenance", "Driver Safety", "Compliance", "Border/Transit", "Finance", "Delivery", "Insurance"] },
                        severity: { type: "string", enum: ["critical", "high", "medium", "low"] },
                        title: { type: "string" },
                        description: { type: "string" },
                        recommendation: { type: "string" },
                        vehicle_id: { type: "string" },
                        driver_name: { type: "string" },
                      },
                      required: ["category", "severity", "title", "description", "recommendation"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["alerts"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "generate_alerts" } },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway returned ${response.status}`);
    }

    const data = await response.json();

    // Extract from tool call response
    let alerts = [];
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      try {
        const parsed = JSON.parse(toolCall.function.arguments);
        alerts = parsed.alerts || [];
      } catch {
        console.error("Failed to parse tool call arguments");
      }
    }

    return new Response(JSON.stringify({
      success: true,
      alerts,
      generated_at: new Date().toISOString(),
      count: alerts.length,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in fleet-alerts:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
