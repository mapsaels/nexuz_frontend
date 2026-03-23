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
    const { document_type, data } = await req.json();
    // document_type: 'loading_order' | 'pod' | 'fuel_voucher'
    // data: object with relevant fields

    if (!document_type || !data) {
      throw new Error("document_type and data are required");
    }

    // Generate HTML document based on type
    let html = "";
    const now = new Date().toISOString().split("T")[0];

    switch (document_type) {
      case "loading_order": {
        const { trip_id, origin, destination, cargo, weight, driver, vehicle, client } = data;
        html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Loading Order ${trip_id || ""}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; color: #1a1a2e; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0ea5e9; padding-bottom: 16px; margin-bottom: 24px; }
  .logo { font-size: 24px; font-weight: bold; color: #0ea5e9; }
  .doc-type { font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #64748b; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .field { margin-bottom: 8px; }
  .label { font-size: 10px; text-transform: uppercase; color: #94a3b8; letter-spacing: 1px; }
  .value { font-size: 14px; font-weight: 600; margin-top: 2px; }
  .section { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
  .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #0ea5e9; margin-bottom: 12px; }
  .signature-row { display: flex; justify-content: space-between; margin-top: 40px; }
  .sig-box { width: 45%; border-top: 1px solid #1a1a2e; padding-top: 8px; text-align: center; font-size: 11px; color: #64748b; }
  .stamp { position: absolute; top: 50%; right: 40px; transform: rotate(-15deg); font-size: 48px; font-weight: 900; color: rgba(14, 165, 233, 0.08); text-transform: uppercase; }
</style></head><body>
<div style="position:relative;">
  <div class="stamp">NEXUZ Ai</div>
  <div class="header">
    <div><div class="logo">NEXUZ <span style="color:#f59e0b;">Ai</span></div><div class="doc-type">Loading Order</div></div>
    <div style="text-align:right;"><div class="label">Document No.</div><div class="value">${trip_id || "LO-" + Date.now()}</div><div class="label" style="margin-top:8px;">Date</div><div class="value">${now}</div></div>
  </div>
  <div class="grid">
    <div class="section"><div class="section-title">Route</div>
      <div class="field"><div class="label">Origin</div><div class="value">${origin || "—"}</div></div>
      <div class="field"><div class="label">Destination</div><div class="value">${destination || "—"}</div></div>
    </div>
    <div class="section"><div class="section-title">Assignment</div>
      <div class="field"><div class="label">Driver</div><div class="value">${driver || "—"}</div></div>
      <div class="field"><div class="label">Vehicle</div><div class="value">${vehicle || "—"}</div></div>
    </div>
  </div>
  <div class="section"><div class="section-title">Cargo Details</div>
    <div class="grid">
      <div class="field"><div class="label">Client</div><div class="value">${client || "—"}</div></div>
      <div class="field"><div class="label">Cargo Description</div><div class="value">${cargo || "—"}</div></div>
      <div class="field"><div class="label">Weight (kg)</div><div class="value">${weight || "—"}</div></div>
    </div>
  </div>
  <div class="signature-row">
    <div class="sig-box">Dispatcher Signature</div>
    <div class="sig-box">Driver Signature</div>
  </div>
</div>
</body></html>`;
        break;
      }

      case "pod": {
        const { trip_id, origin, destination, driver, vehicle, client, delivery_date, receiver_name, condition } = data;
        html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>POD ${trip_id || ""}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; color: #1a1a2e; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #22c55e; padding-bottom: 16px; margin-bottom: 24px; }
  .logo { font-size: 24px; font-weight: bold; color: #0ea5e9; }
  .doc-type { font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #22c55e; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .field { margin-bottom: 8px; }
  .label { font-size: 10px; text-transform: uppercase; color: #94a3b8; letter-spacing: 1px; }
  .value { font-size: 14px; font-weight: 600; margin-top: 2px; }
  .section { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
  .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #22c55e; margin-bottom: 12px; }
  .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
  .status-good { background: #dcfce7; color: #16a34a; }
  .status-damaged { background: #fef2f2; color: #dc2626; }
  .signature-row { display: flex; justify-content: space-between; margin-top: 40px; }
  .sig-box { width: 30%; border-top: 1px solid #1a1a2e; padding-top: 8px; text-align: center; font-size: 11px; color: #64748b; }
</style></head><body>
<div class="header">
  <div><div class="logo">NEXUZ <span style="color:#f59e0b;">Ai</span></div><div class="doc-type">Proof of Delivery</div></div>
  <div style="text-align:right;"><div class="label">POD No.</div><div class="value">${trip_id || "POD-" + Date.now()}</div><div class="label" style="margin-top:8px;">Delivery Date</div><div class="value">${delivery_date || now}</div></div>
</div>
<div class="grid">
  <div class="section"><div class="section-title">Route</div>
    <div class="field"><div class="label">Origin</div><div class="value">${origin || "—"}</div></div>
    <div class="field"><div class="label">Destination</div><div class="value">${destination || "—"}</div></div>
  </div>
  <div class="section"><div class="section-title">Assignment</div>
    <div class="field"><div class="label">Driver</div><div class="value">${driver || "—"}</div></div>
    <div class="field"><div class="label">Vehicle</div><div class="value">${vehicle || "—"}</div></div>
    <div class="field"><div class="label">Client</div><div class="value">${client || "—"}</div></div>
  </div>
</div>
<div class="section"><div class="section-title">Delivery Confirmation</div>
  <div class="grid">
    <div class="field"><div class="label">Received By</div><div class="value">${receiver_name || "—"}</div></div>
    <div class="field"><div class="label">Cargo Condition</div><div class="value"><span class="status ${(condition || "good") === "good" ? "status-good" : "status-damaged"}">${condition || "Good"}</span></div></div>
  </div>
</div>
<div class="signature-row">
  <div class="sig-box">Driver Signature</div>
  <div class="sig-box">Receiver Signature</div>
  <div class="sig-box">Company Stamp</div>
</div>
</body></html>`;
        break;
      }

      case "fuel_voucher": {
        const { voucher_id, driver, vehicle, station, litres, cost_per_litre, total_cost, currency, route } = data;
        html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fuel Voucher ${voucher_id || ""}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1a1a2e; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #f59e0b; padding-bottom: 16px; margin-bottom: 24px; }
  .logo { font-size: 24px; font-weight: bold; color: #0ea5e9; }
  .doc-type { font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #f59e0b; }
  .field { margin-bottom: 12px; }
  .label { font-size: 10px; text-transform: uppercase; color: #94a3b8; letter-spacing: 1px; }
  .value { font-size: 14px; font-weight: 600; margin-top: 2px; }
  .total { font-size: 28px; font-weight: 900; color: #0ea5e9; }
  .section { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
  .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #f59e0b; margin-bottom: 12px; }
  .sig-box { border-top: 1px solid #1a1a2e; padding-top: 8px; text-align: center; font-size: 11px; color: #64748b; margin-top: 40px; }
</style></head><body>
<div class="header">
  <div><div class="logo">NEXUZ <span style="color:#f59e0b;">Ai</span></div><div class="doc-type">Fuel Voucher</div></div>
  <div style="text-align:right;"><div class="label">Voucher No.</div><div class="value">${voucher_id || "FV-" + Date.now()}</div><div class="label" style="margin-top:8px;">Date</div><div class="value">${now}</div></div>
</div>
<div class="section"><div class="section-title">Vehicle & Driver</div>
  <div class="field"><div class="label">Driver</div><div class="value">${driver || "—"}</div></div>
  <div class="field"><div class="label">Vehicle</div><div class="value">${vehicle || "—"}</div></div>
  <div class="field"><div class="label">Route</div><div class="value">${route || "—"}</div></div>
</div>
<div class="section"><div class="section-title">Fuel Details</div>
  <div class="field"><div class="label">Station</div><div class="value">${station || "—"}</div></div>
  <div class="field"><div class="label">Litres</div><div class="value">${litres || "—"}</div></div>
  <div class="field"><div class="label">Cost per Litre</div><div class="value">${currency || "ZMW"} ${cost_per_litre || "—"}</div></div>
  <div class="field"><div class="label">Total Cost</div><div class="total">${currency || "ZMW"} ${total_cost || "—"}</div></div>
</div>
<div class="sig-box">Authorized By (Signature & Stamp)</div>
</body></html>`;
        break;
      }

      default:
        throw new Error(`Unknown document type: ${document_type}`);
    }

    return new Response(JSON.stringify({
      success: true,
      document_type,
      html,
      generated_at: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in generate-trip-document:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
