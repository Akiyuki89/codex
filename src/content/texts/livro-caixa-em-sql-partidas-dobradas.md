> [!definicao]
>
> Nas **partidas dobradas**, nenhum dinheiro aparece ou some: ele **muda de lugar**. Cada movimento diz de onde saiu e para onde foi, com o mesmo valor dos dois lados.

> [!analogia] A gangorra
>
> Quando um lado desce, o outro sobe **exatamente** o mesmo tanto. Não existe gangorra em que só um lado se mexe. Se você vir uma assim, ela está quebrada. O livro do banco é uma gangorra por linha.

```animacao
gangorra-do-dinheiro-sql
```

## Dois jeitos de escrever

O jeito ensinado em contabilidade usa duas linhas: uma de saída, outra de entrada. Funciona, com um ponto fraco: um programa com defeito grava **só uma**, e nenhuma restrição comum percebe.

Pusemos os dois lados na mesma linha:

| de | para | centavos |
| --- | --- | --- |
| 1001 (Ana) | 1002 (Padaria) | 30000 |
| 1001 (Ana) | 9000000010 (Tarifas) | 100 |

Agora não há metade para esquecer. A soma do livro inteiro é zero **por construção**, e não por disciplina.

## As tabelas

```sql sql/01-tabelas.sql
-- Quem tem dinheiro, ou deve. As contas de número gigante são do próprio banco: recebem as tarifas.
CREATE TABLE contas (
  id       BIGINT       PRIMARY KEY,
  nome     VARCHAR(80)  NOT NULL,
  tipo     VARCHAR(10)  NOT NULL CHECK (tipo IN ('cliente', 'banco', 'mundo')),
  saldo    BIGINT       DEFAULT 0 NOT NULL, -- em centavos
  limite   BIGINT       DEFAULT 0,          -- quanto pode ficar devendo; NULL quer dizer sem limite
  CHECK (saldo >= -limite)
);

-- Um pedido do cliente. A chave impede que o mesmo pedido valha duas vezes.
CREATE TABLE operacoes (
  id        BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chave     VARCHAR(80)  NOT NULL UNIQUE,
  tipo      VARCHAR(20)  NOT NULL CHECK (tipo IN ('deposito', 'transferencia', 'estorno')),
  estorna   BIGINT       UNIQUE REFERENCES operacoes (id), -- cada operação é desfeita uma vez, no máximo
  CHECK ((tipo = 'estorno' AND estorna IS NOT NULL) OR (tipo <> 'estorno' AND estorna IS NULL))
);

-- O livro. Cada linha tira de um lado e põe no outro, então a soma de tudo é sempre zero.
CREATE TABLE movimentos (
  id           BIGINT     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  operacao_id  BIGINT     NOT NULL REFERENCES operacoes (id),
  de           BIGINT     NOT NULL REFERENCES contas (id),
  para         BIGINT     NOT NULL REFERENCES contas (id),
  centavos     BIGINT     NOT NULL CHECK (centavos > 0),
  dia          DATE       DEFAULT CURRENT_DATE NOT NULL, -- o dia que vale para a contabilidade
  criado_em    TIMESTAMP  DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CHECK (de <> para)
);
CREATE INDEX movimentos_saidas ON movimentos (de, dia, id);
CREATE INDEX movimentos_entradas ON movimentos (para, dia, id);
CREATE INDEX movimentos_operacao ON movimentos (operacao_id);

-- A foto do saldo no começo de cada mês. Dali em diante, basta somar o que veio depois.
CREATE TABLE fechamentos (
  conta_id  BIGINT  NOT NULL REFERENCES contas (id),
  ate       DATE    NOT NULL CHECK (EXTRACT(DAY FROM ate) = 1), -- este dia já não entra
  saldo     BIGINT  NOT NULL,
  PRIMARY KEY (conta_id, ate)
);
```

O que olhar:

- **`BIGINT` em centavos.** `FLOAT` guarda aproximações: `0.1 + 0.2` dá `0.30000000000000004`. `NUMERIC` também é exato e serve bem. O inteiro ocupa menos e impede que alguém grave meio centavo.
- **`CHECK (saldo >= -limite)`** é a última barreira contra gastar o que não se tem. Quando o `limite` é `NULL`, a comparação dá “não sei”, e um `CHECK` só barra o que é **falso**. Assim, as contas do banco ficam sem limite.
- **`chave … UNIQUE`** é o protocolo do pedido. O celular que reenvia manda a mesma chave, e o banco recusa a segunda.
- **`estorna … UNIQUE`** garante que cada operação seja desfeita no máximo uma vez.
- **`dia` e `criado_em`** parecem repetidos. O primeiro é o dia que vale para a contabilidade. O segundo é o instante exato, útil para investigar.

## O saldo é uma cópia

A soma do livro já dá o saldo. Por que guardar também em `contas.saldo`?

| Pergunta | Quem responde |
| --- | --- |
| Tenho dinheiro para este envio? | `contas.saldo`: uma linha, na hora |
| Como cheguei a este saldo? | O livro |
| Os dois concordam? | A view `divergencias` |

Guardar a mesma informação duas vezes cria um risco: elas podem discordar. Aceitamos o risco com duas condições. As duas mudam **na mesma transação**, e uma auditoria compara as duas todo dia.

## O livro só cresce

Não há `UPDATE` nem `DELETE` em `movimentos`. Errou? Escreve ao contrário. A ideia tem mais de quinhentos anos na contabilidade e traz um ganho de brinde para o banco de dados: linha que nunca muda não disputa trava com ninguém.

> [!nao] Começar pela coluna de saldo
>
> O projeto que nasce com `UPDATE contas SET saldo = saldo - 300` e sem livro responde “quanto tenho?” e nunca responde “por quê?”. O dia da primeira reclamação chega, e não há o que mostrar.

> [!atencao] Uma operação, vários movimentos
>
> A tarifa é uma linha a mais com o mesmo `operacao_id`. Um pagamento com três taxas teria quatro linhas. O equilíbrio continua, porque **cada linha** já é equilibrada sozinha.
