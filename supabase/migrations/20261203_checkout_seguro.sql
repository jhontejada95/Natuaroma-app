-- NATUAROMA: aplicar en el proyecto verificado antes de desplegar el código.
-- No ejecutar en el Supabase de Xcala. No registra ni imprime secretos.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS return_token text;

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_return_token
  ON public.orders (return_token) WHERE return_token IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'orders_return_token_format'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_return_token_format
      CHECK (return_token IS NULL OR return_token ~ '^[a-f0-9]{64}$');
  END IF;
END;
$$;

-- Una llamada = una transacción. El bloqueo de la fila de la orden serializa
-- avisos simultáneos; los productos se bloquean en orden estable antes de
-- descontar cualquiera. Sin stock, el pago queda registrado y la orden
-- cancelada para conciliación/reembolso, sin entregar acceso Wellness.
CREATE OR REPLACE FUNCTION public.confirm_paid_order(
  p_order_id uuid,
  p_payment_id text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  current_status text;
  item record;
  available_stock integer;
  has_items boolean := false;
  stock_ok boolean := true;
BEGIN
  SELECT payment_status INTO current_status
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF current_status = 'paid' THEN RETURN 'already_paid'; END IF;

  FOR item IN
    SELECT product_id, sum(quantity)::integer AS quantity
    FROM public.order_items
    WHERE order_id = p_order_id
    GROUP BY product_id
    ORDER BY product_id
  LOOP
    has_items := true;
    SELECT stock INTO available_stock
    FROM public.products
    WHERE id = item.product_id
    FOR UPDATE;
    IF NOT FOUND OR available_stock < item.quantity THEN
      stock_ok := false;
    END IF;
  END LOOP;

  IF NOT has_items OR NOT stock_ok THEN
    UPDATE public.orders SET
      payment_status = 'paid',
      order_status = 'cancelled',
      notes = 'STOCK_ERROR:mp_payment:' || p_payment_id
    WHERE id = p_order_id;
    RETURN 'stock_error';
  END IF;

  FOR item IN
    SELECT product_id, sum(quantity)::integer AS quantity
    FROM public.order_items
    WHERE order_id = p_order_id
    GROUP BY product_id
    ORDER BY product_id
  LOOP
    UPDATE public.products SET stock = stock - item.quantity
    WHERE id = item.product_id;
  END LOOP;

  UPDATE public.orders SET
    payment_status = 'paid',
    order_status = 'processing',
    notes = 'mp_payment:' || p_payment_id
  WHERE id = p_order_id;
  RETURN 'processed';
END;
$$;

REVOKE ALL ON FUNCTION public.confirm_paid_order(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_paid_order(uuid, text) TO service_role;
