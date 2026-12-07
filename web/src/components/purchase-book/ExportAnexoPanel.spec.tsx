import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { apiDownload } from '@/lib/api-client';
import type { PurchaseBookSummary } from '@/types/domain';
import { ExportAnexoPanel } from './ExportAnexoPanel';

// Solo se sustituye la descarga: `ApiError` y el resto del cliente quedan
// reales, porque el componente hace `error instanceof ApiError`.
vi.mock('@/lib/api-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api-client')>();
  return { ...actual, apiDownload: vi.fn() };
});

const apiDownloadMock = vi.mocked(apiDownload);

const RECEPTOR_ID = '22222222-2222-2222-2222-222222222222';
const FILTERS_QUERY = `receptorId=${RECEPTOR_ID}&fecEmiFrom=2026-05-01&fecEmiTo=2026-05-31`;

const MSG_RECEPTOR = /El Anexo 3 se presenta por contribuyente/i;
const MSG_FILTRO_VACIO = /El filtro actual no incluye compras para exportar/i;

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

function renderPanel(
  options: {
    summary?: PurchaseBookSummary | null;
    receptorSelected?: boolean;
    filtersQuery?: string;
    narrowingFilters?: string[];
    onClearNarrowing?: () => void;
  } = {},
) {
  return render(<Panel {...options} />);
}

function Panel({
  summary = buildSummary(),
  receptorSelected = true,
  filtersQuery = FILTERS_QUERY,
  narrowingFilters = [],
  onClearNarrowing = () => undefined,
}: {
  summary?: PurchaseBookSummary | null;
  receptorSelected?: boolean;
  filtersQuery?: string;
  narrowingFilters?: string[];
  onClearNarrowing?: () => void;
}) {
  return (
    <ExportAnexoPanel
      filtersQuery={filtersQuery}
      summary={summary}
      receptorSelected={receptorSelected}
      narrowingFilters={narrowingFilters}
      onClearNarrowing={onClearNarrowing}
    />
  );
}

function csvButton(): HTMLElement {
  return screen.getByRole('button', { name: /CSV/i });
}

function xlsxButton(): HTMLElement {
  return screen.getByRole('button', { name: /Excel/i });
}

describe('ExportAnexoPanel', () => {
  beforeEach(() => {
    apiDownloadMock.mockReset();
    apiDownloadMock.mockResolvedValue({
      blob: new Blob(['contenido'], { type: 'text/csv' }),
      filename: 'anexo3.csv',
    });
  });

  it('bloquea el export cuando no hay un receptor seleccionado, aunque el filtro traiga compras', () => {
    renderPanel({ receptorSelected: false, summary: buildSummary({ documentCount: 12 }) });

    expect(csvButton()).toBeDisabled();
    expect(xlsxButton()).toBeDisabled();
    expect(screen.getByText(MSG_RECEPTOR)).toBeInTheDocument();
  });

  it('habilita ambos formatos y anuncia el conteo cuando hay receptor y compras', () => {
    renderPanel({ summary: buildSummary({ documentCount: 12 }) });

    expect(csvButton()).toBeEnabled();
    expect(xlsxButton()).toBeEnabled();
    expect(screen.getByText(/Se exportarán 12 compras del filtro activo/i)).toBeInTheDocument();
    expect(screen.queryByText(MSG_RECEPTOR)).not.toBeInTheDocument();
  });

  it('con receptor pero sin compras muestra el mensaje de filtro vacío, no el de receptor', () => {
    renderPanel({ summary: buildSummary({ documentCount: 0 }) });

    expect(csvButton()).toBeDisabled();
    expect(xlsxButton()).toBeDisabled();
    expect(screen.getByText(MSG_FILTRO_VACIO)).toBeInTheDocument();
    expect(screen.queryByText(MSG_RECEPTOR)).not.toBeInTheDocument();
  });

  it('ofrece el checkbox de compras sin clasificar solo cuando hay alguna', () => {
    const { unmount } = renderPanel({ summary: buildSummary({ unclassifiedCount: 0 }) });
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    unmount();

    renderPanel({ summary: buildSummary({ unclassifiedCount: 3 }) });
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('manda allowUnclassified en la query solo si el checkbox está marcado', async () => {
    const user = userEvent.setup();
    renderPanel({ summary: buildSummary({ documentCount: 12, unclassifiedCount: 3 }) });

    await user.click(csvButton());
    await waitFor(() => {
      expect(apiDownloadMock).toHaveBeenCalledTimes(1);
    });
    expect(apiDownloadMock).toHaveBeenLastCalledWith(
      `/purchase-book/export?${FILTERS_QUERY}&format=csv`,
    );

    await user.click(screen.getByRole('checkbox'));
    await user.click(xlsxButton());
    await waitFor(() => {
      expect(apiDownloadMock).toHaveBeenCalledTimes(2);
    });
    expect(apiDownloadMock).toHaveBeenLastCalledWith(
      `/purchase-book/export?${FILTERS_QUERY}&format=xlsx&allowUnclassified=true`,
    );
  });

  it('desmarca "exportar aunque haya sin clasificar" al cambiar el filtro', async () => {
    const user = userEvent.setup();
    const summary = buildSummary({ documentCount: 12, unclassifiedCount: 3 });
    const { rerender } = render(<Panel summary={summary} />);

    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toBeChecked();

    // Otro receptor: la decisión de exportar incompleto era para el anterior.
    const otherQuery = 'receptorId=66666666-6666-6666-6666-666666666666&month=2026-05';
    rerender(<Panel summary={summary} filtersQuery={otherQuery} />);
    expect(screen.getByRole('checkbox')).not.toBeChecked();

    await user.click(csvButton());
    await waitFor(() => {
      expect(apiDownloadMock).toHaveBeenCalledTimes(1);
    });
    expect(apiDownloadMock).toHaveBeenLastCalledWith(
      `/purchase-book/export?${otherQuery}&format=csv`,
    );
  });

  it('avisa qué filtros recortan el anexo y ofrece quitarlos', async () => {
    const user = userEvent.setup();
    const onClearNarrowing = vi.fn();
    renderPanel({ narrowingFilters: ['Proveedor (emisor)', 'Buscar'], onClearNarrowing });

    expect(screen.getByRole('status')).toHaveTextContent(
      'El archivo no incluirá todas las compras del receptor en el período: lo recortan Proveedor (emisor) y Buscar.',
    );
    // Avisar no bloquea: el archivo parcial sigue sirviendo para revisión interna.
    expect(csvButton()).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Quitar esos filtros' }));
    expect(onClearNarrowing).toHaveBeenCalledTimes(1);
  });

  it('sin filtros que recorten no muestra el aviso', () => {
    renderPanel({ narrowingFilters: [] });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quitar esos filtros' })).not.toBeInTheDocument();
  });

  it('sin receptor no avisa de filtros: el export ya está bloqueado por otra razón', () => {
    renderPanel({ receptorSelected: false, narrowingFilters: ['Buscar'] });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
