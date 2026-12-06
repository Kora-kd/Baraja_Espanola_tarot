CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS reinos (
    id VARCHAR(20) PRIMARY KEY
        CHECK (id IN ('bastos', 'copas', 'espadas', 'oros')),
    nombre VARCHAR(50) NOT NULL,
    palo VARCHAR(20) NOT NULL,
    elemento VARCHAR(20) NOT NULL,
    intro TEXT NOT NULL,
    rasgos_fisicos VARCHAR(120) NOT NULL,
    tono VARCHAR(120) NOT NULL,
    icono_ruta VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS signos_zodiacales (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(25) UNIQUE NOT NULL,
    reino_id VARCHAR(20) NOT NULL,
    mes_inicio SMALLINT NOT NULL CHECK (mes_inicio BETWEEN 1 AND 12),
    dia_inicio SMALLINT NOT NULL CHECK (dia_inicio BETWEEN 1 AND 31),
    mes_fin SMALLINT NOT NULL CHECK (mes_fin BETWEEN 1 AND 12),
    dia_fin SMALLINT NOT NULL CHECK (dia_fin BETWEEN 1 AND 31),
    consejo_arcano TEXT NOT NULL,
    CONSTRAINT fk_signos_zodiacales_reino
        FOREIGN KEY (reino_id) REFERENCES reinos (id)
);

CREATE TABLE IF NOT EXISTS cartas (
    id VARCHAR(20) PRIMARY KEY,
    reino_id VARCHAR(20) NOT NULL,
    numero SMALLINT NOT NULL CHECK (numero BETWEEN 1 AND 12),
    nombre VARCHAR(50) NOT NULL,
    es_figura BOOLEAN NOT NULL DEFAULT FALSE,
    correspondencia_astro VARCHAR(100) NOT NULL,
    derecho_mensaje TEXT NOT NULL,
    derecho_consejo TEXT NOT NULL,
    derecho_energia TEXT NOT NULL,
    derecho_persona_titulo VARCHAR(100) NOT NULL,
    derecho_persona_texto TEXT NOT NULL,
    invertida_mensaje TEXT NOT NULL,
    invertida_consejo TEXT NOT NULL,
    invertida_energia TEXT NOT NULL,
    invertida_persona_titulo VARCHAR(100) NOT NULL,
    invertida_persona_texto TEXT NOT NULL,
    CONSTRAINT fk_cartas_reino
        FOREIGN KEY (reino_id) REFERENCES reinos (id),
    CONSTRAINT uq_cartas_reino_numero
        UNIQUE (reino_id, numero),
    CONSTRAINT ck_cartas_es_figura
        CHECK (es_figura = (numero BETWEEN 10 AND 12))
);

CREATE TABLE IF NOT EXISTS curiosidades_rapidas (
    id SERIAL PRIMARY KEY,
    carta_id VARCHAR(20) NOT NULL UNIQUE,
    texto TEXT NOT NULL,
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_curiosidades_rapidas_carta
        FOREIGN KEY (carta_id) REFERENCES cartas (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS secciones_teoricas (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(30) NOT NULL
        CHECK (slug IN ('historia', 'contextos', 'datos', 'cultura')),
    subtitulo VARCHAR(120) NOT NULL,
    contenido_html TEXT NOT NULL,
    orden SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS historial_tiradas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_token VARCHAR(64),
    carta_1_id VARCHAR(20) NOT NULL,
    carta_2_id VARCHAR(20) NOT NULL,
    carta_3_id VARCHAR(20) NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_historial_tiradas_carta_1
        FOREIGN KEY (carta_1_id) REFERENCES cartas (id),
    CONSTRAINT fk_historial_tiradas_carta_2
        FOREIGN KEY (carta_2_id) REFERENCES cartas (id),
    CONSTRAINT fk_historial_tiradas_carta_3
        FOREIGN KEY (carta_3_id) REFERENCES cartas (id)
);

CREATE INDEX IF NOT EXISTS idx_cartas_reino
    ON cartas (reino_id);

CREATE INDEX IF NOT EXISTS idx_signos_reino
    ON signos_zodiacales (reino_id);

CREATE INDEX IF NOT EXISTS idx_secciones_slug
    ON secciones_teoricas (slug, orden);
