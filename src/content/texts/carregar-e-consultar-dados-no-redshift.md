> [!definicao]
>
> Carregar é trazer dados para dentro do [Redshift](/conceitos/o-que-e-um-data-warehouse-no-redshift). O caminho é o comando **`COPY`**, que lê muitos arquivos do **S3 ao mesmo tempo**. Depois, duas escolhas feitas na criação da tabela decidem se a consulta leva segundos ou minutos: **como espalhar** e **como ordenar**.

> [!analogia] Descarregar o caminhão
>
> Chegam 800 caixas. Uma pessoa passando **uma por uma** pela porta leva a noite. Com **oito portas** abertas e cem caixas para cada, acaba em minutos, desde que as pilhas sejam iguais: se uma porta recebe 700, sete ajudantes ficam olhando o oitavo. E as caixas vão para as prateleiras **na ordem da validade**, para ninguém procurar depois.

```animacao
oito-portas-do-galpao-aws
```

## O COPY

```sql carga.sql
COPY vendas_passagem
FROM 's3://quitanda-dados/vendas/2026/12/'
IAM_ROLE 'arn:aws:iam::123456789012:role/quitanda-redshift'
FORMAT AS PARQUET;
```

Este e os outros comandos próprios do Redshift são para rodar na sua conta: não há emulador do motor dele.

- Ele lê **todos** os arquivos que começam com aquele caminho.
- Quem acessa o S3 é o **papel**, e não a pessoa que digitou.
- Cada máquina pega alguns arquivos. Com um arquivo gigante em formato compactado que não se divide, só uma trabalha.

O tamanho recomendado fica entre **1 MB e 1 GB** por arquivo, todos parecidos. E a quantidade ideal é um múltiplo do número de fatias (*slices*) do cluster.

Um `INSERT` por venda faz o contrário de tudo isso: cada um vira uma gravação inteira no armazenamento. Cem mil deles levam horas.

Se os arquivos chegam o dia todo, uma **carga automática** (`COPY JOB`) observa a pasta e carrega os novos, lembrando quais já entraram.

## Quando dá errado

Uma linha com letra no lugar de número faz a carga parar. O motivo está em uma tabela do sistema:

```sql erros.sql
SELECT file_name, line_number, column_name, error_message
FROM sys_load_error_detail
ORDER BY start_time DESC LIMIT 5;
```

`MAXERROR 10` deixa passar até dez linhas ruins. Use para investigar, e não como rotina: linha ignorada é venda que sumiu do relatório.

## Carregar sem duplicar

A carga de ontem falhou no meio e alguém rodou de novo. Agora há vendas em dobro, porque a chave primária do Redshift **não barra repetição**. O remédio é a tabela de passagem:

```sql juntar.sql
CREATE TEMP TABLE passagem (venda int, dia date, valor numeric);
INSERT INTO passagem VALUES (1,'2026-12-01',50), (2,'2026-12-01',70), (3,'2026-12-02',90);

MERGE INTO vendas USING passagem p ON vendas.venda = p.venda
WHEN MATCHED THEN UPDATE SET dia = p.dia, valor = p.valor
WHEN NOT MATCHED THEN INSERT (venda, dia, valor) VALUES (p.venda, p.dia, p.valor);

SELECT count(*) AS linhas, sum(valor) AS total FROM vendas;
```

O `MERGE` existe também no PostgreSQL, então dá para provar: o mesmo arquivo rodado duas vezes deixa a tabela igual.

```text saída
primeira vez
 linhas | total 
--------+-------
      3 |   210
(1 row)
segunda vez
 linhas | total 
--------+-------
      3 |   210
(1 row)
```

## Espalhar: a chave de distribuição

Cada linha vai morar em uma fatia do cluster. Há quatro formas de decidir:

| `DISTSTYLE` | O que faz | Use para |
|---|---|---|
| `AUTO` | o Redshift escolhe e muda sozinho | **começar** |
| `KEY` | linhas com a mesma chave ficam juntas | duas tabelas grandes que sempre se juntam |
| `ALL` | cópia inteira em cada nó | dimensões pequenas |
| `EVEN` | uma para cada, em rodízio | quando não há chave boa |

Juntar duas tabelas espalhadas pela mesma chave não exige viagem pela rede. Já uma chave com valores desiguais cria a fila de uma porta só. A conta abaixo mede isso:

```py espalhar.py
import random, zlib
random.seed(3)
FATIAS = 8
vendas = [(random.randrange(40_000), random.choices(["SP", "RJ", "PE", "AC"], [80, 10, 7, 3])[0]) for _ in range(100_000)]

def medir(nome, chave):
    carga = [0] * FATIAS
    for v in vendas:
        carga[zlib.crc32(str(chave(v)).encode()) % FATIAS] += 1
    print(f"{nome:18} maior fatia: {max(carga):>6}   vazias: {carga.count(0)}")

medir("DISTKEY(cliente)", lambda v: v[0])
medir("DISTKEY(estado)", lambda v: v[1])
```

O resultado:

```text saída
DISTKEY(cliente)   maior fatia:  12702   vazias: 0
DISTKEY(estado)    maior fatia:  87078   vazias: 5
```

A consulta termina quando a **última** fatia termina. Com a chave pelo estado, cinco fatias nem recebem dados, e o resto espera por uma.

## Ordenar: a chave de ordenação

`SORTKEY(dia)` guarda as linhas por data. Como cada bloco anota o menor e o maior dia, pedir dezembro pula o resto. Escolha a coluna que aparece em quase todo `WHERE`. Aqui também existe `AUTO`.

```sql tabela.sql
CREATE TABLE vendas (
  venda bigint, dia date, loja int, cesta int, valor decimal(10,2)
) DISTSTYLE KEY DISTKEY (venda) SORTKEY (dia);
```

## Consultas que pagam o curso

Funções de janela respondem o que o `GROUP BY` não alcança: comparar cada linha com as vizinhas. Esta mostra o crescimento de cada mês sobre o anterior:

```sql crescimento.sql
WITH mes AS (
  SELECT date_trunc('month', dia)::date AS mes, sum(valor) AS total
  FROM (VALUES (date '2026-10-05', 1200), ('2026-10-20', 800), ('2026-11-10', 2600), ('2026-12-08', 3900)) v(dia, valor)
  GROUP BY 1
)
SELECT mes, total,
       round(100.0 * total / lag(total) OVER (ORDER BY mes) - 100) AS crescimento_pct
FROM mes ORDER BY mes;
```

```text saída
    mes     | total | crescimento_pct 
------------+-------+-----------------
 2026-10-01 |  2000 |                
 2026-11-01 |  2600 |              30
 2026-12-01 |  3900 |              50
(3 rows)
```

Para tirar dados, use `UNLOAD`, que grava a resposta no S3 em Parquet. Puxar milhões de linhas pela conexão do programa entope o nó líder.

> [!atencao] `SELECT *` por hábito
>
> Em um banco por linhas, pedir todas as colunas custa quase o mesmo. Aqui, cada coluna a mais é outro arquivo lido. Uma tabela com 80 colunas e um `SELECT *` joga fora a maior vantagem do warehouse. Peça o que vai usar.
