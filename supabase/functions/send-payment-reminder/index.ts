import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const RESEND_API_KEY = "re_Q1vozBcY_3JuEenRcx1FRo87nPucknXic";
const FROM_EMAIL = "support@next-bricks.com";

interface OrderItem {
  product_name: string;
  quantity: number;
  price_at_purchase: number;
  product?: {
    images?: string[];
    sku?: string;
  };
}

interface OrderData {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  payment_method: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  shipping_country: string;
  created_at: string;
  items: OrderItem[];
}

function generatePaymentReminderHTML(order: OrderData): string {
  const firstName = order.customer_name.split(' ')[0];
  const orderDate = new Date(order.created_at).toLocaleDateString('nl-NL', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const subtotal = order.items.reduce((sum, item) => sum + (item.price_at_purchase * item.quantity), 0);
  const shipping = order.total_amount - subtotal;
  const isFreeShipping = shipping <= 0;

  const itemsHTML = order.items.map(item => {
    const imageUrl = item.product?.images?.[0] || 'https://images.pexels.com/photos/163036/legos-toys-construction-childhood-163036.jpeg?auto=compress&cs=tinysrgb&w=150';
    const itemTotal = (item.price_at_purchase * item.quantity).toFixed(2);

    return `
      <tr>
        <td style="padding: 16px 0; border-bottom: 1px solid #e5e7eb;">
          <table cellpadding="0" cellspacing="0" border="0" width="100%">
            <tr>
              <td width="80" style="vertical-align: top;">
                <img src="${imageUrl}" alt="${item.product_name}" width="70" height="70" style="border-radius: 8px; object-fit: cover; display: block;" />
              </td>
              <td style="vertical-align: top; padding-left: 16px;">
                <p style="margin: 0 0 4px 0; font-weight: 600; color: #111827; font-size: 14px;">${item.product_name}</p>
                <p style="margin: 0; color: #6b7280; font-size: 13px;">Aantal: ${item.quantity}</p>
              </td>
              <td width="80" style="vertical-align: top; text-align: right;">
                <p style="margin: 0; font-weight: 600; color: #111827; font-size: 14px;">&euro;${itemTotal}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `;
  }).join('');

  return `
<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Betaling Afronden - NextBricks</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table cellpadding="0" cellspacing="0" border="0" width="600" style="max-width: 600px;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); border-radius: 16px 16px 0 0; padding: 32px; text-align: center;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center">
                    <h1 style="margin: 0; color: white; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">NextBricks</h1>
                    <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Premium Bouwsets</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Friendly Reminder Banner -->
          <tr>
            <td style="background-color: white; padding: 32px 32px 0 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center" style="padding-bottom: 24px;">
                    <div style="width: 72px; height: 72px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); border-radius: 50%; display: inline-block; line-height: 72px; text-align: center;">
                      <span style="color: white; font-size: 36px;">&#9888;</span>
                    </div>
                    <h2 style="margin: 16px 0 8px 0; color: #111827; font-size: 24px; font-weight: 700;">Hoi ${firstName}, je bestelling wacht op je!</h2>
                    <p style="margin: 0; color: #6b7280; font-size: 15px; line-height: 1.6;">We merkten dat de betaling nog niet is afgerond.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Friendly Message -->
          <tr>
            <td style="background-color: white; padding: 0 32px 24px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 24px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 12px 0; color: #92400e; font-size: 15px; line-height: 1.7;">
                      We zagen dat je niet op de <strong>'Betaling Voltooid'</strong> knop hebt geklikt na het scannen van de QR-code.
                    </p>
                    <p style="margin: 0; color: #92400e; font-size: 15px; line-height: 1.7;">
                      <strong>Geen zorgen!</strong> Soms werkt de QR-code niet goed met alle bank-apps. Je kunt je bestelling ook eenvoudig handmatig overmaken met onderstaande gegevens.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Bank Transfer Details - Prominent -->
          <tr>
            <td style="background-color: white; padding: 0 32px 24px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border-radius: 16px; padding: 28px; border: 2px solid #10b981;">
                <tr>
                  <td>
                    <div style="text-align: center; margin-bottom: 20px;">
                      <span style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; font-size: 13px; font-weight: 700; padding: 6px 16px; border-radius: 20px; text-transform: uppercase; letter-spacing: 1px;">Bankgegevens</span>
                    </div>

                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                      <tr>
                        <td style="padding: 16px 20px; border-bottom: 1px solid #e5e7eb;">
                          <table cellpadding="0" cellspacing="0" border="0" width="100%">
                            <tr>
                              <td>
                                <p style="margin: 0; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Betaalkenmerk</p>
                                <p style="margin: 6px 0 0 0; font-weight: 800; color: #dc2626; font-size: 20px; font-family: 'Courier New', monospace; letter-spacing: 1px;">${order.order_number}</p>
                              </td>
                              <td style="text-align: right; vertical-align: middle;">
                                <span style="background: #fef2f2; color: #dc2626; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px;">BELANGRIJK</span>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 16px 20px; border-bottom: 1px solid #e5e7eb; background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);">
                          <p style="margin: 0; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Te betalen bedrag</p>
                          <p style="margin: 6px 0 0 0; font-weight: 800; color: #059669; font-size: 28px;">&euro;${order.total_amount.toFixed(2)}</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 16px 20px; border-bottom: 1px solid #e5e7eb;">
                          <p style="margin: 0; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Naam rekeninghouder</p>
                          <p style="margin: 6px 0 0 0; font-weight: 700; color: #111827; font-size: 16px;">NextCorp C.V.</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 16px 20px; border-bottom: 1px solid #e5e7eb;">
                          <p style="margin: 0; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">IBAN</p>
                          <p style="margin: 6px 0 0 0; font-weight: 700; color: #111827; font-size: 18px; font-family: 'Courier New', monospace; letter-spacing: 2px;">NL47 FNOM 0644 7853 57</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 16px 20px;">
                          <p style="margin: 0; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">BIC / SWIFT</p>
                          <p style="margin: 6px 0 0 0; font-weight: 700; color: #111827; font-size: 16px; font-family: 'Courier New', monospace;">FNOMNL22</p>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 16px 0 0 0; color: #065f46; font-size: 13px; text-align: center; line-height: 1.6;">
                      <strong>Tip:</strong> Vermeld altijd het betaalkenmerk bij je overboeking!<br>
                      Zodra we de betaling ontvangen, verzenden we je bestelling.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Already Paid Notice -->
          <tr>
            <td style="background-color: white; padding: 0 32px 24px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-radius: 12px; padding: 20px; border-left: 4px solid #0ea5e9;">
                <tr>
                  <td>
                    <p style="margin: 0 0 8px 0; font-weight: 700; color: #0369a1; font-size: 15px;">Al betaald?</p>
                    <p style="margin: 0; color: #0c4a6e; font-size: 14px; line-height: 1.7;">
                      Heb je de betaling voor deze bestelling al voltooid? Stuur ons dan een bevestiging van je betaling (bijvoorbeeld een screenshot van je bankoverschrijving) naar <a href="mailto:support@next-bricks.com" style="color: #0ea5e9; font-weight: 600; text-decoration: none;">support@next-bricks.com</a> en we zorgen ervoor dat je bestelling direct wordt verwerkt!
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Order Info -->
          <tr>
            <td style="background-color: white; padding: 0 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f9fafb; border-radius: 12px; padding: 20px;">
                <tr>
                  <td width="50%" style="padding: 12px;">
                    <p style="margin: 0; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Bestelnummer</p>
                    <p style="margin: 4px 0 0 0; font-weight: 700; color: #111827; font-size: 15px;">${order.order_number}</p>
                  </td>
                  <td width="50%" style="padding: 12px; text-align: right;">
                    <p style="margin: 0; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Besteldatum</p>
                    <p style="margin: 4px 0 0 0; font-weight: 600; color: #111827; font-size: 15px;">${orderDate}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Order Items -->
          <tr>
            <td style="background-color: white; padding: 24px 32px;">
              <h3 style="margin: 0 0 16px 0; color: #111827; font-size: 18px; font-weight: 700;">Jouw Bestelling</h3>
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                ${itemsHTML}
              </table>

              <!-- Totals -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top: 20px; border-top: 2px solid #e5e7eb; padding-top: 16px;">
                <tr>
                  <td style="padding: 6px 0;">
                    <p style="margin: 0; color: #6b7280; font-size: 14px;">Subtotaal</p>
                  </td>
                  <td style="padding: 6px 0; text-align: right;">
                    <p style="margin: 0; color: #111827; font-size: 14px;">&euro;${subtotal.toFixed(2)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;">
                    <p style="margin: 0; color: #6b7280; font-size: 14px;">Verzending</p>
                  </td>
                  <td style="padding: 6px 0; text-align: right;">
                    <p style="margin: 0; color: ${isFreeShipping ? '#10b981' : '#111827'}; font-size: 14px; font-weight: ${isFreeShipping ? '600' : '400'};">${isFreeShipping ? 'GRATIS' : '&euro;' + shipping.toFixed(2)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0 0 0; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0; color: #111827; font-size: 18px; font-weight: 700;">Totaal</p>
                  </td>
                  <td style="padding: 12px 0 0 0; border-top: 1px solid #e5e7eb; text-align: right;">
                    <p style="margin: 0; color: #dc2626; font-size: 20px; font-weight: 700;">&euro;${order.total_amount.toFixed(2)}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="background-color: white; padding: 0 32px 24px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f9fafb; border-radius: 12px; padding: 20px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 12px 0; font-weight: 700; color: #111827; font-size: 15px;">Verzendadres</p>
                    <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.6;">
                      ${order.customer_name}<br>
                      ${order.shipping_address}<br>
                      ${order.shipping_postal_code} ${order.shipping_city}<br>
                      ${order.shipping_country}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Help Section -->
          <tr>
            <td style="background-color: white; padding: 0 32px 32px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-radius: 12px; padding: 24px;">
                <tr>
                  <td align="center">
                    <p style="margin: 0 0 12px 0; font-weight: 700; color: #1e40af; font-size: 16px;">Hulp nodig?</p>
                    <p style="margin: 0 0 16px 0; color: #3b82f6; font-size: 14px; line-height: 1.6;">
                      Problemen met betalen? Neem gerust contact met ons op!<br>
                      We helpen je graag verder.
                    </p>
                    <a href="mailto:support@next-bricks.com" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 600; font-size: 14px;">Neem Contact Op</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #111827; border-radius: 0 0 16px 16px; padding: 32px; text-align: center;">
              <p style="margin: 0 0 8px 0; color: white; font-size: 18px; font-weight: 700;">NextBricks</p>
              <p style="margin: 0 0 16px 0; color: #9ca3af; font-size: 13px;">Premium Bouwsets voor Alle Leeftijden</p>
              <p style="margin: 0; color: #6b7280; font-size: 12px;">
                Vragen? Mail ons op <a href="mailto:support@next-bricks.com" style="color: #dc2626; text-decoration: none;">support@next-bricks.com</a>
              </p>
              <p style="margin: 16px 0 0 0; color: #4b5563; font-size: 11px;">
                &copy; ${new Date().getFullYear()} NextBricks. Alle rechten voorbehouden.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { orderId } = await req.json();

    if (!orderId) {
      return new Response(
        JSON.stringify({ error: "Order ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      return new Response(
        JSON.stringify({ error: "Order not found", details: orderError }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select("*, product:products(images, sku)")
      .eq("order_id", orderId);

    if (itemsError) {
      console.error("Error fetching order items:", itemsError);
    }

    const orderData: OrderData = {
      ...order,
      items: items || []
    };

    const emailHtml = generatePaymentReminderHTML(orderData);

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `NextBricks <${FROM_EMAIL}>`,
        to: [order.customer_email],
        subject: `Betaling afronden - ${order.order_number}`,
        html: emailHtml,
      }),
    });

    const resendResult = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error("Resend API error:", resendResult);
      return new Response(
        JSON.stringify({ error: "Failed to send email", details: resendResult }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, emailId: resendResult.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error sending payment reminder:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error)
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
