import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

import { apiGet, apiPost } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { useDtePartiesStore } from '@/stores/dte-parties-store';
import type { PurchaseBookSummary } from '@/types/domain';
import { LibroComprasPage } from './LibroComprasPage';

const RECEPTOR_ID = '22222222-2222-2222-2222-222222222222';
const EMISOR_ID = '33333333-3333-3333-3333-333333333333';
const ACCOUNT_ID = '55555555-5555-5555-5555-555555555555';

// Solo se sustituyen las llamadas de red: `ApiError` queda real.
vi.mock('@/lib/api-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api-client')>();
  return { ...actual, apiGet: vi.fn(), apiPost: vi.fn() };
});
vi.mock('@/stores/auth-store', () => ({ useAuthStore: vi.fn() }));
vi.mock('@/stores/dte-parties-store', () => ({ useDtePartiesStore: vi.fn() }));
vi.mock('@/hooks/useAccounts', () => ({
  useAccounts: () => ({ accounts: [], accountsById: new Map(), getAlias: (id: string) => id }),
}));
// El detalle pide su documento al abrirse; acá no se abre ninguno.
vi.mock('@/components/purchase-book/PurchaseDocumentSheet', () => ({
  PurchaseDocumentSheet: () => null,
}));

const apiGetMock = vi.mocked(apiGet);
const apiPostMock = vi.mocked(apiPost);

function buildSummary(overrides: Partial<PurchaseBookSummary> = {}): PurchaseBookSummary {
  return {
    documentCount: 12,
    totalExenta: '0.00',
    totalNoSuj: '0.00',
    totalGravada: '1728.00',
    ivaCreditoFiscal: '224.64',
    montoTotalOperacion: '1952.64',
    unclassifiedCount: 0,
    jsonAttachmentsWithoutParse: 0,
    ...overrides,
  };
}

function mockApi(summary: PurchaseBookSummary = buildSummary()) {
  apiGetMock.mockImplementation((async (url: string) => {
    if (url.startsWith('/purchase-book/documents/summary')) return { data: summary };
    if (url.startsWith('/purchase-book/documents?')) {
      return { data: [], meta: { page: 1, limit: 50, total: 0 } };
    }
    if (url.startsWith('/purchase-book/activities')) return { data: [] };
    throw new Error(`GET inesperado: ${url}`);
  }) as typeof apiGet);
  apiPostMock.mockResolvedValue({ data: { enqueued: 0, nextCursor: null } });
}

function mockStores(role: 'ADMIN' | 'MIEMBRO') {
  const apply = (state: unknown) =>
    ((selector: unknown) => (selector as (s: unknown) => unknown)(state)) as never;

  vi.mocked(useAuthStore).mockImplementation(apply({ user: { role } }));
  vi.mocked(useDtePartiesStore).mockImplementation(
    apply({
      byRole: {
        EMISOR: { parties: [{ id: EMISOR_ID, nombre: 'Ferretería' }] },
        RECEPTOR: { parties: [{ id: RECEPTOR_ID, nombre: 'Wendy Cocar' }] },
      },
      fetchParties: vi.fn(),
    }),
  );
}

/** La URL actual y el estado de navegación, para afirmar sobre ellos. */
function Ubicacion() {
  const location = useLocation();
  const state = location.state as { returnTo?: string } | null;
  return (
    <>
      <p data-testid="search">{location.search}</p>
      <p data-testid="destino">
        {location.pathname} | {state?.returnTo}
      </p>
    </>
  );
}

function renderAt(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/libro-compras"
          element={
            <>
              <LibroComprasPage />
              <Ubicacion />
            </>
          }
        />
        <Route path="/libro-compras/receptores" element={<Ubicacion />} />
        <Route path="/libro-compras/actividades" element={<Ubicacion />} />
      </Routes>
    </MemoryRouter>,
  );
}

function documentsQueries(): URLSearchParams[] {
  return apiGetMock.mock.calls
    .map(([url]) => url)
    .filter((url) => url.startsWith('/purchase-book/documents?'))
    .map((url) => new URLSearchParams(url.split('?')[1]));
}

/** Query del primer pedido del listado, esperando a que salga. */
async function firstDocumentsQuery(): Promise<URLSearchParams> {
  return waitFor(() => {
    const [first] = documentsQueries();
    if (!first) throw new Error('todavía no se pidió el listado');
    return first;
  });
}

describe('LibroComprasPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom no trae matchMedia. `false` = viewport móvil, donde el panel de
    // filtros muestra el botón "Limpiar".
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }) as unknown as typeof window.matchMedia;
    mockApi();
    mockStores('ADMIN');
  });

  describe('enlace a Actividades', () => {
    it('un administrador lo ve', () => {
      renderAt('/libro-compras');
      expect(screen.getByRole('link', { name: 'Actividades' })).toBeInTheDocument();
    });

    it('un miembro no lo ve: todo el módulo es solo para administradores', () => {
      mockStores('MIEMBRO');
      renderAt('/libro-compras');

      expect(screen.queryByRole('link', { name: 'Actividades' })).not.toBeInTheDocument();
      // Clasificación por receptor sigue abierta para leer.
      expect(screen.getByRole('link', { name: 'Clasificación por receptor' })).toBeInTheDocument();
    });
  });

  describe('filtros en la URL', () => {
    it('arranca con los filtros de la URL', async () => {
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      const query = await firstDocumentsQuery();
      expect(query.get('receptorId')).toBe(RECEPTOR_ID);
      expect(query.get('month')).toBe('2026-11');
    });

    it('sin filtros en la URL pide el libro completo, como antes', async () => {
      renderAt('/libro-compras');

      expect((await firstDocumentsQuery()).toString()).toBe('page=1&limit=50');
      expect(screen.getByTestId('search')).toHaveTextContent(/^$/);
    });

    it('limpiar los filtros también limpia la URL', async () => {
      const user = userEvent.setup();
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      await user.click(screen.getByRole('button', { name: 'Limpiar' }));

      await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent(/^$/));
    });

    it('ir a Clasificación por receptor guarda la vuelta con los filtros', async () => {
      const user = userEvent.setup();
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      await user.click(screen.getByRole('link', { name: 'Clasificación por receptor' }));

      expect(screen.getByTestId('destino')).toHaveTextContent(
        `/libro-compras/receptores | /libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`,
      );
    });

    it('ir a Actividades guarda la vuelta con los filtros', async () => {
      const user = userEvent.setup();
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      await user.click(screen.getByRole('link', { name: 'Actividades' }));

      expect(screen.getByTestId('destino')).toHaveTextContent(
        `/libro-compras/actividades | /libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`,
      );
    });
  });

  describe('aviso de filtros que recortan el anexo', () => {
    it('nombra el proveedor y lo quita conservando receptor y mes', async () => {
      const user = userEvent.setup();
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&emisorId=${EMISOR_ID}&month=2026-11`);

      expect(await screen.findByRole('status')).toHaveTextContent(
        'lo recortan Proveedor (emisor).',
      );

      await user.click(screen.getByRole('button', { name: 'Quitar esos filtros' }));

      await waitFor(() =>
        expect(screen.getByTestId('search')).toHaveTextContent(
          `?receptorId=${RECEPTOR_ID}&month=2026-11`,
        ),
      );
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });

  describe('atajo a la clasificación por defecto', () => {
    it('un administrador con receptor elegido lo ve en el aviso de sin clasificar', async () => {
      mockApi(buildSummary({ unclassifiedCount: 3 }));
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      expect(
        await screen.findByRole('link', {
          name: 'Configurar la clasificación por defecto de este receptor',
        }),
      ).toHaveAttribute('href', `/libro-compras/receptores?receptorId=${RECEPTOR_ID}`);
    });

    it('un miembro no lo ve: no puede cambiar los defaults', async () => {
      mockStores('MIEMBRO');
      mockApi(buildSummary({ unclassifiedCount: 3 }));
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      await screen.findByRole('button', { name: /3 compras sin clasificar/ });
      expect(
        screen.queryByRole('link', {
          name: 'Configurar la clasificación por defecto de este receptor',
        }),
      ).not.toBeInTheDocument();
    });
  });

  describe('Reprocesar', () => {
    async function confirmarReprocesar(user: ReturnType<typeof userEvent.setup>) {
      await user.click(screen.getByRole('button', { name: 'Reprocesar' }));
      const dialog = await screen.findByRole('alertdialog');
      await user.click(within(dialog).getByRole('button', { name: 'Reprocesar' }));
      await waitFor(() => expect(apiPostMock).toHaveBeenCalledTimes(1));
    }

    it('no manda el mes del libro: el libro filtra por emisión y Reprocesar por recepción', async () => {
      const user = userEvent.setup();
      renderAt(`/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`);

      await confirmarReprocesar(user);

      expect(apiPostMock).toHaveBeenCalledWith('/purchase-book/reprocess', { mode: 'missing' });
    });

    it('sigue acotando a la cuenta filtrada', async () => {
      const user = userEvent.setup();
      renderAt(`/libro-compras?accountId=${ACCOUNT_ID}&month=2026-11`);

      await confirmarReprocesar(user);

      expect(apiPostMock).toHaveBeenCalledWith('/purchase-book/reprocess', {
        mode: 'missing',
        accountId: ACCOUNT_ID,
      });
    });
  });
});
