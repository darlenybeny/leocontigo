BEGIN;

-- Permitir únicamente los campos necesarios
-- para crear una asignación.
GRANT INSERT (docente_id, seccion_id)
ON TABLE public.docentes_secciones
TO authenticated;

-- Permitir retirar asignaciones.
GRANT DELETE
ON TABLE public.docentes_secciones
TO authenticated;

-- Solo un administrador activo puede crear
-- asignaciones entre docentes y secciones activas.
CREATE POLICY asignaciones_creacion_administrador
ON public.docentes_secciones
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT privado.obtener_rol_actual()) = 'administrador'

    AND EXISTS (
        SELECT 1
        FROM public.perfiles AS docente
        WHERE docente.id = docentes_secciones.docente_id
          AND docente.rol = 'docente'
          AND docente.activo = true
    )

    AND EXISTS (
        SELECT 1
        FROM public.secciones AS seccion
        WHERE seccion.id = docentes_secciones.seccion_id
          AND seccion.activa = true
    )
);

-- Solo un administrador activo puede
-- retirar asignaciones existentes.
CREATE POLICY asignaciones_eliminacion_administrador
ON public.docentes_secciones
FOR DELETE
TO authenticated
USING (
    (SELECT privado.obtener_rol_actual()) = 'administrador'
);

COMMIT;