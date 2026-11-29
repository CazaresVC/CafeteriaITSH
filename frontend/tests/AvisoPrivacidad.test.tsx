import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AvisoPrivacidad } from '../src/pages/AvisoPrivacidad';

describe('AvisoPrivacidad', () => {
  it('muestra la versión vigente y mantiene los datos legales pendientes', () => {
    render(
      <MemoryRouter>
        <AvisoPrivacidad />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'Aviso de Privacidad', level: 1 }),
    ).toBeTruthy();
    expect(screen.getByText(/Versión vigente v1\.0/)).toBeTruthy();
    expect(screen.getByText(/Responsable y contacto: PENDIENTE\./)).toBeTruthy();
    expect(screen.getByText(/revisión jurídica pendientes/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Volver al registro' })).toHaveAttribute(
      'href',
      '/registro',
    );
  });

  it('explica derechos, conservación y cambios sin inventar contacto', () => {
    render(
      <MemoryRouter>
        <AvisoPrivacidad />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Derechos del titular' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Seguridad y conservación' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cambios del Aviso' })).toBeTruthy();
    expect(screen.queryByText(/@/)).toBeNull();
  });
});
