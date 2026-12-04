-- Destino previsto: SPA NATUAROMA, project ref sjiyzmnoxfseforxufhf.
-- PENDIENTE: Jhon y Claude verifican cuenta, org ID, project ref y entorno antes de aplicar.
-- Esta migración no se ejecutó durante la Fase 0.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS consent_accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS consent_policy_version text;

COMMENT ON COLUMN public.orders.consent_accepted_at IS 'Fecha UTC de aceptación expresa en checkout; NULL para pedidos anteriores.';
COMMENT ON COLUMN public.orders.consent_policy_version IS 'Versión de las políticas enlazadas al momento de la aceptación.';

UPDATE public.wellness_content
SET title = 'Guía de aromas para la noche',
    description = 'Ideas para ambientar tu espacio al terminar el día'
WHERE slug = 'aromaterapia-sueno';

UPDATE public.wellness_content
SET title = 'Pausa de respiración con vela aromática',
    description = 'Una pausa guiada para observar la respiración y el aroma'
WHERE slug = 'respiracion-478';

UPDATE public.wellness_content
SET description = 'Descubre el perfil aromático de la lavanda, el eucalipto y otros aceites'
WHERE slug = 'aceites-esenciales-esenciales';

UPDATE public.wellness_content
SET description = 'Explora aromas para acompañar tus momentos de la mañana'
WHERE slug = 'rutina-matutina';
