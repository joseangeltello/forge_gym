-- El registro inicial solo trae nombre, correo, celular y contraseña.
-- Identificación, género y el resto del perfil se completan después.
ALTER TABLE usuarios
  MODIFY id_tipo_identificacion INT NULL,
  MODIFY numero_identificacion VARCHAR(15) NULL,
  MODIFY id_genero INT NULL;
