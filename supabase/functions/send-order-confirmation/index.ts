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

function generateEmailHTML(order: OrderData): string {
  const orderDate = new Date(order.created_at).toLocaleDateString('en-GB', {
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
                <p style="margin: 0; color: #6b7280; font-size: 13px;">Qty: ${item.quantity}</p>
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

  const bankTransferSection = order.payment_method === 'bank_transfer' ? `
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top: 24px;">
      <tr>
        <td style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 24px;">
          <table cellpadding="0" cellspacing="0" border="0" width="100%">
            <tr>
              <td>
                <p style="margin: 0 0 16px 0; font-weight: 700; color: #92400e; font-size: 16px;">Bank Transfer Payment Details</p>
                <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background: white; border-radius: 8px; padding: 16px;">
                  <tr>
                    <td style="padding: 8px 16px; border-bottom: 1px solid #fde68a;">
                      <p style="margin: 0; color: #78716c; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Payment Reference</p>
                      <p style="margin: 4px 0 0 0; font-weight: 700; color: #92400e; font-size: 16px; font-family: monospace;">${order.order_number}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 16px; border-bottom: 1px solid #fde68a;">
                      <p style="margin: 0; color: #78716c; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Amount</p>
                      <p style="margin: 4px 0 0 0; font-weight: 700; color: #111827; font-size: 16px;">&euro;${order.total_amount.toFixed(2)}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 16px; border-bottom: 1px solid #fde68a;">
                      <p style="margin: 0; color: #78716c; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Account Name</p>
                      <p style="margin: 4px 0 0 0; font-weight: 600; color: #111827; font-size: 14px;">NextCorp C.V.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 16px; border-bottom: 1px solid #fde68a;">
                      <p style="margin: 0; color: #78716c; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">IBAN</p>
                      <p style="margin: 4px 0 0 0; font-weight: 600; color: #111827; font-size: 14px; font-family: monospace;">NL47 FNOM 0644 7853 57</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 16px;">
                      <p style="margin: 0; color: #78716c; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">BIC/SWIFT</p>
                      <p style="margin: 4px 0 0 0; font-weight: 600; color: #111827; font-size: 14px; font-family: monospace;">FNOMNL22</p>
                    </td>
                  </tr>
                </table>
                <p style="margin: 16px 0 0 0; color: #92400e; font-size: 13px;">Please include the payment reference when making your transfer. Your order will be processed once payment is received.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  ` : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - NextBricks</title>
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
                    <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Premium Building Sets</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Success Banner -->
          <tr>
            <td style="background-color: white; padding: 32px 32px 0 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center" style="padding-bottom: 24px;">
                    <div style="width: 72px; height: 72px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50%; display: inline-block; line-height: 72px; text-align: center;">
                      <span style="color: white; font-size: 36px;">&#10003;</span>
                    </div>
                    <h2 style="margin: 16px 0 8px 0; color: #111827; font-size: 24px; font-weight: 700;">Order Confirmed!</h2>
                    <p style="margin: 0; color: #6b7280; font-size: 15px;">Thank you for your order, ${order.customer_name.split(' ')[0]}!</p>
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
                    <p style="margin: 0; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Order Number</p>
                    <p style="margin: 4px 0 0 0; font-weight: 700; color: #111827; font-size: 15px;">${order.order_number}</p>
                  </td>
                  <td width="50%" style="padding: 12px; text-align: right;">
                    <p style="margin: 0; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Order Date</p>
                    <p style="margin: 4px 0 0 0; font-weight: 600; color: #111827; font-size: 15px;">${orderDate}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Order Items -->
          <tr>
            <td style="background-color: white; padding: 24px 32px;">
              <h3 style="margin: 0 0 16px 0; color: #111827; font-size: 18px; font-weight: 700;">Order Summary</h3>
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                ${itemsHTML}
              </table>
              
              <!-- Totals -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top: 20px; border-top: 2px solid #e5e7eb; padding-top: 16px;">
                <tr>
                  <td style="padding: 6px 0;">
                    <p style="margin: 0; color: #6b7280; font-size: 14px;">Subtotal</p>
                  </td>
                  <td style="padding: 6px 0; text-align: right;">
                    <p style="margin: 0; color: #111827; font-size: 14px;">&euro;${subtotal.toFixed(2)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;">
                    <p style="margin: 0; color: #6b7280; font-size: 14px;">Shipping</p>
                  </td>
                  <td style="padding: 6px 0; text-align: right;">
                    <p style="margin: 0; color: ${isFreeShipping ? '#10b981' : '#111827'}; font-size: 14px; font-weight: ${isFreeShipping ? '600' : '400'};">${isFreeShipping ? 'FREE' : '&euro;' + shipping.toFixed(2)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0 0 0; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0; color: #111827; font-size: 18px; font-weight: 700;">Total</p>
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
                    <p style="margin: 0 0 12px 0; font-weight: 700; color: #111827; font-size: 15px;">Shipping Address</p>
                    <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.6;">
                      ${order.customer_name}<br>
                      ${order.shipping_address}<br>
                      ${order.shipping_postal_code} ${order.shipping_city}<br>
                      ${order.shipping_country}
                    </p>
                  </td>
                </tr>
              </table>
              
              ${bankTransferSection}
            </td>
          </tr>
          
          <!-- CTA Button -->
          <tr>
            <td style="background-color: white; padding: 0 32px 32px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="https://next-bricks.com/order-confirmation/${order.id}" style="display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 600; font-size: 15px;">Track Your Order</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #111827; border-radius: 0 0 16px 16px; padding: 32px; text-align: center;">
              <p style="margin: 0 0 8px 0; color: white; font-size: 18px; font-weight: 700;">NextBricks</p>
              <p style="margin: 0 0 16px 0; color: #9ca3af; font-size: 13px;">Premium Building Sets for All Ages</p>
              <p style="margin: 0; color: #6b7280; font-size: 12px;">
                Questions? Contact us at <a href="mailto:support@next-bricks.com" style="color: #dc2626; text-decoration: none;">support@next-bricks.com</a>
              </p>
              <p style="margin: 16px 0 0 0; color: #4b5563; font-size: 11px;">
                &copy; ${new Date().getFullYear()} NextBricks. All rights reserved.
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

    const emailHtml = generateEmailHTML(orderData);

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `NextBricks <${FROM_EMAIL}>`,
        to: [order.customer_email],
        subject: `Order Confirmed - ${order.order_number}`,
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
    console.error("Error sending order confirmation:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error)
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
