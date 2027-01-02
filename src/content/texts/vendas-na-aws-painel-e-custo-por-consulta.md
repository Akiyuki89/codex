> [!definicao]
>
> No Athena, você não paga servidor: paga pelos **bytes que a consulta lê**. A mesma resposta pode custar milhares de vezes mais ou menos, conforme o jeito de guardar os dados.

> [!analogia] A lista telefônica
>
> Para achar os telefones da rua das Flores em uma lista por sobrenome, você lê o livro inteiro. Com um **caderno por bairro**, abre um só. E se todo dia alguém faz a mesma pergunta, a resposta fica em um **papel na parede**. A pergunta é a mesma nos três casos. O que muda é quanto papel você vira.

```animacao
caderno-por-bairro-aws
```

## Medindo

Um milhão de pedidos fictícios, a mesma pergunta, quatro lugares para ler:

```text bytes das colunas e dos arquivos que a pergunta precisa abrir
vendas de novembro de 2026 por loja

onde a consulta lê         megabytes  vezes menos
CSV inteiro                  104.423           1x
Parquet, arquivo único         6.112          17x
Parquet, pasta do mês          0.178         586x
tabela pronta (ouro)           0.016        6576x
```

- **CSV**: para somar uma coluna, é preciso ler todas, inclusive o endereço.
- **Parquet**: os valores ficam guardados por **coluna** e comprimidos. A consulta pega quatro delas e deixa o resto.
- **Pasta do mês**: os outros 35 meses nem são abertos.
- **Ouro**: a soma já está feita, com uma linha por dia e por loja.

```text e a resposta
mesma resposta nos três lugares: True
  Centro    559,767.67
  Feira     563,336.17
  Norte     561,284.50
  Praia     563,679.11
```

## Traduzindo em dinheiro

Aqui entra uma regra que muda a conta: o Athena cobra **no mínimo 10 MB** por consulta. Com dados pequenos, a pasta do mês e o ouro custam o mesmo:

```text 100 mil consultas lendo o CSV
Athena, dados lidos  10,40 TB lidos  US$     93,60
--------------------------------------------------
Total do mês                         US$     93,60
```

```text 100 mil consultas no mínimo de 10 MB
Athena, dados lidos  1 TB lidos  US$      9,00
----------------------------------------------
Total do mês                     US$      9,00
```

Com um milhão de pedidos, a diferença é de dezenas de dólares. Com um bilhão, seria mil vezes maior, e aí a organização dos arquivos vira a maior decisão de custo do projeto. O ouro ainda vale desde o primeiro dia por outro motivo: todo mundo usa **a mesma soma**.

## Atualizar o ouro

```sql athena-ouro.sql
MERGE INTO ouro.vendas_por_dia o
USING (
  SELECT date(criado_em) AS dia, loja, count(*) AS pedidos, sum(total_centavos) AS centavos
    FROM prata.pedidos
   WHERE status <> 'cancelado'
     AND criado_em >= current_date - interval '35' day
   GROUP BY 1, 2
) n ON o.dia = n.dia AND o.loja = n.loja
WHEN MATCHED THEN UPDATE SET pedidos = n.pedidos, centavos = n.centavos
WHEN NOT MATCHED THEN INSERT (dia, loja, pedidos, centavos) VALUES (n.dia, n.loja, n.pedidos, n.centavos)
```

São refeitos os últimos 35 dias, porque um pedido antigo ainda pode ser cancelado. Cancelamento mais velho que isso não aparece: escreva essa regra no painel, ou refaça tudo uma vez por mês.

Repare num detalhe: se **todas** as vendas de um dia forem canceladas, a soma não devolve aquele dia, e o número antigo fica. Nesse caso raro, a carga mensal completa corrige.

## O teto

```hcl main.tf
# dois grupos: o painel tem teto baixo; a carga noturna precisa ler mais
resource "aws_athena_workgroup" "g" {
  for_each = { painel = 1, carga = 50 } # gigabytes por consulta
  name     = each.key
  configuration {
    enforce_workgroup_configuration = true
    bytes_scanned_cutoff_per_query  = each.value * 1073741824
    result_configuration { output_location = "s3://${local.lago}/respostas/${each.key}/" }
  }
}
```

Uma consulta do painel que tente ler mais de 1 GB é **cancelada**. O que ela já leu é cobrado, e o estrago para por aí. Sem teto, um filtro esquecido sobre uma tabela grande aparece só na fatura.

## O painel

O Quick Sight pode ler o Athena a cada clique, ou copiar os dados para a memória dele, o **SPICE**:

```ramos
Como o painel é usado?
Dados de hora em hora, muitas pessoas olhando -> SPICE, atualizado depois de cada carga
Pergunta livre, sobre tudo -> direto no Athena, com o teto ligado
Cada gerente só vê a própria loja -> segurança por linha no conjunto de dados
```

No painel da Jandira:

- em cima, o total de ontem, e a comparação com o **mesmo dia da semana** passada;
- no meio, as vendas por loja;
- no canto, sempre visível, "dados até as 10h".

Comparar com ontem engana: toda segunda parece uma queda depois do domingo.

## Quando algo sai errado

| O que a pessoa diz | Onde olhar primeiro |
|---|---|
| "o painel está parado" | a execução do Step Functions: a porta fechou? |
| "o número mudou desde ontem" | cancelamentos dentro dos 35 dias; é esperado |
| "não bate com o sistema" | o fuso horário do dia, antes de qualquer outra coisa |
| "a consulta falhou por limite" | falta filtro de data |

O fuso merece respeito: o banco grava em UTC, e uma venda das 22h em São Paulo cai no dia seguinte. Converta antes de tirar a data: `date(criado_em AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')`.

## Desmontar

As tabelas do catálogo e os arquivos do S3 são coisas separadas. Apagar a tabela Iceberg no Athena remove os dados dela. Apagar a tabela externa do bronze deixa os arquivos. Confira o balde antes de dar por encerrado.

## O que foi testado

A leitura foi medida nos arquivos, com PyArrow e DuckDB. O Athena lê com outras otimizações, e o número exato aparece em cada consulta, no campo "dados verificados". Quick Sight foi descrito pela documentação.

O próximo projeto responde em português: [o assistente que lê os seus documentos](/conceitos/assistente-na-aws-o-caso).

> [!atencao] A média da média
>
> O painel mostra o valor médio por loja, e alguém tira a média dessas médias. O resultado sai errado, porque uma loja com dez pedidos pesa igual à de dez mil. Guarde no ouro a **soma** e a **quantidade**, e divida só no fim.
