import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Registro } from '../src/pages/Registro';

describe('Registro', () => {
  it('enlaza el Aviso de Privacidad desde el consentimiento', () => {
    render(
      <MemoryRouter>
        <Registro />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Aviso de Privacidad' })).toHaveAttribute(
      'href',
      '/aviso-de-privacidad',
    );
  });
});
