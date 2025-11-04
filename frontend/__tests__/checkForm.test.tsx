import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import CheckPage from '../app/check/page';
import { LocaleProvider } from '../app/lib/i18n/LocaleProvider';

const mockFetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        safety: 'caution',
        effectiveness: 'supported',
        reasons: ['demo'],
        badges: [],
        references: []
      })
  })
) as unknown as typeof fetch;

global.fetch = mockFetch;

describe('CheckPage', () => {
  it('submits and renders result', async () => {
    render(
      <LocaleProvider initialLocale="en">
        <CheckPage />
      </LocaleProvider>
    );
    fireEvent.change(screen.getByLabelText(/Ingredients/i), {
      target: { value: 'paracetamol' }
    });
    fireEvent.change(screen.getByLabelText(/Symptom/i), {
      target: { value: 'headache' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Run rules/i }));

    await waitFor(() => expect(screen.getByText(/demo/)).toBeInTheDocument());
    expect(mockFetch).toHaveBeenCalled();
  });
});
