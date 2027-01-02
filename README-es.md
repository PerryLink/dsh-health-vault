<div align="center">

# dsh-health-vault

**Bóveda local sin conexión de tendencias de chequeos médicos personales y familiares para DeepSeek Harness: aislamiento por miembro, normalización de sinónimos y unidades entre hospitales y exportación de resumen de 1 página previo a la consulta.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Detalles del mercado](docs/MARKET-en.md)

</div>

> **Límite de privacidad de doble eje**: El aislamiento de ejecución es `Plugin Local-Only` (todos los registros permanecen en disco mediante escrituras atómicas `.tmp -> rename`, sin sincronización en la nube). La salida de extremo a extremo es `Egress: Unknown (Host-Managed)` porque los resúmenes consultados entran al contexto del LLM anfitrión; combina con modelos locales o `dsh-mask` para datos sensibles.

`dsh-health-vault` (ID de fila Cordis `perrylink-health-vault`) resuelve la inconsistencia de nombres y unidades de laboratorio entre hospitales y años (`mmol/L` vs `mg/dL`), distingue cambios de rangos de referencia frente a derivas reales y exporta un resumen de 1 página con descargo médico obligatorio.

## Inicio rápido

1. Instala el complemento en tu espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-health-vault
```

2. Verifica que `perrylink-health-vault` esté montado en tu perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-health-vault'
```

3. Prueba esta primera instrucción:

> Registra mis chequeos anuales 2024–2026 en la bóveda local, normaliza las unidades, revisa la tendencia de glucosa en ayunas, LDL y ALT y exporta un resumen de 1 página para la consulta.

Para desinstalar, ejecuta `dsh plugin --profile <name> remove dsh-health-vault`.

## Capacidades principales

- **Archivos independientes por miembro**: Gestiona historiales médicos separados para ti, tu pareja y tus padres.
- **Normalización entre hospitales**: Diccionario integrado de sinónimos y conversión de unidades para hemograma, hígado, riñón, lípidos, glucosa y tiroides conservando valores originales.
- **Detección de deriva y rangos de referencia**: Señala valores fuera de rango, derivas consecutivas y cambios en los intervalos de referencia del laboratorio.
- **Resumen de 1 página previo a la consulta**: Genera un resumen Markdown listo para imprimir con descargo obligatorio de no diagnóstico.

## Comandos, herramientas e interfaz

Registra 5 herramientas principales sin interfaz web independiente:

| Herramienta | Nivel de riesgo | Propósito |
| --- | --- | --- |
| `health_ingest_report` | R1 (escritura local) | Incorpora indicadores por miembro y fecha de forma idempotente |
| `health_normalize_metrics` | R1 (escritura local) | Normaliza sinónimos de indicadores y unidades (`mmol/L` ↔ `mg/dL`) |
| `health_query_trend` | R0 (solo lectura) | Consulta series multianuales y dirección de cambio de un indicador |
| `health_flag_changes` | R0 (solo lectura) | Señala valores fuera de rango, derivas y cambios de referencia |
| `health_export_visit_brief` | R1 (escritura local) | Exporta un resumen Markdown de 1 página con descargo médico |

## Configuración

No requiere claves de configuración obligatorias en tiempo de ejecución; se monta mediante `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-health-vault
      name: 'dsh-health-vault'
```

## Límites de seguridad y compatibilidad

- **No es consejo médico**: Organiza datos históricos de laboratorio solo para referencia personal; **no constituye diagnóstico médico, receta ni tratamiento**. Consulta siempre a un médico colegiado.
- **Solo local, cero llamadas externas**: Sin dependencias nativas ni Docker; escritura atómica `.tmp -> rename`.
- **Interoperabilidad**: Combínalo con `dsh-ingest` para OCR local de PDF escaneados y `dsh-mask` antes de compartir resúmenes.
- **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC por defecto de `0.4.1-alpha.1`); Node.js `^24.22.3 || >=26.13.1`.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE). Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/MARKET-zh.md](docs/MARKET-zh.md).
