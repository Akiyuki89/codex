> [!definicao]
>
> Uma **migração sem parada** muda tabelas **enquanto** o sistema funciona. O segredo é dividir em passos pequenos, em que o código **velho** e o **novo** funcionam ao mesmo tempo.

> [!analogia] Trocar a ponte com trânsito
>
> Ninguém derruba a ponte para construir outra no lugar. Constrói-se a **nova ao lado**, desvia-se o trânsito aos poucos e, quando não passa mais ninguém na velha, ela é **desmontada**. São três obras, e nenhum dia sem ponte.

```animacao
ponte-ao-lado
```

## Expandir, migrar, contrair

Renomear `clientes.telefone` para `celular`. O `RENAME` é instantâneo, e o código que está no ar **quebra** no mesmo instante. Em passos:

**Cinco passos, cinco deploys**

```fluxo
Criar a coluna celular
O código grava nas duas e lê da velha
Copiar os dados antigos, em lotes
O código passa a ler da nova
Apagar a velha, dias depois
```

Em qualquer ponto antes do último, dá para voltar.

## O que é seguro

| Mudança | Na tabela grande |
| --- | --- |
| Criar tabela | Seguro |
| Coluna nova, com ou sem `DEFAULT` fixo | Instantâneo |
| Coluna com `DEFAULT gen_random_uuid()` | **Reescreve** tudo |
| `CREATE INDEX` | Impede gravar: use [CONCURRENTLY](/conceitos/criar-indice-em-producao) |
| Aumentar `VARCHAR(50)` para `VARCHAR(100)` | Instantâneo |
| Trocar `INTEGER` por `BIGINT` | **Reescreve** tudo |
| `SET NOT NULL` direto | Lê tudo com a tabela travada |
| Apagar coluna | Instantâneo, e sem volta |

## Obrigatória, sem travar

```sql
SET lock_timeout = '2s';
ALTER TABLE clientes ADD CONSTRAINT clientes_cidade_nn NOT NULL cidade NOT VALID;
```

Vale já para as linhas **novas**. Agora preencha as antigas e confirme:

```sql
UPDATE clientes SET cidade = 'Não informada' WHERE cidade IS NULL;
ALTER TABLE clientes VALIDATE CONSTRAINT clientes_cidade_nn;

SELECT attname AS coluna, attnotnull AS obrigatoria FROM pg_attribute
WHERE attrelid = 'clientes'::regclass AND attname = 'cidade';
```

| coluna | obrigatoria |
| --- | --- |
| cidade | true |

O `NOT NULL ... NOT VALID` existe desde o PostgreSQL 18. Antes, faz-se com `CHECK (cidade IS NOT NULL) NOT VALID`. A mesma ideia serve para **chave estrangeira**.

## Preencher em lotes

Um `UPDATE` em 50 milhões de linhas segura travas por muito tempo e [incha](/conceitos/bloat-e-repack) a tabela. Em pedaços:

```ts preencher.ts
let ultimo = 0;
for (;;) {
  const { rows } = await pool.query(
    `UPDATE clientes SET celular = telefone
     WHERE id IN (SELECT id FROM clientes WHERE id > $1 ORDER BY id LIMIT 1000)
     RETURNING id`,
    [ultimo],
  );
  if (rows.length === 0) break;
  ultimo = Math.max(...rows.map((r) => r.id));
  await new Promise((r) => setTimeout(r, 100)); // deixa o banco respirar
}
```

## Antes de rodar

- [ ] `lock_timeout` curto, com nova tentativa
- [ ] O código **atual** funciona depois desta migração
- [ ] Testei numa cópia com volume real
- [ ] Sei como desfazer, ou por que não preciso
- [ ] Está fora do horário de pico

> [!atencao] Uma mudança por transação
>
> Três `ALTER TABLE` numa transação seguram três travas até o fim da última. Separadas, cada uma dura um piscar.
