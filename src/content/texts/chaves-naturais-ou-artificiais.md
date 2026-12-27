> [!definicao]
>
> A **chave natural** é um dado que a coisa **já tem** e não se repete: CPF, placa, código de barras. A **artificial** (*surrogate*) é um número que o banco **inventa** só para identificar.

> [!analogia] Nome ou número da mesa
>
> O garçom pode anotar “a moça de blusa vermelha” ou “mesa 7”. A blusa parece única até alguém chegar com outra igual, ou a moça vestir o casaco. O **número da mesa** não significa nada, e por isso nunca muda.

```animacao
numero-da-mesa
```

## Por que o natural decepciona

- **Muda.** A pessoa troca de e-mail. O CPF foi digitado errado e precisa de correção. A chave está copiada em cinco tabelas.
- **Falta.** O cliente estrangeiro não tem CPF.
- **Repete.** O “código único” do fornecedor não é tão único.
- **Vaza.** CPF na URL e no log é dado pessoal exposto.

## O melhor dos dois

```sql
CREATE TABLE motoristas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- artificial, para as ligações
  cnh TEXT NOT NULL UNIQUE,                            -- natural, protegida
  nome TEXT NOT NULL
);
```

As outras tabelas apontam para `id`. A CNH continua sem repetir, e pode ser corrigida num lugar só.

> [!nao] Só o id, sem o UNIQUE
>
> O mesmo motorista entra três vezes, com ids 10, 58 e 91. O `id` é único, mas a **pessoa** está repetida. O `UNIQUE` na natural é obrigatório.

## Quando a natural serve

| Caso | Por quê |
| --- | --- |
| Siglas de um padrão: `BR`, `BRL`, `pt-BR` | Curtas e estáveis. E `BR` na tabela já se lê, sem `JOIN` |
| Tabela do meio: `(pedido_id, produto_id)` | O par **é** a identidade |

> [!atencao] Id que as pessoas veem
>
> O número do pedido no e-mail pode ser outra coluna, com formato próprio: `2026-000123`. Assim, o `id` interno fica livre, e o financeiro ganha a numeração que quer.
