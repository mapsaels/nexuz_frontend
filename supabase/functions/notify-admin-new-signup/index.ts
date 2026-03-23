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
    const { user_id, email } = await req.json();

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get all admin user IDs
    const { data: adminRoles } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    if (!adminRoles || adminRoles.length === 0) {
      console.log("No admin users found to notify");
      return new Response(JSON.stringify({ message: "No admins to notify" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get admin emails from auth.users
    const adminEmails: string[] = [];
    for (const role of adminRoles) {
      const { data: userData } = await supabaseAdmin.auth.admin.getUserById(
        role.user_id
      );
      if (userData?.user?.email) {
        adminEmails.push(userData.user.email);
      }
    }

    console.log(
      `New signup from ${email} (${user_id}). Notifying ${adminEmails.length} admin(s): ${adminEmails.join(", ")}`
    );

    // Store notification in a simple log (admins see pending users in dashboard)
    // For actual email delivery, integrate with an email service
    // For now, log and return success — admins see pending users in the Admin Dashboard

    return new Response(
      JSON.stringify({
        success: true,
        message: `Notification logged for ${adminEmails.length} admin(s)`,
        new_user_email: email,
        admins_notified: adminEmails,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in notify-admin-new-signup:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
