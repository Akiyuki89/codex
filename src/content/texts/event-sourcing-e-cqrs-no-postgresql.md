> [!definicao]
>
> ***Event sourcing*** é guardar **os fatos** (“depositou 100”, “sacou 30”), e não só o resultado (“saldo 70”). **CQRS** é ter um modelo para **gravar** e outro, já mastigado, para **ler**.

> [!analogia] O extrato e o saldo
>
> O banco não guarda “você tem 70 reais” e apaga o passado. Guarda **cada movimento**. O saldo é a **soma**. Se alguém duvida, está tudo ali. Mas, para mostrar o saldo na tela inicial, ninguém soma vinte anos de extrato: há um número **anotado à parte**.

```animacao
extrato-e-saldo
```

## A tabela de fatos

```sql
CREATE TABLE eventos (
  conta_id INTEGER NOT NULL,
  versao INTEGER NOT NULL,
  tipo TEXT NOT NULL,
  dados JSONB NOT NULL,
  quando TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conta_id, versao)
);

INSERT INTO eventos (conta_id, versao, tipo, dados) VALUES
  (1, 1, 'ContaAberta', '{"dono": "Ana"}'),
  (1, 2, 'Depositou', '{"valor": 100}'),
  (1, 3, 'Sacou', '{"valor": 30}');

SELECT sum(CASE tipo WHEN 'Depositou' THEN (dados ->> 'valor')::numeric
                     WHEN 'Sacou' THEN -(dados ->> 'valor')::numeric ELSE 0 END) AS saldo
FROM eventos WHERE conta_id = 1;
```

| saldo |
| --- |
| 70 |

Nunca se altera nem se apaga. Errou? Grave um fato **novo**, de correção.

## Dois ao mesmo tempo

A chave `(conta_id, versao)` já é a [trava otimista](/conceitos/lock-otimista-e-pessimista). Dois programas leram até a versão 3 e tentam gravar a 4:

```sql
INSERT INTO eventos (conta_id, versao, tipo, dados) VALUES (1, 4, 'Sacou', '{"valor": 60}');
```

```sql
INSERT INTO eventos (conta_id, versao, tipo, dados) VALUES (1, 4, 'Sacou', '{"valor": 50}');
```

```text
ERROR: duplicate key value violates unique constraint "eventos_pkey"
DETAIL: Key (conta_id, versao)=(1, 4) already exists.
```

O segundo relê, vê que o saldo agora é 10 e recusa o saque.

## O modelo de leitura

Uma tabela pronta para a tela, atualizada a partir dos fatos:

```sql
CREATE TABLE saldos (conta_id INTEGER PRIMARY KEY, saldo NUMERIC NOT NULL, ate_versao INTEGER NOT NULL);

INSERT INTO saldos
SELECT conta_id,
       sum(CASE tipo WHEN 'Depositou' THEN (dados ->> 'valor')::numeric WHEN 'Sacou' THEN -(dados ->> 'valor')::numeric ELSE 0 END),
       max(versao)
FROM eventos GROUP BY conta_id
ON CONFLICT (conta_id) DO UPDATE SET saldo = EXCLUDED.saldo, ate_versao = EXCLUDED.ate_versao;

SELECT * FROM saldos;
```

| conta_id | saldo | ate_versao |
| --- | --- | --- |
| 1 | 10 | 4 |

Errou a conta da projeção? Apague a tabela e refaça a partir dos fatos. É a grande vantagem.

## Separados ou juntos

CQRS não exige event sourcing. Uma [view materializada](/conceitos/views-materializadas) para o painel já é um modelo de leitura separado, e muitas vezes basta.

> [!sim] Vale a pena
>
> Dinheiro, processos com muitas etapas, exigência de provar **como** se chegou ali.

> [!nao] Não vale
>
> Um cadastro de produtos. Você terá versões de eventos, projeções e reprocessamento para trocar o nome de uma caneta. Uma [tabela de histórico](/conceitos/auditoria-e-exclusao-logica) resolve.

> [!atencao] O direito de ser esquecido
>
> “Nunca apagar” esbarra na lei de dados pessoais. Guarde o dado pessoal **fora** do evento, com uma referência, ou cifre com uma chave por pessoa e destrua a chave.
