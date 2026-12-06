import { describe, expect, it } from 'vitest';

import {
  obtenerRutaPrivada,
  esRutaPrivada,
  esRutaConocida,
  obtenerTipoAcceso,
  obtenerRutaLogin
} from './rutas';

describe('obtenerRutaPrivada', () => {
  it('devuelve la ruta del estudiante', () => {
    expect(obtenerRutaPrivada('estudiante'))
      .toBe('/estudiante');
  });

  it('devuelve la ruta del docente', () => {
    expect(obtenerRutaPrivada('docente'))
      .toBe('/docente');
  });

  it('devuelve la ruta del administrador', () => {
    expect(obtenerRutaPrivada('administrador'))
      .toBe('/admin');
  });
});

describe('esRutaPrivada', () => {
  it.each([
    '/estudiante',
    '/docente',
    '/admin'
  ])('reconoce %s como privada', (ruta) => {
    expect(esRutaPrivada(ruta)).toBe(true);
  });

  it.each([
    '/',
    '/login',
    '/demo',
    '/desconocida'
  ])('no considera %s como privada', (ruta) => {
    expect(esRutaPrivada(ruta)).toBe(false);
  });
});

describe('esRutaConocida', () => {
  it.each([
    '/',
    '/login',
    '/demo',
    '/estudiante',
    '/docente',
    '/admin'
  ])('reconoce la ruta %s', (ruta) => {
    expect(esRutaConocida(ruta)).toBe(true);
  });

  it.each([
    '/desconocida',
    '/configuracion',
    '/admin/falso'
  ])('rechaza la ruta %s', (ruta) => {
    expect(esRutaConocida(ruta)).toBe(false);
  });
});

describe('obtenerTipoAcceso', () => {
  it('reconoce el acceso estudiantil', () => {
    expect(obtenerTipoAcceso('?rol=estudiante'))
      .toBe('estudiante');
  });

  it('utiliza acceso docente por defecto', () => {
    expect(obtenerTipoAcceso(''))
      .toBe('docente');
  });

  it('reconoce el acceso docente', () => {
    expect(obtenerTipoAcceso('?rol=docente'))
      .toBe('docente');
  });

  it('maneja roles desconocidos', () => {
    expect(obtenerTipoAcceso('?rol=invalido'))
      .toBe('docente');
  });

  it('no permite seleccionar privilegios administrativos', () => {
    expect(obtenerTipoAcceso('?rol=administrador'))
      .toBe('docente');
  });
});

describe('obtenerRutaLogin', () => {
  it('genera la ruta de acceso estudiantil', () => {
    expect(obtenerRutaLogin('estudiante'))
      .toBe('/login?rol=estudiante');
  });

  it('genera la ruta de acceso docente', () => {
    expect(obtenerRutaLogin('docente'))
      .toBe('/login');
  });
});