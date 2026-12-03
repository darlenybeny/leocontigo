
import { describe, it, expect } from 'vitest';
import { adaptarLecturaEstudiante } from './adaptarLecturaEstudiante';
import type { LecturaEstudiante } from './lecturaEstudiante';

const lectura: LecturaEstudiante = {
  id: 'lectura-1',
  titulo: 'El pequeño colibrí',
  descripcion: 'Una aventura de prueba',
  contenido: 'Primer párrafo.\nSegundo párrafo.',
  imagen_url: '/images/colibri.png',
  grado: 3,
  nivel: 1
};

describe('adaptarLecturaEstudiante', () => {
  it('conserva los datos principales de la lectura', () => {
    const resultado = adaptarLecturaEstudiante(lectura);

    expect(resultado.id).toBe(lectura.id);
    expect(resultado.titulo).toBe(lectura.titulo);
    expect(resultado.nivel).toBe(lectura.nivel);
  });

  it('divide el contenido en párrafos', () => {
    const resultado = adaptarLecturaEstudiante(lectura);

    expect(resultado.contenido).toEqual([
      'Primer párrafo.',
      'Segundo párrafo.'
    ]);
  });

  it('elimina espacios y párrafos vacíos', () => {
    const resultado = adaptarLecturaEstudiante({
      ...lectura,
      contenido: '  Primer párrafo. \n\n Segundo párrafo.  '
    });

    expect(resultado.contenido).toEqual([
      'Primer párrafo.',
      'Segundo párrafo.'
    ]);
  });

  it('admite saltos de línea de Windows', () => {
    const resultado = adaptarLecturaEstudiante({
      ...lectura,
      contenido: 'Primer párrafo.\r\nSegundo párrafo.'
    });

    expect(resultado.contenido).toEqual([
      'Primer párrafo.',
      'Segundo párrafo.'
    ]);
  });

  it('conserva la imagen original', () => {
    const resultado = adaptarLecturaEstudiante(lectura);

    expect(resultado.imagen).toBe('/images/colibri.png');
  });

  it('utiliza la imagen de Lumi cuando no existe una imagen', () => {
    const resultado = adaptarLecturaEstudiante({
      ...lectura,
      imagen_url: null
    });

    expect(resultado.imagen).toBe(
      '/images/mascota-lectora.png'
    );
  });
});
