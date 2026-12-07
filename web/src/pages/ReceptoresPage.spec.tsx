import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';

import { useAuthStore } from '@/stores/auth-store';
import { useDtePartiesStore } from '@/stores/dte-parties-store';
import { usePurchaseBookCatalogsStore } from '@/stores/purchase-book-catalogs-store';
import { ReceptoresPage } from './ReceptoresPage';

const WENDY_ID = '22222222-2222-2222-2222-222222222222';
const OTRO_ID = '66666666-6666-6666-6666-666666666666';
const RETURN_TO = `/libro-compras?receptorId=${WENDY_ID}&month=2026-11`;

vi.mock('@/stores/auth-store', () => ({ useAuthStore: vi.fn() }));
vi.mock('@/stores/dte-parties-store', () => ({ useDtePartiesStore: vi.fn() }));
vi.mock('@/stores/purchase-book-catalogs-store', () => ({
  usePurchaseBookCatalogsStore: vi.fn(),
}));

function party(id: string, nombre: string) {
  return {
    id,
    nombre,
    nit: '0614',
    defaultTipoOperacion: null,
    defaultClasificacion: null,
    defaultSector: null,
    defaultTipoCostoGasto: null,
    _count: { receptorDocuments: 4 },
  };
}

function mockStores() {
  const apply = (state: unknown) =>
    ((selector: unknown) => (selector as (s: unknown) => unknown)(state)) as never;

  vi.mocked(useAuthStore).mockImplementation(apply({ user: { role: 'ADMIN' } }));
  vi.mocked(useDtePartiesStore).mockImplementation(
    apply({
      byRole: {
        RECEPTOR: {
          parties: [party(WENDY_ID, 'Wendy Cocar'), party(OTRO_ID, 'Otra Empresa')],
          loading: false,
          loaded: true,
        },
      },
      fetchParties: vi.fn(),
      updateDefaults: vi.fn(),
    }),
  );
  vi.mocked(usePurchaseBookCatalogsStore).mockImplementation(
    apply({ catalogs: null, fetchCatalogs: vi.fn() }),
  );
}

function renderAt(entry: string | { pathname: string; search?: string; state?: unknown }) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/libro-compras/receptores" element={<ReceptoresPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

/** Nombres de receptor visibles en la tabla de escritorio. */
function receptoresEnTabla(): string[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('td span')?.textContent ?? '');
}

describe('ReceptoresPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStores();
  });

  it('sin receptor en la URL lista todos', () => {
    renderAt('/libro-compras/receptores');
    expect(receptoresEnTabla()).toEqual(['Wendy Cocar', 'Otra Empresa']);
  });

  it('con receptorId en la URL muestra solo ese, con la opción de ver todos', async () => {
    const user = userEvent.setup();
    renderAt(`/libro-compras/receptores?receptorId=${WENDY_ID}`);

    expect(receptoresEnTabla()).toEqual(['Wendy Cocar']);

    await user.click(screen.getByRole('link', { name: 'Ver todos los receptores' }));
    expect(receptoresEnTabla()).toEqual(['Wendy Cocar', 'Otra Empresa']);
  });

  it('un receptorId que no existe no deja la tabla vacía', () => {
    renderAt('/libro-compras/receptores?receptorId=99999999-9999-9999-9999-999999999999');
    expect(receptoresEnTabla()).toEqual(['Wendy Cocar', 'Otra Empresa']);
  });

  it('vuelve al libro con los filtros con que se salió', () => {
    renderAt({ pathname: '/libro-compras/receptores', state: { returnTo: RETURN_TO } });
    expect(screen.getByRole('link', { name: /Volver al libro de compras/ })).toHaveAttribute(
      'href',
      RETURN_TO,
    );
  });

  it('sin estado de navegación vuelve al libro limpio', () => {
    renderAt('/libro-compras/receptores');
    expect(screen.getByRole('link', { name: /Volver al libro de compras/ })).toHaveAttribute(
      'href',
      '/libro-compras',
    );
  });
});
