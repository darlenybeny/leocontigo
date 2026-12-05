BEGIN;

-- Permitir las operaciones necesarias sobre las secciones.
-- Las políticas RLS restringirán su ejecución al administrador.

GRANT INSERT (
    grado,
    seccion,
    anio_lectivo
)
ON TABLE public.secciones
TO authenticated;

GRANT UPDATE (
    grado,
    seccion,
    anio_lectivo,
    activa
)
ON TABLE public.secciones
TO authenticated;

-- Solo un administrador activo puede crear secciones.

CREATE POLICY secciones_creacion_administrador
ON public.secciones
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT privado.obtener_rol_actual()) = 'administrador'
);

-- Solo un administrador activo puede modificar secciones.

CREATE POLICY secciones_actualizacion_administrador
ON public.secciones
FOR UPDATE
TO authenticated
USING (
    (SELECT privado.obtener_rol_actual()) = 'administrador'
)
WITH CHECK (
    (SELECT privado.obtener_rol_actual()) = 'administrador'
);

COMMIT;