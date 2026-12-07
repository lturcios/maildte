import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

import type { PurchaseBookSummary } from '@/types/domain';
import { SummaryStrip } from './SummaryStrip';

const RECEPTOR_ID = '22222222-2222-2222-2222-222222222222';
const RETURN_TO = `/libro-compras?receptorId=${RECEPTOR_ID}&month=2026-11`;
const LINK_NAME = 'Configurar la clasificación por defecto de este receptor';

function buildSummary(overrides: Partial<PurchaseBookSummary> = {}): PurchaseBookSummary {
  return {
    documentCount: 12,
    totalExenta: '0.00',
    totalNoSuj: '0.00',
    totalGravada: '1728.00',
    ivaCreditoFiscal: '224.64',
    montoTotalOperacion: '1952.64',
    unclassifiedCount: 3,
    jsonAttachmentsWithoutParse: 0,
    ...overrides,
  };
}

/** Muestra a dónde llevó el enlace y qué estado de navegación cargó. */
function Destino() {
  const location = useLocation();
  const state = location.state as { returnTo?: string } | null;
  return (
    <p data-testid="destino">
      {location.pathname}
      {location.search} | {state?.returnTo}
    </p>
  );
}

function renderStrip(props: {
  summary?: PurchaseBookSummary;
  configureDefaults?: { receptorId: string; returnTo: string };
}) {
  const onShowUnclassified = vi.fn();
  render(
    <MemoryRouter initialEntries={['/libro-compras']}>
      <Routes>
        <Route
          path="/libro-compras"
          element={
            <SummaryStrip
              summary={props.summary ?? buildSummary()}
              loading={false}
              onShowUnclassified={onShowUnclassified}
              configureDefaults={props.configureDefaults}
            />
          }
        />
        <Route path="/libro-compras/receptores" element={<Destino />} />
      </Routes>
    </MemoryRouter>,
  );
  return { onShowUnclassified };
}

describe('SummaryStrip — compras sin clasificar', () => {
  it('el aviso sigue filtrando las compras sin clasificar', async () => {
    const user = userEvent.setup();
    const { onShowUnclassified } = renderStrip({});

    await user.click(screen.getByRole('button', { name: /3 compras sin clasificar/ }));
    expect(onShowUnclassified).toHaveBeenCalledTimes(1);
  });

  it('lleva a la clasificación por defecto del receptor elegido, con la vuelta al libro', async () => {
    const user = userEvent.setup();
    renderStrip({ configureDefaults: { receptorId: RECEPTOR_ID, returnTo: RETURN_TO } });

    await user.click(screen.getByRole('link', { name: LINK_NAME }));

    expect(screen.getByTestId('destino')).toHaveTextContent(
      `/libro-compras/receptores?receptorId=${RECEPTOR_ID} | ${RETURN_TO}`,
    );
  });

  it('sin receptor elegido (o sin permiso) no ofrece el enlace', () => {
    renderStrip({});
    expect(screen.queryByRole('link', { name: LINK_NAME })).not.toBeInTheDocument();
  });

  it('sin compras sin clasificar no ofrece el enlace', () => {
    renderStrip({
      summary: buildSummary({ unclassifiedCount: 0 }),
      configureDefaults: { receptorId: RECEPTOR_ID, returnTo: RETURN_TO },
    });
    expect(screen.queryByRole('link', { name: LINK_NAME })).not.toBeInTheDocument();
  });
});
