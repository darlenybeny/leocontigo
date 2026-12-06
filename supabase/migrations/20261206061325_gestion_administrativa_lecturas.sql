BEGIN;

-- =====================================================
-- 1. AUTORIZACION ADMINISTRATIVA
-- =====================================================

CREATE FUNCTION privado.exigir_administrador()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF auth.uid() IS NULL
        OR privado.obtener_rol_actual()
            IS DISTINCT FROM 'administrador'
    THEN
        RAISE EXCEPTION 'Se requiere un administrador activo.'
            USING ERRCODE = '42501';
    END IF;
END;
$$;


-- =====================================================
-- 2. VALIDACION DEL CONTENIDO EDUCATIVO
-- =====================================================

CREATE FUNCTION privado.validar_contenido_lectura(
    p_lectura JSONB,
    p_preguntas JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_pregunta JSONB;
    v_opcion JSONB;
    v_opciones TEXT[];
    v_respuesta TEXT;
BEGIN
    IF jsonb_typeof(p_lectura)
        IS DISTINCT FROM 'object'
    THEN
        RAISE EXCEPTION 'Formato de lectura invalido.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_typeof(p_lectura -> 'titulo')
            IS DISTINCT FROM 'string'
        OR COALESCE(
            length(btrim(p_lectura ->> 'titulo')), 0
        ) NOT BETWEEN 1 AND 150
    THEN
        RAISE EXCEPTION 'El titulo debe tener entre 1 y 150 caracteres.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_typeof(p_lectura -> 'descripcion')
            IS DISTINCT FROM 'string'
        OR COALESCE(
            length(btrim(p_lectura ->> 'descripcion')), 0
        ) = 0
    THEN
        RAISE EXCEPTION 'La descripcion es obligatoria.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_typeof(p_lectura -> 'contenido')
            IS DISTINCT FROM 'string'
        OR COALESCE(
            length(btrim(p_lectura ->> 'contenido')), 0
        ) = 0
    THEN
        RAISE EXCEPTION 'El contenido es obligatorio.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_typeof(p_lectura -> 'grado')
            IS DISTINCT FROM 'number'
        OR COALESCE(
            p_lectura ->> 'grado', ''
        ) !~ '^[1-9]$'
    THEN
        RAISE EXCEPTION 'El grado debe estar entre 1 y 9.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_typeof(p_lectura -> 'nivel')
            IS DISTINCT FROM 'number'
        OR COALESCE(
            p_lectura ->> 'nivel', ''
        ) !~ '^[0-9]{1,5}$'
    THEN
        RAISE EXCEPTION 'El nivel debe ser un entero positivo.'
            USING ERRCODE = '22023';
    END IF;

    IF (p_lectura ->> 'nivel')::INTEGER
        NOT BETWEEN 1 AND 32767
    THEN
        RAISE EXCEPTION 'Nivel fuera del rango permitido.'
            USING ERRCODE = '22023';
    END IF;

    IF p_lectura ? 'imagen_url'
        AND jsonb_typeof(p_lectura -> 'imagen_url')
            NOT IN ('string', 'null')
    THEN
        RAISE EXCEPTION 'Formato de imagen invalido.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_typeof(p_preguntas)
        IS DISTINCT FROM 'array'
    THEN
        RAISE EXCEPTION 'Formato de preguntas invalido.'
            USING ERRCODE = '22023';
    END IF;

    IF jsonb_array_length(p_preguntas)
        NOT BETWEEN 1 AND 20
    THEN
        RAISE EXCEPTION 'La lectura debe tener entre 1 y 20 preguntas.'
            USING ERRCODE = '22023';
    END IF;

    FOR v_pregunta IN
        SELECT value
        FROM jsonb_array_elements(p_preguntas)
    LOOP
        IF jsonb_typeof(v_pregunta)
            IS DISTINCT FROM 'object'
        THEN
            RAISE EXCEPTION 'Formato de pregunta invalido.'
                USING ERRCODE = '22023';
        END IF;

        IF jsonb_typeof(v_pregunta -> 'enunciado')
                IS DISTINCT FROM 'string'
            OR COALESCE(
                length(btrim(v_pregunta ->> 'enunciado')), 0
            ) = 0
        THEN
            RAISE EXCEPTION 'El enunciado es obligatorio.'
                USING ERRCODE = '22023';
        END IF;

        IF jsonb_typeof(v_pregunta -> 'explicacion')
                IS DISTINCT FROM 'string'
            OR COALESCE(
                length(btrim(v_pregunta ->> 'explicacion')), 0
            ) = 0
        THEN
            RAISE EXCEPTION 'La explicacion es obligatoria.'
                USING ERRCODE = '22023';
        END IF;

        IF jsonb_typeof(v_pregunta -> 'opciones')
            IS DISTINCT FROM 'array'
        THEN
            RAISE EXCEPTION 'Formato de opciones invalido.'
                USING ERRCODE = '22023';
        END IF;

        IF jsonb_array_length(v_pregunta -> 'opciones')
            NOT BETWEEN 2 AND 4
        THEN
            RAISE EXCEPTION 'Cada pregunta debe tener entre 2 y 4 opciones.'
                USING ERRCODE = '22023';
        END IF;

        FOR v_opcion IN
            SELECT value
            FROM jsonb_array_elements(v_pregunta -> 'opciones')
        LOOP
            IF jsonb_typeof(v_opcion)
                    IS DISTINCT FROM 'string'
                OR COALESCE(
                    length(btrim(v_opcion #>> '{}')), 0
                ) = 0
            THEN
                RAISE EXCEPTION 'Las opciones deben ser textos no vacios.'
                    USING ERRCODE = '22023';
            END IF;
        END LOOP;

        SELECT array_agg(btrim(value) ORDER BY posicion)
        INTO v_opciones
        FROM jsonb_array_elements_text(
            v_pregunta -> 'opciones'
        ) WITH ORDINALITY AS opciones(value, posicion);

        IF (
            SELECT COUNT(DISTINCT lower(opcion))
            FROM unnest(v_opciones) AS opcion
        ) <> cardinality(v_opciones)
        THEN
            RAISE EXCEPTION 'No se permiten opciones duplicadas.'
                USING ERRCODE = '22023';
        END IF;

        IF jsonb_typeof(v_pregunta -> 'respuesta_correcta')
            IS DISTINCT FROM 'string'
        THEN
            RAISE EXCEPTION 'La respuesta correcta es obligatoria.'
                USING ERRCODE = '22023';
        END IF;

        v_respuesta := btrim(
            v_pregunta ->> 'respuesta_correcta'
        );

        IF NOT (v_respuesta = ANY(v_opciones))
        THEN
            RAISE EXCEPTION 'La respuesta correcta debe pertenecer a las opciones.'
                USING ERRCODE = '22023';
        END IF;
    END LOOP;
END;
$$;


-- =====================================================
-- 3. ALMACENAMIENTO REUTILIZABLE DE PREGUNTAS
-- =====================================================

CREATE FUNCTION privado.insertar_preguntas_lectura(
    p_lectura_id UUID,
    p_preguntas JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.preguntas (
        lectura_id,
        enunciado,
        opciones,
        respuesta_correcta,
        explicacion,
        orden
    )
    SELECT
        p_lectura_id,
        btrim(pregunta ->> 'enunciado'),
        ARRAY(
            SELECT btrim(value)
            FROM jsonb_array_elements_text(
                pregunta -> 'opciones'
            ) WITH ORDINALITY AS opciones(value, posicion)
            ORDER BY posicion
        ),
        btrim(pregunta ->> 'respuesta_correcta'),
        btrim(pregunta ->> 'explicacion'),
        posicion::SMALLINT
    FROM jsonb_array_elements(p_preguntas)
        WITH ORDINALITY AS preguntas(pregunta, posicion);
END;
$$;


-- =====================================================
-- 4. CONSULTAR DETALLE ADMINISTRATIVO
-- =====================================================

CREATE FUNCTION public.obtener_lectura_administrador(
    p_lectura_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_lectura public.lecturas%ROWTYPE;
    v_preguntas JSONB;
    v_total_intentos BIGINT;
BEGIN
    PERFORM privado.exigir_administrador();

    SELECT *
    INTO v_lectura
    FROM public.lecturas
    WHERE id = p_lectura_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La lectura no existe.'
            USING ERRCODE = '22023';
    END IF;

    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', p.id,
                'enunciado', p.enunciado,
                'opciones', p.opciones,
                'respuesta_correcta', p.respuesta_correcta,
                'explicacion', p.explicacion,
                'orden', p.orden
            )
            ORDER BY p.orden
        ),
        '[]'::JSONB
    )
    INTO v_preguntas
    FROM public.preguntas AS p
    WHERE p.lectura_id = p_lectura_id;

    SELECT COUNT(*)
    INTO v_total_intentos
    FROM public.intentos
    WHERE lectura_id = p_lectura_id;

    RETURN jsonb_build_object(
        'lectura', to_jsonb(v_lectura),
        'preguntas', v_preguntas,
        'total_intentos', v_total_intentos,
        'editable',
            NOT v_lectura.publicada
            AND v_total_intentos = 0
    );
END;
$$;


-- =====================================================
-- 5. CREAR LECTURA COMO BORRADOR
-- =====================================================

CREATE FUNCTION public.crear_lectura_administrador(
    p_lectura JSONB,
    p_preguntas JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_lectura_id UUID;
BEGIN
    PERFORM privado.exigir_administrador();

    PERFORM privado.validar_contenido_lectura(
        p_lectura,
        p_preguntas
    );

    INSERT INTO public.lecturas (
        titulo,
        descripcion,
        contenido,
        imagen_url,
        grado,
        nivel,
        publicada
    )
    VALUES (
        btrim(p_lectura ->> 'titulo'),
        btrim(p_lectura ->> 'descripcion'),
        btrim(p_lectura ->> 'contenido'),
        NULLIF(btrim(p_lectura ->> 'imagen_url'), ''),
        (p_lectura ->> 'grado')::SMALLINT,
        (p_lectura ->> 'nivel')::SMALLINT,
        FALSE
    )
    RETURNING id INTO v_lectura_id;

    PERFORM privado.insertar_preguntas_lectura(
        v_lectura_id,
        p_preguntas
    );

    RETURN v_lectura_id;
END;
$$;


-- =====================================================
-- 6. EDITAR BORRADORES SIN HISTORIAL ACADEMICO
-- =====================================================

CREATE FUNCTION public.editar_lectura_administrador(
    p_lectura_id UUID,
    p_lectura JSONB,
    p_preguntas JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_publicada BOOLEAN;
BEGIN
    PERFORM privado.exigir_administrador();

    SELECT publicada
    INTO v_publicada
    FROM public.lecturas
    WHERE id = p_lectura_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La lectura no existe.'
            USING ERRCODE = '22023';
    END IF;

    IF v_publicada THEN
        RAISE EXCEPTION 'Retira la publicacion antes de editar.'
            USING ERRCODE = '22023';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.intentos
        WHERE lectura_id = p_lectura_id
    ) THEN
        RAISE EXCEPTION 'No se puede modificar una lectura con intentos registrados.'
            USING ERRCODE = '22023';
    END IF;

    PERFORM privado.validar_contenido_lectura(
        p_lectura,
        p_preguntas
    );

    UPDATE public.lecturas
    SET
        titulo = btrim(p_lectura ->> 'titulo'),
        descripcion = btrim(p_lectura ->> 'descripcion'),
        contenido = btrim(p_lectura ->> 'contenido'),
        imagen_url = NULLIF(
            btrim(p_lectura ->> 'imagen_url'), ''
        ),
        grado = (p_lectura ->> 'grado')::SMALLINT,
        nivel = (p_lectura ->> 'nivel')::SMALLINT
    WHERE id = p_lectura_id;

    DELETE FROM public.preguntas
    WHERE lectura_id = p_lectura_id;

    PERFORM privado.insertar_preguntas_lectura(
        p_lectura_id,
        p_preguntas
    );

    RETURN p_lectura_id;
END;
$$;


-- =====================================================
-- 7. PUBLICAR O RETIRAR UNA LECTURA
-- =====================================================

CREATE FUNCTION public.cambiar_publicacion_lectura(
    p_lectura_id UUID,
    p_publicada BOOLEAN
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_lectura public.lecturas%ROWTYPE;
    v_preguntas JSONB;
BEGIN
    PERFORM privado.exigir_administrador();

    IF p_publicada IS NULL THEN
        RAISE EXCEPTION 'Estado de publicacion invalido.'
            USING ERRCODE = '22023';
    END IF;

    SELECT *
    INTO v_lectura
    FROM public.lecturas
    WHERE id = p_lectura_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La lectura no existe.'
            USING ERRCODE = '22023';
    END IF;

    IF p_publicada THEN
        SELECT COALESCE(
            jsonb_agg(
                jsonb_build_object(
                    'enunciado', p.enunciado,
                    'opciones', p.opciones,
                    'respuesta_correcta', p.respuesta_correcta,
                    'explicacion', p.explicacion
                )
                ORDER BY p.orden
            ),
            '[]'::JSONB
        )
        INTO v_preguntas
        FROM public.preguntas AS p
        WHERE p.lectura_id = p_lectura_id;

        PERFORM privado.validar_contenido_lectura(
            to_jsonb(v_lectura),
            v_preguntas
        );
    END IF;

    UPDATE public.lecturas
    SET publicada = p_publicada
    WHERE id = p_lectura_id;

    RETURN p_lectura_id;
END;
$$;


-- =====================================================
-- 8. COORDINAR EVALUACION Y EDICION ADMINISTRATIVA
-- =====================================================

-- Conservar la implementacion original de evaluacion
-- dentro del esquema privado.

ALTER FUNCTION public.evaluar_desafio(UUID, JSONB)
SET SCHEMA privado;

ALTER FUNCTION privado.evaluar_desafio(UUID, JSONB)
RENAME TO evaluar_desafio_interno;

-- Mantener el contrato RPC que utiliza el frontend.

CREATE FUNCTION public.evaluar_desafio(
    p_lectura_id UUID,
    p_respuestas JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF auth.uid() IS NULL
        OR privado.obtener_rol_actual()
            IS DISTINCT FROM 'estudiante'
    THEN
        RAISE EXCEPTION 'No tienes permiso para evaluar desafios.'
            USING ERRCODE = '42501';
    END IF;

    -- Permitir evaluaciones simultaneas, pero impedir
    -- modificaciones administrativas durante el intento.

    PERFORM l.id
    FROM public.lecturas AS l
    WHERE l.id = p_lectura_id
        AND l.publicada = TRUE
        AND privado.tiene_acceso_a_grado(l.grado)
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Lectura no disponible.'
            USING ERRCODE = '42501';
    END IF;

    RETURN privado.evaluar_desafio_interno(
        p_lectura_id,
        p_respuestas
    );
END;
$$;


-- =====================================================
-- 9. RESTRINGIR FUNCIONES PRIVADAS
-- =====================================================

REVOKE ALL ON FUNCTION
    privado.exigir_administrador()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    privado.validar_contenido_lectura(JSONB, JSONB)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    privado.insertar_preguntas_lectura(UUID, JSONB)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    privado.evaluar_desafio_interno(UUID, JSONB)
FROM PUBLIC, anon, authenticated;


-- =====================================================
-- 10. PERMISOS DE LAS FUNCIONES PUBLICAS
-- =====================================================

REVOKE ALL ON FUNCTION
    public.obtener_lectura_administrador(UUID)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.crear_lectura_administrador(JSONB, JSONB)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.editar_lectura_administrador(UUID, JSONB, JSONB)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.cambiar_publicacion_lectura(UUID, BOOLEAN)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.evaluar_desafio(UUID, JSONB)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.obtener_lectura_administrador(UUID)
TO authenticated;

GRANT EXECUTE ON FUNCTION
    public.crear_lectura_administrador(JSONB, JSONB)
TO authenticated;

GRANT EXECUTE ON FUNCTION
    public.editar_lectura_administrador(UUID, JSONB, JSONB)
TO authenticated;

GRANT EXECUTE ON FUNCTION
    public.cambiar_publicacion_lectura(UUID, BOOLEAN)
TO authenticated;

GRANT EXECUTE ON FUNCTION
    public.evaluar_desafio(UUID, JSONB)
TO authenticated;

COMMIT;