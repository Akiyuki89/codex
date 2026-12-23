## tabelas-e-restricoes
- A tabela define colunas e tipos. As restrições barram dados inválidos em toda gravação.
- Use `NOT NULL`, `UNIQUE`, `CHECK` e chaves estrangeiras para as regras que nunca podem falhar.
- Dinheiro vai em `numeric`, nunca em ponto flutuante.

## transacoes
- Tudo acontece ou nada acontece. ACID resume: atomicidade, consistência, isolamento e durabilidade.
- Mantenha a transação curta: ela segura bloqueios e conexão.
- Não chame um serviço externo lá dentro. O `ROLLBACK` não desfaz um e-mail.

## jsonb
- Guarda JSON em formato binário, que dá para consultar e indexar.
- Bom para campos que variam. Colocar tudo nele tira do banco as regras e as estatísticas.
- Alterar um campo regrava o documento inteiro.

## plano-de-execucao
- `EXPLAIN` mostra o que o banco pretende fazer. `EXPLAIN ANALYZE` executa e mostra o tempo real.
- Olhe o plano antes de criar índices, com volume parecido com o de produção.
- Em `UPDATE` ou `DELETE`, use `ANALYZE` dentro de uma transação com `ROLLBACK`.
