BEGIN;

-- Permitir la modificacion de campos especificos del perfil.
GRANT UPDATE (nombres, apellidos, activo)
ON TABLE public.perfiles
TO authenticated;

-- Solo los administradores activos pueden modificar
-- perfiles que pertenezcan al rol docente.
CREATE POLICY perfiles_actualizacion_docentes_administrador
ON public.perfiles
FOR UPDATE
TO authenticated
USING (
    (SELECT privado.obtener_rol_actual()) = 'administrador'
    AND rol = 'docente'
)
WITH CHECK (
    (SELECT privado.obtener_rol_actual()) = 'administrador'
    AND rol = 'docente'
);

COMMIT;