import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface OrderToProcess {
  id: string;
  order_number: string;
  customer_email: string;
  customer_name: string;
  total_amount: number;
  created_at: string;
  status: string;
}

interface OrderItem {
  product_id: string;
  quantity: number;
  price_at_purchase: number;
}

function createOrderSignature(items: OrderItem[]): string {
  const sorted = [...items].sort((a, b) => a.product_id.localeCompare(b.product_id));
  return sorted.map(item => `${item.product_id}:${item.quantity}:${item.price_at_purchase}`).join('|');
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("id, order_number, customer_email, customer_name, total_amount, created_at, status")
      .in("status", ["incomplete", "pending_payment"])
      .order("created_at", { ascending: true });

    if (ordersError) {
      throw new Error(`Failed to fetch orders: ${ordersError.message}`);
    }

    if (!orders || orders.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "No orders found to process",
          processed: 0,
          kept: 0,
          deleted: 0,
          emailsSent: 0
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const orderItemsMap = new Map<string, OrderItem[]>();

    for (const order of orders) {
      const { data: items, error: itemsError } = await supabase
        .from("order_items")
        .select("product_id, quantity, price_at_purchase")
        .eq("order_id", order.id);

      if (itemsError) {
        console.error(`Failed to fetch items for order ${order.id}:`, itemsError);
        continue;
      }

      orderItemsMap.set(order.id, items || []);
    }

    const groupedOrders = orders.reduce((acc, order) => {
      const items = orderItemsMap.get(order.id) || [];
      const signature = createOrderSignature(items);
      const customerName = (order.customer_name || '').toLowerCase().trim();
      const key = `${customerName}::${signature}`;

      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(order as OrderToProcess);
      return acc;
    }, {} as Record<string, OrderToProcess[]>);

    const results = {
      processed: orders.length,
      kept: 0,
      deleted: 0,
      emailsSent: 0,
      errors: [] as string[],
      details: [] as any[]
    };

    for (const [key, customerOrders] of Object.entries(groupedOrders)) {
      if (customerOrders.length === 1) {
        const order = customerOrders[0];

        if (order.status === "incomplete") {
          const { error: updateError } = await supabase
            .from("orders")
            .update({ status: "pending_payment" })
            .eq("id", order.id);

          if (updateError) {
            results.errors.push(`Failed to update order ${order.order_number}: ${updateError.message}`);
            continue;
          }

          try {
            const emailResponse = await fetch(
              `${supabaseUrl}/functions/v1/send-order-confirmation`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${supabaseKey}`,
                },
                body: JSON.stringify({ orderId: order.id }),
              }
            );

            if (emailResponse.ok) {
              results.emailsSent++;
            } else {
              results.errors.push(`Failed to send email for order ${order.order_number}`);
            }
          } catch (emailError) {
            results.errors.push(`Email error for order ${order.order_number}: ${(emailError as Error).message}`);
          }
        }

        results.kept++;
        results.details.push({
          customer: order.customer_name,
          email: order.customer_email,
          orderNumber: order.order_number,
          action: "kept",
          duplicates: 0
        });

        continue;
      }

      const [keepOrder, ...duplicateOrders] = customerOrders;

      if (keepOrder.status === "incomplete") {
        const { error: updateError } = await supabase
          .from("orders")
          .update({ status: "pending_payment" })
          .eq("id", keepOrder.id);

        if (updateError) {
          results.errors.push(`Failed to update kept order ${keepOrder.order_number}: ${updateError.message}`);
          continue;
        }
      }

      results.kept++;

      for (const dupOrder of duplicateOrders) {
        const { error: itemsError } = await supabase
          .from("order_items")
          .delete()
          .eq("order_id", dupOrder.id);

        if (itemsError) {
          results.errors.push(`Failed to delete items for order ${dupOrder.order_number}: ${itemsError.message}`);
          continue;
        }

        const { error: orderError } = await supabase
          .from("orders")
          .delete()
          .eq("id", dupOrder.id);

        if (orderError) {
          results.errors.push(`Failed to delete order ${dupOrder.order_number}: ${orderError.message}`);
          continue;
        }

        results.deleted++;
      }

      if (keepOrder.status === "incomplete") {
        try {
          const emailResponse = await fetch(
            `${supabaseUrl}/functions/v1/send-order-confirmation`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${supabaseKey}`,
              },
              body: JSON.stringify({ orderId: keepOrder.id }),
            }
          );

          if (emailResponse.ok) {
            results.emailsSent++;
          } else {
            results.errors.push(`Failed to send email for order ${keepOrder.order_number}`);
          }
        } catch (emailError) {
          results.errors.push(`Email error for order ${keepOrder.order_number}: ${(emailError as Error).message}`);
        }
      }

      results.details.push({
        customer: keepOrder.customer_name,
        email: keepOrder.customer_email,
        orderNumber: keepOrder.order_number,
        action: "kept_deleted_duplicates",
        duplicates: duplicateOrders.length,
        deletedOrders: duplicateOrders.map(o => o.order_number)
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${results.processed} orders. Kept ${results.kept}, deleted ${results.deleted}, sent ${results.emailsSent} emails.`,
        ...results
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in deduplication:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: "Internal server error",
        details: (error as Error).message
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
