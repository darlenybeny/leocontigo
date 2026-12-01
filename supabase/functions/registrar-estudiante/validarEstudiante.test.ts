import { validarEstudiante } from "./validarEstudiante.ts";

const estudianteValido = {
  nombres: "Lucas Daniel",
  apellidos: "Perez Lopez",
  usuario: "lucas2026",
  contrasena: "Lucas2026!",
  seccionId: 4,
};

Deno.test("Acepta los datos de un estudiante valido", () => {
  const resultado = validarEstudiante(estudianteValido);

  if (!resultado.valido) {
    throw new Error("El estudiante deberia ser valido");
  }
});

const casosInvalidos = [
  {
    descripcion: "Rechaza nombres vacios",
    datos: { nombres: "" },
  },
  {
    descripcion: "Rechaza nombres con solo espacios",
    datos: { nombres: "   " },
  },
  {
    descripcion: "Rechaza nombres demasiado largos",
    datos: { nombres: "a".repeat(101) },
  },
  {
    descripcion: "Rechaza apellidos vacios",
    datos: { apellidos: "" },
  },
  {
    descripcion: "Rechaza apellidos demasiado largos",
    datos: { apellidos: "a".repeat(101) },
  },
  {
    descripcion: "Rechaza usuarios demasiado cortos",
    datos: { usuario: "abc" },
  },
  {
    descripcion: "Rechaza usuarios demasiado largos",
    datos: { usuario: "a".repeat(21) },
  },
  {
    descripcion: "Rechaza usuarios con caracteres especiales",
    datos: { usuario: "lucas@2026" },
  },
  {
    descripcion: "Rechaza contrasenas demasiado cortas",
    datos: { contrasena: "1234567" },
  },
  {
    descripcion: "Rechaza secciones con identificador cero",
    datos: { seccionId: 0 },
  },
  {
    descripcion: "Rechaza secciones con identificador negativo",
    datos: { seccionId: -1 },
  },
  {
    descripcion: "Rechaza identificadores de seccion decimales",
    datos: { seccionId: 1.5 },
  },
  {
    descripcion: "Rechaza datos nulos",
    datos: null,
  },
];

for (const caso of casosInvalidos) {
  Deno.test(caso.descripcion, () => {
    const datos = caso.datos === null
      ? null
      : { ...estudianteValido, ...caso.datos };

    const resultado = validarEstudiante(datos);

    if (resultado.valido) {
      throw new Error(caso.descripcion);
    }
  });
}