import type { ClassificationFilter } from '@/types/domain';

/**
 * Filtros del libro de compras, en un módulo propio y puro.
 *
 * Viven fuera de la página por dos razones. Se pueden testear sin renderizar
 * nada —igual que `buildPurchaseDocumentWhere` del backend, y por el mismo
 * motivo: es donde un error hace que el contador mire un conjunto de compras
 * distinto del que cree estar mirando—, y exportar constantes desde un archivo
 * de componentes rompe el fast refresh de Vite.
 */

/** Valor de un select de filtro cuando no acota nada. */
export const ALL = 'all';

/**
 * Valor del filtro de actividad para "compras sin actividad resuelta".
 *
 * Es el literal que entiende la API, y el filtro que más se usa después de
 * sembrar el catálogo: muestra exactamente lo que queda por resolver.
 */
export const SIN_ACTIVIDAD = 'none';

export const CLASSIFICATION_OPTIONS: { value: ClassificationFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'classified', label: 'Clasificadas' },
  { value: 'unclassified', label: 'Sin clasificar' },
];

export interface Filters {
  receptorId: string;
  emisorId: string;
  accountId: string;
  from: string;
  to: string;
  month: string;
  classification: ClassificationFilter;
  /** Id de una actividad, el literal `none`, o `ALL`. */
  activityId: string;
}

export const DEFAULT_FILTERS: Filters = {
  receptorId: ALL,
  emisorId: ALL,
  accountId: ALL,
  from: '',
  to: '',
  month: '',
  classification: 'all',
  activityId: ALL,
};

/**
 * Query de filtros SIN paginación: la usan el listado, el resumen y el export,
 * para que los tres miren exactamente el mismo conjunto de compras.
 */
export function buildFiltersQuery(filters: Filters, search: string): string {
  const params = new URLSearchParams();
  if (filters.receptorId !== ALL) params.set('receptorId', filters.receptorId);
  if (filters.emisorId !== ALL) params.set('emisorId', filters.emisorId);
  if (filters.accountId !== ALL) params.set('accountId', filters.accountId);
  if (filters.month) {
    params.set('month', filters.month);
  } else {
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);
  }
  if (search.trim()) params.set('q', search.trim());
  if (filters.classification !== 'all') params.set('classification', filters.classification);
  if (filters.activityId !== ALL) params.set('activityId', filters.activityId);
  return params.toString();
}

/**
 * Cuántos filtros están acotando el listado.
 *
 * El panel lo muestra, y por eso la actividad TIENE que contar: si no, un libro
 * filtrado por actividad se vería como el libro completo del contribuyente.
 */
export function countActiveFilters(filters: Filters, search: string): number {
  return [
    filters.receptorId !== ALL,
    filters.emisorId !== ALL,
    filters.accountId !== ALL,
    filters.from !== '',
    filters.to !== '',
    filters.month !== '',
    filters.classification !== 'all',
    filters.activityId !== ALL,
    search.trim() !== '',
  ].filter(Boolean).length;
}

/**
 * Filtros que dejan compras del período FUERA del Anexo 3.
 *
 * El export manda exactamente el filtro en pantalla, y el anexo se presenta
 * con todas las compras del receptor en el período. Receptor, mes y rango de
 * fechas definen ese conjunto; todo lo demás lo recorta. Un proveedor o una
 * búsqueda olvidados producen un archivo válido para Hacienda pero
 * incompleto, sin ningún error: por eso el panel de export los nombra.
 *
 * Devuelve las etiquetas tal como se ven en el panel de filtros.
 */
export function anexoNarrowingFilters(filters: Filters, search: string): string[] {
  const labels: string[] = [];
  if (filters.emisorId !== ALL) labels.push('Proveedor (emisor)');
  if (filters.accountId !== ALL) labels.push('Cuenta de correo');
  if (filters.classification !== 'all') labels.push('Clasificación');
  if (filters.activityId !== ALL) labels.push('Actividad');
  if (search.trim() !== '') labels.push('Buscar');
  return labels;
}

/** Suelta los filtros de `anexoNarrowingFilters` y conserva receptor y período. */
export function withoutNarrowingFilters(filters: Filters): Filters {
  return {
    ...DEFAULT_FILTERS,
    receptorId: filters.receptorId,
    month: filters.month,
    from: filters.from,
    to: filters.to,
  };
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

function idOrAll(value: string | null): string {
  return value !== null && UUID_PATTERN.test(value) ? value : ALL;
}

function matchOrEmpty(value: string | null, pattern: RegExp): string {
  return value !== null && pattern.test(value) ? value : '';
}

/**
 * Inversa de `buildFiltersQuery`: reconstruye los filtros desde la URL.
 *
 * La URL es lo que hace que el filtro sobreviva a ir a "Clasificación por
 * receptor" y volver. Como cualquiera puede editarla, un valor mal formado se
 * descarta en lugar de llegar a la API como un 400.
 */
export function parseFiltersQuery(query: string | URLSearchParams): {
  filters: Filters;
  search: string;
} {
  const params = typeof query === 'string' ? new URLSearchParams(query) : query;

  const receptorId = idOrAll(params.get('receptorId'));
  const month = matchOrEmpty(params.get('month'), MONTH_PATTERN);
  const classification = params.get('classification');
  const activity = params.get('activityId');

  const filters: Filters = {
    receptorId,
    emisorId: idOrAll(params.get('emisorId')),
    accountId: idOrAll(params.get('accountId')),
    month,
    // Mismo criterio que la API: el mes gana sobre el rango.
    from: month ? '' : matchOrEmpty(params.get('from'), DATE_PATTERN),
    to: month ? '' : matchOrEmpty(params.get('to'), DATE_PATTERN),
    classification:
      classification === 'classified' || classification === 'unclassified' ? classification : 'all',
    // La actividad es de UN contribuyente: sin receptor la API responde 404.
    activityId:
      receptorId === ALL ? ALL : activity === SIN_ACTIVIDAD ? SIN_ACTIVIDAD : idOrAll(activity),
  };

  return { filters, search: (params.get('q') ?? '').trim() };
}

export const LIBRO_COMPRAS_PATH = '/libro-compras';

/**
 * Destino del "Volver al libro de compras" de las pantallas satélite.
 *
 * El libro pasa su ruta con filtros en el estado de navegación; si no llega
 * (recarga, enlace directo) se vuelve al libro limpio. Solo se acepta el libro
 * mismo, nunca otra ruta.
 */
export function readLibroReturnTo(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'returnTo' in state) {
    const { returnTo } = state as { returnTo: unknown };
    if (
      typeof returnTo === 'string' &&
      (returnTo === LIBRO_COMPRAS_PATH || returnTo.startsWith(`${LIBRO_COMPRAS_PATH}?`))
    ) {
      return returnTo;
    }
  }
  return LIBRO_COMPRAS_PATH;
}
