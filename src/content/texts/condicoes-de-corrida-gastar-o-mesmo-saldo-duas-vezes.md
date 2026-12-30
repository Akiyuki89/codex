> [!definicao]
>
> Uma **condição de corrida** acontece quando o resultado depende de **quem chega primeiro**. O programa confere uma coisa, e, antes de agir, a coisa mudou.

> [!analogia] O último pedaço da travessa
>
> Há uma fatia. Dois irmãos olham ao mesmo tempo: *tem*. Cada um avisa a mãe: *vou pegar a última*. *Pode*, ela responde, duas vezes, e com razão. Ela conferiu a travessa nas duas. Ninguém mentiu. Faltou alguém segurar a travessa enquanto perguntava.

```animacao
ultimo-pedaco
```

## O vão

O código parece certo:

```py
if saldo(aluno) >= preco:          # 1. lê
    gravar(aluno, saldo - preco)   # 2. grava
```

Entre as linhas passam milésimos. Dois pedidos podem cair ali. No PostgreSQL, com duas conexões de verdade e uma pausa para o vão ficar visível:

```sql ingenua.sql
SET search_path = cycor;
DO $$
DECLARE s int;
BEGIN
  SELECT saldo INTO s FROM carteira WHERE aluno = 'ana';
  PERFORM pg_sleep(1);                                       -- o vão, em câmera lenta
  IF s >= 8 THEN
    UPDATE carteira SET saldo = s - 8 WHERE aluno = 'ana';
    RAISE NOTICE 'lanche liberado';
  ELSE
    RAISE NOTICE 'saldo insuficiente';
  END IF;
END $$;
```

A Ana tem R$ 10. O lanche custa R$ 8. Dois caixas ao mesmo tempo:

```text saída
caixa 1: NOTICE:  lanche liberado
caixa 2: NOTICE:  lanche liberado
saldo final: 2
```

Dois lanches, R$ 16 de comida, e R$ 2 na carteira. O dinheiro não some em nenhum relatório: o saldo final até parece correto.

Estar **dentro de uma transação** não resolveu. No nível padrão do PostgreSQL, a leitura não segura a linha.

## O conserto em uma linha

Junte a pergunta e a gravação no mesmo comando:

```sql certa.sql
SET search_path = cycor;
DO $$
BEGIN
  PERFORM pg_sleep(1);
  UPDATE carteira SET saldo = saldo - 8 WHERE aluno = 'ana' AND saldo >= 8;
  IF FOUND THEN RAISE NOTICE 'lanche liberado'; ELSE RAISE NOTICE 'saldo insuficiente'; END IF;
END $$;
```

O resultado:

```text saída
saldo final: 2
um caixa: NOTICE:  lanche liberado
um caixa: NOTICE:  saldo insuficiente
```

O banco faz um esperar o outro, e o segundo confere o saldo **já descontado**. Se a conta for complexa demais para um comando, leia com `SELECT ... FOR UPDATE`, que segura a linha até o fim da transação.

E ponha a regra no próprio banco, para o dia em que alguém esquecer:

```sql
ALTER TABLE carteira ADD CONSTRAINT nunca_negativo CHECK (saldo >= 0);
```

## Onde mais ela mora

| Regra | A corrida |
| --- | --- |
| um cupom por pessoa | dois envios do mesmo cupom |
| um voto por aluno | dois cliques |
| três tentativas de código | cem pedidos no mesmo instante |
| convite de uso único | duas pessoas abrem juntas |
| estorno | estornar e entregar ao mesmo tempo |

Para “um por pessoa”, a trava é um **índice único**: `UNIQUE (cupom, aluno)`. O segundo pedido recebe erro do banco, e o programa traduz para “já usado”.

A terceira linha é de segurança pura. Um [limite](/conceitos/limite-de-tentativas-que-funciona) que lê e depois grava não limita nada. O contador precisa ser atômico.

## O mesmo pedido, duas vezes

A internet da cantina caiu, e o aplicativo tentou de novo. São dois pedidos legítimos da **mesma** compra. Aí o conserto é a [idempotência](/conceitos/idempotencia): o aplicativo cria um número por compra, e o servidor guarda esse número com índice único. Repetiu? Devolve a resposta da primeira.

## Testar

Rode vinte pedidos ao mesmo tempo, na homologação, com saldo para **um**. Conte quantos passaram. O teste entra na esteira: se um dia alguém reescrever a compra, ele grita.

- [ ] Nenhuma decisão com valor lido antes, sem segurar a linha.
- [ ] `CHECK` e índices únicos para as regras que não podem falhar.
- [ ] Botão desativado depois do clique. Ajuda a pessoa, e **não** é a defesa.
- [ ] Teste com pedidos simultâneos.

A Web Security Academy tem um conjunto de [laboratórios de corrida](https://portswigger.net/web-security/race-conditions).

## Perceber

- duas operações da mesma conta no mesmo milésimo;
- soma das vendas diferente da soma dos descontos. A **conciliação** diária acha isso mesmo sem registro;
- erro de índice único subindo: alguém está insistindo, e a trava funcionou.

> [!nao] A pausa é didática
>
> O `pg_sleep` alarga o vão para o defeito aparecer sempre. Sem ele, acontece às vezes, que é pior. Rodou em PostgreSQL 17.

> [!atencao] Procure o par
>
> No código, busque um `if` com saldo, estoque, limite ou “já existe”, seguido de uma gravação. Cada par é um vão a examinar.

## Fontes

- [PostgreSQL: travas explícitas](https://www.postgresql.org/docs/17/explicit-locking.html)
- [CWE-362: condição de corrida](https://cwe.mitre.org/data/definitions/362.html)
