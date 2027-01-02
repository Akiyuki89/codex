> [!definicao]
>
> **Partição** é separar os arquivos em pastas por um valor, quase sempre a data. **Parquet** é um formato de arquivo que guarda cada **coluna** junta e comprimida. Com os dois, o [Athena](/conceitos/sql-direto-no-s3) lê só a pasta e as colunas da pergunta.

> [!analogia] O armário de exames
>
> Na clínica, os exames ficam em gavetas por **mês**. Para dezembro, abre-se uma gaveta só. Dentro dela, há uma divisória para **peso**, outra para **pressão**, outra para **observações**. Quem quer a média do peso pega uma divisória de uma gaveta. Sem isso, teria de ler todas as fichas de todos os anos.

```animacao
armario-de-exames-aws
```

## Medir a diferença

O programa cria 30 dias de pedidos e calcula quanto seria lido para responder "total vendido no dia 15", em quatro arrumações. Ele imita o Parquet guardando cada coluna comprimida em separado:

```py medir.py
import random, zlib
random.seed(5)
dias = {}
for d in range(1, 31):
    dias[d] = [(random.randrange(10**7), random.choice(["Recife", "Curitiba", "Belém"]),
                f"Rua {random.randrange(9999)}, {random.randrange(999)}, apto {random.randrange(99)}",
                "deixar na portaria " + str(random.randrange(10**6)),
                f"{random.randrange(2000, 15000) / 100:.2f}") for _ in range(5000)]

def csv(linhas): return "\n".join(",".join(map(str, l)) for l in linhas).encode()
def coluna(linhas, i): return zlib.compress("\n".join(str(l[i]) for l in linhas).encode())

tudo_csv = sum(len(csv(l)) for l in dias.values())
lido = {
    "CSV, pasta única":          tudo_csv,
    "CSV, uma pasta por dia":    len(csv(dias[15])),
    "por coluna, pasta única":   sum(len(coluna(l, 4)) for l in dias.values()),
    "por coluna, pasta por dia": len(coluna(dias[15], 4)),
}
for nome, b in lido.items():
    print(f"{nome:27} {b // 1024:>6} KB   {round(tudo_csv / b):>5} vezes menos")
```

O resultado:

```text saída
CSV, pasta única             10327 KB       1 vezes menos
CSV, uma pasta por dia         344 KB      30 vezes menos
por coluna, pasta única        385 KB      27 vezes menos
por coluna, pasta por dia       12 KB     803 vezes menos
```

Os ganhos se **multiplicam**. Na sua tabela o número será outro: depende de quantos dias ela guarda e de quantas colunas a pergunta usa. Em dinheiro, para 1 TB de CSV consultado 100 vezes por mês, e supondo um ganho de 300 vezes:

```text Antes, lendo tudo
Athena, dados lidos  100 TB lidos  US$    900,00
------------------------------------------------
Total do mês                       US$    900,00
```

```text Depois, com um ganho de 300 vezes
Athena, dados lidos  0,33 TB lidos  US$      3,00
-------------------------------------------------
Total do mês                        US$      3,00
```

## Converter com um comando

O `CREATE TABLE AS SELECT`, apelidado de **CTAS**, lê uma tabela e grava outra, já arrumada. Ele roda no Athena, na sua conta:

```sql converter.sql
CREATE TABLE quitanda.entregas_boas
WITH (
  format = 'PARQUET',
  write_compression = 'ZSTD',
  external_location = 's3://quitanda-lago/tratado/entregas/',
  partitioned_by = ARRAY['dt']
) AS
SELECT pedido, cidade, minutos, dt
FROM quitanda.entregas_brutas;
```

A coluna da partição vem **por último** no `SELECT`. E cada comando desses cria no máximo **100 partições**: um ano por dia vai em quatro vezes, com `INSERT INTO`.

Pagou-se uma leitura completa, uma vez. As próximas são baratas.

## Escolher a partição

Pergunte o que aparece no `WHERE` de quase toda consulta. Em nove de dez casos, é o **dia**.

```ramos
Separar por quê?
Por dia, com mais de 100 MB por dia -> Bom começo
Por hora, com 2 MB por hora -> Não: arquivos pequenos demais
Por cliente, com 50 mil clientes -> Não: pastas demais
Por dia e estado, com muito volume -> Pode ser, se as perguntas filtram os dois
```

A partição só ajuda quando a consulta **a menciona**. `WHERE dt = DATE '2026-12-15'` abre uma pasta. Já `WHERE criado_em > ...`, outra coluna com a mesma data, abre todas.

## Arquivos pequenos demais

Cada arquivo custa uma abertura. O tamanho confortável é de **128 MB a 512 MB**. Veja o que muda para os mesmos 10 GB:

```text Pedidos ao S3, por consulta
arquivos de   0.1 MB:  102400 aberturas
arquivos de     5 MB:    2048 aberturas
arquivos de   256 MB:      40 aberturas
```

Cem mil aberturas deixam a consulta lenta mesmo com poucos dados. Quem cria isso são os programas que gravam a cada minuto. Junte depois, com um CTAS diário ou a [compactação do Iceberg](/conceitos/tabelas-iceberg-no-athena), ou grave com folga pelo [Firehose](/conceitos/amazon-data-firehose).

## Projeção: partição sem cadastro

Toda manhã há uma pasta nova, e o [catálogo](/conceitos/catalogo-de-dados-e-crawlers-no-glue) não sabe dela. Com a **projeção**, você escreve a regra e o Athena calcula os nomes:

```sql projecao.sql
ALTER TABLE quitanda.entregas_boas SET TBLPROPERTIES (
  'projection.enabled' = 'true',
  'projection.dt.type' = 'date',
  'projection.dt.format' = 'yyyy-MM-dd',
  'projection.dt.range' = '2024-01-01,NOW',
  'storage.location.template' = 's3://quitanda-lago/tratado/entregas/dt=${dt}/'
);
```

Nunca mais "faltou registrar a partição". Ligada a projeção, as partições do catálogo são **ignoradas**, e ela vale só no Athena: o Redshift e o Glue não a enxergam.

> [!atencao] Partição como texto, comparada como número
>
> Você criou `mes=01` e pergunta `WHERE mes = 1`. O Athena reclama do tipo ou não acha nada. Use **uma** partição com a data inteira, `dt=2026-01-15`, do tipo `date`. Dividir em ano, mês e dia parece organizado e transforma "últimos 7 dias" em um quebra-cabeça na virada do mês.
