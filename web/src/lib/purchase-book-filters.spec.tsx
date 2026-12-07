import { render, screen } from '@testing-library/react';

import type { ResolvedActivity } from '@/types/domain';
import { ActivityBadge } from '@/components/purchase-book/ActivityBadge';
import {
  anexoNarrowingFilters,
  buildFiltersQuery,
  countActiveFilters,
  DEFAULT_FILTERS,
  LIBRO_COMPRAS_PATH,
  parseFiltersQuery,
  readLibroReturnTo,
  withoutNarrowingFilters,
} from '@/lib/purchase-book-filters';
import type { Filters } from '@/lib/purchase-book-filters';

const ACTIVITY_ID = '44444444-4444-4444-4444-444444444444';
const RECEPTOR_ID = '22222222-2222-2222-2222-222222222222';

function filtros(overrides: Partial<Filters> = {}): Filters {
  return { ...DEFAULT_FILTERS, ...overrides };
}

describe('buildFiltersQuery — actividad', () => {
  it('sin filtro de actividad no manda el parámetro', () => {
    expect(buildFiltersQuery(filtros(), '')).not.toContain('activityId');
  });

  it('manda el id de la actividad elegida', () => {
    const query = buildFiltersQuery(filtros({ activityId: ACTIVITY_ID }), '');
    expect(new URLSearchParams(query).get('activityId')).toBe(ACTIVITY_ID);
  });

  it('manda el literal none para las compras sin actividad', () => {
    const query = buildFiltersQuery(filtros({ activityId: 'none' }), '');
    expect(new URLSearchParams(query).get('activityId')).toBe('none');
  });

  it('el filtro de actividad convive con el resto', () => {
    const query = buildFiltersQuery(
      filtros({ receptorId: RECEPTOR_ID, month: '2026-05', activityId: ACTIVITY_ID }),
      'ferreteria',
    );
    const params = new URLSearchParams(query);

    expect(params.get('receptorId')).toBe(RECEPTOR_ID);
    expect(params.get('month')).toBe('2026-05');
    expect(params.get('activityId')).toBe(ACTIVITY_ID);
    expect(params.get('q')).toBe('ferreteria');
  });
});

describe('countActiveFilters', () => {
  it('cuenta la actividad como filtro activo', () => {
    // El contador del panel le avisa al usuario que está viendo un subconjunto.
    // Si la actividad no contara, un libro filtrado se vería como completo.
    expect(countActiveFilters(filtros(), '')).toBe(0);
    expect(countActiveFilters(filtros({ activityId: ACTIVITY_ID }), '')).toBe(1);
    expect(countActiveFilters(filtros({ activityId: 'none' }), '')).toBe(1);
  });
});

describe('ActivityBadge', () => {
  function badge(resolved: ResolvedActivity | null) {
    return render(<ActivityBadge resolved={resolved} />);
  }

  it('sin actividad resuelta lo dice', () => {
    badge({ activityId: null, source: 'missing', activity: null });
    expect(screen.getByText('Sin actividad')).toBeInTheDocument();
  });

  it('un documento sin el campo tampoco rompe', () => {
    badge(null);
    expect(screen.getByText('Sin actividad')).toBeInTheDocument();
  });

  /**
   * El origen es lo que decide DÓNDE corregir: una heredada se arregla para
   * todas las compras de ese proveedor mapeándolo una vez; un override es de
   * esa compra sola. Con el nombre solo, las dos se ven igual.
   */
  it('distingue la heredada del proveedor de la propia de la compra', () => {
    const activity = {
      id: ACTIVITY_ID,
      nombre: 'Restaurantes',
      codActividad: '56101',
      active: true,
    };

    const { unmount } = badge({ activityId: ACTIVITY_ID, source: 'supplier-default', activity });
    expect(screen.getByText('Del proveedor')).toBeInTheDocument();
    unmount();

    badge({ activityId: ACTIVITY_ID, source: 'override', activity });
    expect(screen.getByText('Propia de esta compra')).toBeInTheDocument();
  });

  it('una actividad que ya no está en el catálogo no rompe la fila', () => {
    badge({ activityId: ACTIVITY_ID, source: 'override', activity: null });
    expect(screen.getByText('Actividad no encontrada')).toBeInTheDocument();
  });
});

const EMISOR_ID = '33333333-3333-3333-3333-333333333333';
const ACCOUNT_ID = '55555555-5555-5555-5555-555555555555';

describe('anexoNarrowingFilters', () => {
  it('receptor y mes no recortan el anexo', () => {
    expect(
      anexoNarrowingFilters(filtros({ receptorId: RECEPTOR_ID, month: '2026-11' }), ''),
    ).toEqual([]);
  });

  it('un rango de fechas tampoco recorta: es el período, no un filtro extra', () => {
    const filters = filtros({ receptorId: RECEPTOR_ID, from: '2026-11-01', to: '2026-11-15' });
    expect(anexoNarrowingFilters(filters, '')).toEqual([]);
  });

  it('nombra cada filtro que deja compras del período fuera del archivo', () => {
    const filters = filtros({
      receptorId: RECEPTOR_ID,
      month: '2026-11',
      emisorId: EMISOR_ID,
      accountId: ACCOUNT_ID,
      classification: 'classified',
      activityId: ACTIVITY_ID,
    });

    expect(anexoNarrowingFilters(filters, 'ferreteria')).toEqual([
      'Proveedor (emisor)',
      'Cuenta de correo',
      'Clasificación',
      'Actividad',
      'Buscar',
    ]);
  });

  it('una búsqueda de puros espacios no cuenta', () => {
    expect(anexoNarrowingFilters(filtros({ receptorId: RECEPTOR_ID }), '   ')).toEqual([]);
  });
});

describe('withoutNarrowingFilters', () => {
  it('conserva receptor y período, y suelta todo lo que recorta el anexo', () => {
    const filters = filtros({
      receptorId: RECEPTOR_ID,
      month: '2026-11',
      emisorId: EMISOR_ID,
      accountId: ACCOUNT_ID,
      classification: 'unclassified',
      activityId: 'none',
    });

    expect(withoutNarrowingFilters(filters)).toEqual(
      filtros({ receptorId: RECEPTOR_ID, month: '2026-11' }),
    );
  });

  it('conserva un rango de fechas escrito a mano', () => {
    const filters = filtros({ receptorId: RECEPTOR_ID, from: '2026-11-01', to: '2026-11-15' });
    expect(withoutNarrowingFilters(filters)).toEqual(filters);
  });
});

describe('parseFiltersQuery', () => {
  it('sin query devuelve los filtros por defecto', () => {
    expect(parseFiltersQuery('')).toEqual({ filters: DEFAULT_FILTERS, search: '' });
  });

  it('es la inversa de buildFiltersQuery', () => {
    const filters = filtros({
      receptorId: RECEPTOR_ID,
      emisorId: EMISOR_ID,
      accountId: ACCOUNT_ID,
      month: '2026-11',
      classification: 'unclassified',
      activityId: ACTIVITY_ID,
    });
    const query = buildFiltersQuery(filters, 'ferreteria');

    expect(parseFiltersQuery(query)).toEqual({ filters, search: 'ferreteria' });
    expect(parseFiltersQuery(new URLSearchParams(query))).toEqual({
      filters,
      search: 'ferreteria',
    });
  });

  it('recupera un rango de fechas cuando no hay mes', () => {
    const { filters } = parseFiltersQuery('from=2026-11-01&to=2026-11-15');
    expect(filters).toEqual(filtros({ from: '2026-11-01', to: '2026-11-15' }));
  });

  it('el mes gana sobre el rango, igual que en la API', () => {
    const { filters } = parseFiltersQuery('month=2026-11&from=2026-10-01&to=2026-10-31');
    expect(filters).toEqual(filtros({ month: '2026-11' }));
  });

  it('descarta valores mal formados en vez de mandarlos a la API', () => {
    const { filters, search } = parseFiltersQuery(
      'receptorId=no-es-un-uuid&month=2026-13&from=ayer&classification=todas&q=%20%20',
    );
    expect(filters).toEqual(DEFAULT_FILTERS);
    expect(search).toBe('');
  });

  it('sin receptor descarta la actividad: el catálogo es de cada contribuyente', () => {
    const { filters } = parseFiltersQuery(`activityId=${ACTIVITY_ID}`);
    expect(filters.activityId).toBe('all');
  });

  it('acepta el literal none de la actividad', () => {
    const { filters } = parseFiltersQuery(`receptorId=${RECEPTOR_ID}&activityId=none`);
    expect(filters.activityId).toBe('none');
  });
});

describe('readLibroReturnTo', () => {
  it('devuelve la ruta del libro con sus filtros', () => {
    const returnTo = `${LIBRO_COMPRAS_PATH}?receptorId=${RECEPTOR_ID}&month=2026-11`;
    expect(readLibroReturnTo({ returnTo })).toBe(returnTo);
  });

  it('sin estado de navegación vuelve al libro limpio', () => {
    expect(readLibroReturnTo(null)).toBe(LIBRO_COMPRAS_PATH);
    expect(readLibroReturnTo({ returnTo: 42 })).toBe(LIBRO_COMPRAS_PATH);
  });

  it('no sigue un destino fuera del libro de compras', () => {
    expect(readLibroReturnTo({ returnTo: 'https://example.com' })).toBe(LIBRO_COMPRAS_PATH);
    expect(readLibroReturnTo({ returnTo: '/libro-compras/receptores' })).toBe(LIBRO_COMPRAS_PATH);
  });
});
