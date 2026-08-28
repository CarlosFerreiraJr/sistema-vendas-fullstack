INSERT INTO clientes (nome, email, telefone, cidade, uf)
VALUES ('Empresa Alpha Ltda', 'compras@alpha.com.br', '(21) 99999-1001', 'Rio de Janeiro', 'RJ');

INSERT INTO clientes (nome, email, telefone, cidade, uf)
VALUES ('Comercial Beta S.A.', 'contato@beta.com.br', '(11) 99999-2002', 'São Paulo', 'SP');

INSERT INTO clientes (nome, email, telefone, cidade, uf)
VALUES ('Gamma Tecnologia', 'financeiro@gamma.com.br', '(31) 99999-3003', 'Belo Horizonte', 'MG');

INSERT INTO produtos (nome, descricao, preco, estoque)
VALUES ('Notebook Corporativo', 'Notebook para uso empresarial', 4599.90, 20);

INSERT INTO produtos (nome, descricao, preco, estoque)
VALUES ('Monitor 27 polegadas', 'Monitor QHD para estação de trabalho', 1699.90, 35);

INSERT INTO produtos (nome, descricao, preco, estoque)
VALUES ('Teclado Mecânico', 'Teclado mecânico ABNT2', 399.90, 50);

INSERT INTO produtos (nome, descricao, preco, estoque)
VALUES ('Mouse Sem Fio', 'Mouse ergonômico sem fio', 189.90, 80);

COMMIT;

-- O usuário admin é criado pelo script:
-- cd backend
-- npm run seed:admin
