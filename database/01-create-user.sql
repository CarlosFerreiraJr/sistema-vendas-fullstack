-- Execute conectado ao FREEPDB1 como SYSTEM ou outro usuário administrador.
-- Exemplo:
-- sql system/SUA_SENHA@localhost:1521/FREEPDB1

CREATE USER vendas_app IDENTIFIED BY "Vendas123"
    DEFAULT TABLESPACE users
    TEMPORARY TABLESPACE temp
    QUOTA UNLIMITED ON users;

GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE, CREATE VIEW,
      CREATE PROCEDURE, CREATE TRIGGER TO vendas_app;
      
select * from all_users where lower(username) = 'vendas_app'
