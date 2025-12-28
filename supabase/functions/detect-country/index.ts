import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0] ||
                     req.headers.get("x-real-ip") ||
                     "unknown";

    if (clientIP === "unknown" || clientIP === "127.0.0.1" || clientIP.startsWith("192.168.")) {
      return new Response(
        JSON.stringify({
          country: null,
          countryCode: null,
          suggestedLanguage: "en",
          method: "unknown",
          message: "Local IP detected"
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const geoResponse = await fetch(`http://ip-api.com/json/${clientIP}?fields=status,country,countryCode`);

    if (!geoResponse.ok) {
      throw new Error("Geolocation service unavailable");
    }

    const geoData = await geoResponse.json();

    if (geoData.status !== "success") {
      throw new Error("Geolocation lookup failed");
    }

    let suggestedLanguage = "en";

    if (geoData.countryCode === "NL") {
      suggestedLanguage = "nl";
    } else if (geoData.countryCode === "DE" || geoData.countryCode === "AT" || geoData.countryCode === "CH") {
      suggestedLanguage = "de";
    } else if (geoData.countryCode === "FR" || geoData.countryCode === "BE" || geoData.countryCode === "LU" || geoData.countryCode === "MC") {
      suggestedLanguage = "fr";
    } else if (geoData.countryCode === "ES" || geoData.countryCode === "MX" || geoData.countryCode === "AR" || geoData.countryCode === "CO" || geoData.countryCode === "PE" || geoData.countryCode === "VE" || geoData.countryCode === "CL" || geoData.countryCode === "EC" || geoData.countryCode === "GT" || geoData.countryCode === "CU" || geoData.countryCode === "BO" || geoData.countryCode === "DO" || geoData.countryCode === "HN" || geoData.countryCode === "PY" || geoData.countryCode === "SV" || geoData.countryCode === "NI" || geoData.countryCode === "CR" || geoData.countryCode === "PA" || geoData.countryCode === "UY" || geoData.countryCode === "PR") {
      suggestedLanguage = "es";
    }

    return new Response(
      JSON.stringify({
        country: geoData.country,
        countryCode: geoData.countryCode,
        suggestedLanguage,
        method: "ip-geolocation",
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=3600",
        },
      }
    );
  } catch (error) {
    console.error("Country detection error:", error);

    return new Response(
      JSON.stringify({
        country: null,
        countryCode: null,
        suggestedLanguage: "en",
        method: "fallback",
        error: error.message,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
