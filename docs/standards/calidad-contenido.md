# Rúbrica de calidad de contenido

Estándar que aplica `language-auditor` (y que `learning-designer` usa al producir).
Una actividad se aprueba solo sin hallazgos **bloqueantes** ni **mayores** abiertos.

## Severidades

| Severidad | Definición | Ejemplo |
|---|---|---|
| Bloqueante | El alumno aprende algo incorrecto o no puede completar la actividad | Clave de respuesta errónea; dos opciones correctas en un ítem de respuesta única; error gramatical en el modelo |
| Mayor | Afecta el aprendizaje o la experiencia, aunque no enseña un error | Ítem muy por encima o por debajo del nivel; instrucción ambigua; inglés correcto pero antinatural |
| Menor | Pulido | Puntuación inconsistente; retroalimentación mejorable |

## Criterios

### 1. Corrección del inglés
- Gramática, ortografía y puntuación correctas.
- Inglés americano (ADR-0003): ortografía, vocabulario y fechas. Una forma
  británica es hallazgo **mayor**, salvo que la actividad enseñe la diferencia.
- Las frases suenan a lo que diría un hablante nativo en ese contexto.

### 2. Nivel CEFR
- Vocabulario y estructuras gramaticales acordes al nivel declarado. Referencia:
  descriptores del Common European Framework of Reference.
- Un ítem puede exigir un nivel superior solo si el spec lo justifica (p. ej. input
  comprensible de escucha), y debe estar marcado.

### 3. Ítems y claves
- Cada ítem tiene exactamente una respuesta correcta, salvo que el diseño declare
  varias, y entonces todas están en la clave.
- Los distractores son plausibles para el nivel, no absurdos, y ninguno es correcto
  en otra variante del inglés.
- Respuestas abiertas: la clave lista las variantes aceptables (contracciones,
  mayúsculas, apóstrofo tipográfico).

### 4. Instrucciones y retroalimentación (en inglés, ADR-0008)
- Claras, breves, sin ambigüedad; un adulto sabe qué hacer sin ayuda.
- Inglés claro y simple, a un nivel igual o inferior al CEFR declarado de la
  actividad. Una instrucción por encima del nivel es hallazgo **mayor**.
- La retroalimentación explica el porqué, no solo "correcto/incorrecto".
- Apoyo en español solo si Jonattan lo aprueba (pendiente en FEAT-004).

### 5. Pertinencia pedagógica
- Cada ítem sirve a un objetivo del spec; cada objetivo tiene ítems.
- Progresión de dificultad dentro de la actividad.
- Errores típicos de hispanohablantes considerados (false friends, orden de
  adjetivos, presente simple vs continuo, pronunciación de -ed…) cuando el tema lo permite.

### 6. Pertinencia cultural y de contenido
- Adecuado para adultos; sin estereotipos ni contenido ofensivo.
- Sin material copiado con derechos de autor: textos y letras ajenas solo como
  cita breve y referenciada, o reemplazados por contenido original.

### 7. Accesibilidad del contenido
- Audio con transcripción; video con subtítulos.
- Imágenes con texto alternativo; el significado nunca depende solo del color.
