import { assertEquals } from "@std/assert";

import {
  validarDocente
} from "./validarDocente.ts";

const docenteValido = {
  nombres: "Maria",
  apellidos: "Prueba",
  correo: "docente@example.com",
  contrasena: "Docente123!"
};

Deno.test("Acepta un docente con datos validos", () => {
  assertEquals(validarDocente(docenteValido), true);
});

Deno.test("Acepta nombres con espacios exteriores", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      nombres: " Maria ",
      apellidos: " Prueba "
    }),
    true
  );
});

Deno.test("Rechaza datos nulos", () => {
  assertEquals(validarDocente(null), false);
});

Deno.test("Rechaza arreglos", () => {
  assertEquals(validarDocente([]), false);
});

Deno.test("Rechaza datos que no son objetos", () => {
  assertEquals(validarDocente("docente"), false);
});

Deno.test("Rechaza nombres vacios", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      nombres: ""
    }),
    false
  );
});

Deno.test("Rechaza nombres compuestos solo por espacios", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      nombres: "   "
    }),
    false
  );
});

Deno.test("Rechaza nombres mayores a 100 caracteres", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      nombres: "A".repeat(101)
    }),
    false
  );
});

Deno.test("Rechaza apellidos vacios", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      apellidos: ""
    }),
    false
  );
});

Deno.test("Rechaza apellidos mayores a 100 caracteres", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      apellidos: "A".repeat(101)
    }),
    false
  );
});

Deno.test("Rechaza un correo sin formato valido", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      correo: "correo-invalido"
    }),
    false
  );
});

Deno.test("Rechaza correos vacios", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      correo: ""
    }),
    false
  );
});

Deno.test("Rechaza correos mayores a 254 caracteres", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      correo: `${"a".repeat(250)}@example.com`
    }),
    false
  );
});

Deno.test("Rechaza el dominio reservado para estudiantes", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      correo: "usuario@estudiantes.leocontigo.invalid"
    }),
    false
  );
});

Deno.test("Acepta correos con mayusculas y espacios exteriores", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      correo: " DOCENTE@EXAMPLE.COM "
    }),
    true
  );
});

Deno.test("Rechaza contrasenas menores a 8 caracteres", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      contrasena: "1234567"
    }),
    false
  );
});

Deno.test("Rechaza contrasenas compuestas por espacios", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      contrasena: "        "
    }),
    false
  );
});

Deno.test("Acepta contrasenas de exactamente 72 bytes", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      contrasena: "A".repeat(72)
    }),
    true
  );
});

Deno.test("Rechaza contrasenas mayores a 72 bytes", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      contrasena: "A".repeat(73)
    }),
    false
  );
});

Deno.test("Valida bytes y no solamente caracteres Unicode", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      contrasena: "á".repeat(37)
    }),
    false
  );
});

Deno.test("Rechaza campos obligatorios ausentes", () => {
  assertEquals(
    validarDocente({
      nombres: "Maria"
    }),
    false
  );
});

Deno.test("Rechaza campos con tipos incorrectos", () => {
  assertEquals(
    validarDocente({
      ...docenteValido,
      nombres: 123
    }),
    false
  );
});