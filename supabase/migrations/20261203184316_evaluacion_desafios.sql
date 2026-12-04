
-- LeoContigo
-- Evaluación segura de desafíos de comprensión lectora

BEGIN;

CREATE FUNCTION public.evaluar_desafio(
    p_lectura_id UUID,
    p_respuestas JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_estudiante_id UUID;
    v_total INTEGER;
    v_puntaje INTEGER;
    v_validas INTEGER;
    v_cantidad_respuestas INTEGER;
    v_porcentaje INTEGER;
    v_estrellas INTEGER;
    v_intento_id UUID;
BEGIN
    -- 1. Verificar identidad y rol

    v_estudiante_id := auth.uid();

    IF v_estudiante_id IS NULL
        OR privado.obtener_rol_actual()
            IS DISTINCT FROM 'estudiante'
    THEN
        RAISE EXCEPTION 'No tienes permiso para evaluar desafios.'
            USING ERRCODE = '42501';
    END IF;

    -- 2. Verificar acceso a la lectura

    IF NOT EXISTS (
        SELECT 1
        FROM public.lecturas AS l
        WHERE l.id = p_lectura_id
            AND l.publicada = TRUE
            AND privado.tiene_acceso_a_grado(l.grado)
    ) THEN
        RAISE EXCEPTION 'Lectura no disponible.'
            USING ERRCODE = '42501';
    END IF;

    -- 3. Validar el formato de las respuestas

    IF p_respuestas IS NULL
        OR jsonb_typeof(p_respuestas) <> 'object'
    THEN
        RAISE EXCEPTION 'Formato de respuestas invalido.'
            USING ERRCODE = '22023';
    END IF;

    SELECT COUNT(*)
    INTO v_cantidad_respuestas
    FROM jsonb_object_keys(p_respuestas);

    -- 4. Validar y evaluar las respuestas

    SELECT
        COUNT(*),
        COUNT(*) FILTER (
            WHERE jsonb_typeof(p_respuestas -> p.id::TEXT) = 'string'
                AND (p_respuestas ->> p.id::TEXT) = ANY(p.opciones)
        ),
        COUNT(*) FILTER (
            WHERE (p_respuestas ->> p.id::TEXT)
                = p.respuesta_correcta
        )
    INTO
        v_total,
        v_validas,
        v_puntaje
    FROM public.preguntas AS p
    WHERE p.lectura_id = p_lectura_id;

    IF v_total = 0 THEN
        RAISE EXCEPTION 'La lectura no tiene preguntas.'
            USING ERRCODE = '22023';
    END IF;

    IF v_cantidad_respuestas <> v_total
        OR v_validas <> v_total
    THEN
        RAISE EXCEPTION 'Las respuestas estan incompletas o son invalidas.'
            USING ERRCODE = '22023';
    END IF;

    -- 5. Calcular el porcentaje

    v_porcentaje := ROUND(
        v_puntaje * 100.0 / v_total
    );

    -- 6. Determinar las estrellas

    v_estrellas := CASE
        WHEN v_puntaje = v_total THEN 3
        WHEN v_puntaje * 100 >= v_total * 60 THEN 2
        ELSE 1
    END;

    -- 7. Registrar el resultado oficial

    INSERT INTO public.intentos (
        estudiante_id,
        lectura_id,
        puntaje,
        total_preguntas,
        porcentaje,
        estrellas
    )
    VALUES (
        v_estudiante_id,
        p_lectura_id,
        v_puntaje,
        v_total,
        v_porcentaje,
        v_estrellas
    )
    RETURNING id INTO v_intento_id;

    -- 8. Devolver el resultado al estudiante

    RETURN jsonb_build_object(
        'intento_id', v_intento_id,
        'puntaje', v_puntaje,
        'total_preguntas', v_total,
        'porcentaje', v_porcentaje,
        'estrellas', v_estrellas
    );
END;
$$;

-- Restringir los permisos de ejecución

REVOKE ALL ON FUNCTION
    public.evaluar_desafio(UUID, JSONB)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.evaluar_desafio(UUID, JSONB)
TO authenticated;

COMMIT;
