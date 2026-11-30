import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AvisoPrivacidad } from '../src/pages/AvisoPrivacidad';

describe('AvisoPrivacidad', () => {
  it('muestra la versión vigente y publica el responsable y contacto', () => {
    render(
      <MemoryRouter>
        <AvisoPrivacidad />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'Aviso de Privacidad', level: 1 }),
    ).toBeTruthy();
    expect(screen.getByText(/Versión vigente v1\.0/)).toBeTruthy();
    expect(screen.getByText(/Vianey Cázares/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'vianey.pruebas@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:vianey.pruebas@gmail.com',
    );
    expect(
      screen.getByText(/Calle Melchor Ocampo N\.° 26, Cerrada del Barrio de San Juan, Puebla\./),
    ).toBeTruthy();
    expect(screen.getByText(/Revisión jurídica pendiente/)).toBeTruthy();
    expect(screen.queryByText(/Responsable y contacto: PENDIENTE/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Volver al registro' })).toHaveAttribute(
      'href',
      '/registro',
    );
  });

  it('explica derechos, conservación y cambios del aviso', () => {
    render(
      <MemoryRouter>
        <AvisoPrivacidad />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Derechos del titular' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Seguridad y conservación' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cambios del Aviso' })).toBeTruthy();

    const enlacesCorreo = Array.from(document.querySelectorAll('a[href^="mailto:"]'));
    expect(enlacesCorreo.map((enlace) => enlace.getAttribute('href'))).toEqual([
      'mailto:vianey.pruebas@gmail.com',
    ]);
    expect((document.body.textContent ?? '').match(/@/g)).toHaveLength(1);
  });
});
