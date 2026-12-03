BEGIN;

-- Permitir al backend registrar y verificar perfiles.
GRANT INSERT, SELECT
ON TABLE public.perfiles
TO service_role;

COMMIT;