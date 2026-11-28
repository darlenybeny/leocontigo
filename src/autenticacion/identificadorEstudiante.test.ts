import { describe, expect, it } from 'vitest';

import {
  convertirUsuarioACorreo
} from './identificadorEstudiante';

describe('convertirUsuarioACorreo', () => {
  it('convierte un usuario válido en un correo interno', () => {
    expect(convertirUsuarioACorreo('lumi0042'))
      .toBe('lumi0042@estudiantes.leocontigo.invalid');
  });

  it('normaliza las letras mayúsculas', () => {
    expect(convertirUsuarioACorreo('LUMI0042'))
      .toBe('lumi0042@estudiantes.leocontigo.invalid');
  });

  it('elimina los espacios exteriores', () => {
    expect(convertirUsuarioACorreo(' lumi0042 '))
      .toBe('lumi0042@estudiantes.leocontigo.invalid');
  });

  it('rechaza un usuario vacío', () => {
    expect(() => convertirUsuarioACorreo(''))
      .toThrow('El nombre de usuario no es válido.');
  });

  it('rechaza usuarios con espacios internos', () => {
    expect(() => convertirUsuarioACorreo('lumi 0042'))
      .toThrow('El nombre de usuario no es válido.');
  });

  it('rechaza usuarios con caracteres especiales', () => {
    expect(() => convertirUsuarioACorreo('lumi@42'))
      .toThrow('El nombre de usuario no es válido.');
  });

  it('rechaza usuarios con menos de cuatro caracteres', () => {
    expect(() => convertirUsuarioACorreo('abc'))
      .toThrow('El nombre de usuario no es válido.');
  });

  it('rechaza usuarios con más de veinte caracteres', () => {
    expect(() => convertirUsuarioACorreo('a'.repeat(21)))
      .toThrow('El nombre de usuario no es válido.');
  });

  it('acepta usuarios de cuatro caracteres', () => {
    expect(convertirUsuarioACorreo('abc1'))
      .toBe('abc1@estudiantes.leocontigo.invalid');
  });

  it('acepta usuarios de veinte caracteres', () => {
    const usuario = 'a'.repeat(20);

    expect(convertirUsuarioACorreo(usuario))
      .toBe(`${usuario}@estudiantes.leocontigo.invalid`);
  });
});