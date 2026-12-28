> [!definicao]
>
> O **isolamento** define o que uma transação **enxerga** das outras que estão rodando ao mesmo tempo. Mais isolamento dá menos surpresas e exige mais espera ou mais tentativas.

> [!analogia] Dois escrevendo no mesmo quadro
>
> Você copia a matéria do quadro. Outra pessoa apaga e escreve por cima. Você quer ver **cada mudança** na hora? Ou prefere tirar uma **foto** no começo e copiar dela até o fim? O nível de isolamento é essa escolha.

```animacao
foto-do-quadro
```

## As surpresas possíveis

### Leitura suja

Ler algo que **ainda não foi confirmado**. A outra transação desiste, e você leu um dado que nunca existiu.

### Leitura não repetível

Ler a **mesma linha** duas vezes e achar valores diferentes, porque alguém confirmou uma mudança no meio.

### Leitura fantasma

Repetir a mesma busca e aparecer uma **linha nova**.

### Atualização perdida

Dois leem estoque 1. Os dois calculam 0. Os dois gravam. Vendeu-se o mesmo item **duas vezes**.

## Os níveis

| Nível | Suja | Não repetível | Fantasma |
| --- | --- | --- | --- |
| `READ UNCOMMITTED` | Pode | Pode | Pode |
| `READ COMMITTED` | Não | Pode | Pode |
| `REPEATABLE READ` | Não | Não | Pode |
| `SERIALIZABLE` | Não | Não | Não |

Esse é o mínimo do padrão. Cada banco pode dar mais: no PostgreSQL, a leitura suja **nunca** acontece, e o `REPEATABLE READ` também evita o fantasma.

## Ver acontecendo

Duas janelas abertas. A sessão A está no padrão, `READ COMMITTED`:

```sql Sessão A
BEGIN;
SELECT estoque FROM produtos WHERE id = 1;
```

| estoque |
| --- |
| 12 |

```sql Sessão B
UPDATE produtos SET estoque = 5 WHERE id = 1;
```

```sql Sessão A
SELECT estoque FROM produtos WHERE id = 1;
```

| estoque |
| --- |
| 5 |

Na mesma transação, o número mudou. Agora com a foto congelada:

```sql Sessão A
COMMIT;
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT estoque FROM produtos WHERE id = 1;
```

| estoque |
| --- |
| 5 |

```sql Sessão B
UPDATE produtos SET estoque = 99 WHERE id = 1;
```

```sql Sessão A
SELECT estoque FROM produtos WHERE id = 1;
```

| estoque |
| --- |
| 5 |

Continua 5. Para a sessão A, o mundo parou no começo da transação.


## A venda dupla, resolvida

> [!nao] Ler, calcular e gravar
>
> O programa lê 1, calcula 0 e grava `SET estoque = 0`. Dois fazem isso ao mesmo tempo e os dois “vendem”.

> [!sim] Deixar a conta para o banco
>
> `UPDATE produtos SET estoque = estoque - 1 WHERE id = 1 AND estoque > 0`. O segundo espera o primeiro, vê o valor novo e não encontra estoque. O programa confere: **zero linhas** alteradas, sem venda.

## Qual usar?

- **Quase sempre** — o padrão do banco, com o `UPDATE` esperto acima.
- **Relatório com várias consultas** que precisam bater entre si — `REPEATABLE READ`.
- **Regra que olha várias linhas**, como “ao menos um médico de plantão” — `SERIALIZABLE`, com o programa pronto para **tentar de novo**.

> [!atencao] O padrão muda de banco para banco
>
> PostgreSQL, SQL Server e Oracle começam em `READ COMMITTED`. O MySQL, em `REPEATABLE READ`. O mesmo código pode se comportar diferente depois de uma migração.
