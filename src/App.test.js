import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

test('renders the regenerate data button', () => {
  render(<App />);
  const buttonElement = screen.getByRole('button', { name: 'Regenerar datos' });
  expect(buttonElement).toBeInTheDocument();
});

test('validates, copies the corrected RUT in each format and clears the field', async () => {
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

  try {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: 'Validador de RUT' }));
    const input = screen.getByRole('textbox', { name: 'RUT completo' });
    fireEvent.change(input, { target: { value: '12.345.678-k' } });
    expect(screen.getByText(/dígito verificador incorrecto/)).toBeInTheDocument();
    expect(screen.getByText('RUT corregido')).toHaveTextContent('12.345.678-5');

    for (const [label, value] of [
      ['con puntos y guion', '12.345.678-5'],
      ['sin puntos, con guion', '12345678-5'],
      ['sin puntos ni guion', '123456785'],
    ]) {
      const button = screen.getByRole('button', { name: `Copiar RUT ${value} (${label})` });
      expect(button).toHaveTextContent(value);
      fireEvent.click(button);
      expect(await screen.findByText(`Copiado: ${value}`)).toBeInTheDocument();
      expect(writeText).toHaveBeenLastCalledWith(value);
    }

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(screen.queryByText(/dígito verificador incorrecto/)).not.toBeInTheDocument();
  } finally {
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
    else delete navigator.clipboard;
  }
});

test('calculates the verifier automatically using the same input', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Validador de RUT' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Operación' }), {
    target: { value: 'calculate' },
  });
  const input = screen.getByRole('textbox', { name: 'Número de RUT sin dígito verificador' });
  expect(input).toHaveAttribute('placeholder', 'Ej. 12345678');
  fireEvent.change(input, { target: { value: '12345675' } });
  expect(screen.getByText('Dígito verificador calculado')).toBeInTheDocument();
  const panel = screen.getByRole('tabpanel', { name: 'Validador de RUT' });
  expect(within(panel).getByText('RUT completo')).toHaveTextContent('12.345.675-0');
});

test('shows age estimates and handles invalid or unsupported RUTs and ages', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Estimador de edad' }));
  const input = screen.getByRole('textbox', { name: 'RUT completo' });
  fireEvent.change(input, { target: { value: '27.000.000-5' } });
  expect(screen.getByText(/dígito verificador válido/)).toBeInTheDocument();
  fireEvent.change(input, { target: { value: '12.345.678-5' } });
  expect(screen.getByText('Estimación con la fórmula genérica')).toBeInTheDocument();
  expect(screen.getByText('1973')).toBeInTheDocument();
  expect(input).toHaveAttribute('aria-invalid', 'false');
  expect(screen.queryByText('Rango aproximado de edades')).not.toBeInTheDocument();
  fireEvent.change(input, { target: { value: '27.000.000-2' } });
  expect(screen.getByText('Rango aproximado de edades')).toBeInTheDocument();
  expect(screen.queryByText('Estimación con la fórmula genérica')).not.toBeInTheDocument();

  fireEvent.change(screen.getByRole('combobox', { name: 'Operación' }), { target: { value: 'age' } });
  const age = screen.getByRole('spinbutton');
  const slider = screen.getByRole('slider');
  fireEvent.change(age, { target: { value: '999' } });
  expect(screen.getByText(/Ingresa una edad entera/)).toBeInTheDocument();
  fireEvent.change(slider, { target: { value: slider.min } });
  expect(age).toHaveValue(Number(slider.min));
  expect(screen.getByText('Rango aproximado de RUT sin dígito verificador')).toBeInTheDocument();
});

test('shows 1 año in the age result and range chart', () => {
  jest.useFakeTimers();
  try {
    jest.setSystemTime(new Date(2026, 10, 28, 12));
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: 'Estimador de edad' }));
    const panel = screen.getByRole('tabpanel', { name: 'Estimador de edad' });
    const input = within(panel).getByRole('textbox', { name: 'RUT completo' });
    fireEvent.change(input, { target: { value: '28.400.000-5' } });

    const result = within(panel).getByText('Edad estimada en 2026').parentElement;
    expect(within(result).getByText('1 año', { exact: true })).toBeInTheDocument();
    const chart = within(panel).getByRole('figure');
    expect(within(chart).getAllByText('1 año', { exact: true }).length).toBeGreaterThan(0);
    expect(within(panel).queryByText('1 años', { exact: true })).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});
