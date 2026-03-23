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
    const { company_id } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Fetch company data for context
    let companyContext = "No specific company selected — generate a general fleet overview.";
    if (company_id) {
      const { data: company } = await supabaseAdmin
        .from("client_companies")
        .select("*")
        .eq("id", company_id)
        .single();
      if (company) {
        companyContext = `Company: ${company.name}, Country: ${company.country}, Fleet Size: ${company.fleet_size}, Drivers: ${company.drivers}, Tracking Devices: ${company.tracking_devices}, Plan: ${company.plan}, Status: ${company.status}, Billing: ${company.billing_status}`;
      }
    }

    // Fetch all companies for platform-wide report
    const { data: allCompanies } = await supabaseAdmin
      .from("client_companies")
      .select("name, country, fleet_size, drivers, tracking_devices, plan, status, billing_status")
      .limit(50);

    const platformSummary = allCompanies && allCompanies.length > 0
      ? `Platform has ${allCompanies.length} companies. Total fleet: ${allCompanies.reduce((s, c) => s + c.fleet_size, 0)} vehicles. Total drivers: ${allCompanies.reduce((s, c) => s + c.drivers, 0)}. Companies: ${allCompanies.map(c => `${c.name} (${c.fleet_size} vehicles, ${c.status})`).join("; ")}`
      : "Platform is newly launched with no client companies yet. Generate a sample report showing what the daily intelligence report will look like once companies onboard.";

    const systemPrompt = `You are NEXUZ Ai, an advanced fleet management AI assistant for the SADC (Southern African Development Community) region. Generate a professional Daily Intelligence Report.

The report should include these sections with markdown formatting:
## 🔍 Executive Summary
Brief overview of fleet health and key metrics.

## 🚛 Fleet Status
Vehicle availability, maintenance needs, utilization rates.

## ⛽ Fuel Analysis  
Consumption patterns, anomalies, cost optimization opportunities.

## 👷 Driver Performance
Safety scores, compliance status, notable events.

## ⚠️ Risk Alerts
Critical issues requiring immediate attention.

## 📊 Recommendations
AI-powered suggestions for operational improvements.

Use realistic SADC-region data (Zambia, Zimbabwe, Mozambique, Tanzania, DRC routes). Include specific numbers and percentages. Be concise but actionable.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate the Daily Intelligence Report for today. ${platformSummary}. ${companyContext}` },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please top up." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway returned ${response.status}`);
    }

    const data = await response.json();
    const report = data.choices?.[0]?.message?.content || "Unable to generate report.";

    return new Response(JSON.stringify({ success: true, report, generated_at: new Date().toISOString() }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in daily-ai-report:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
