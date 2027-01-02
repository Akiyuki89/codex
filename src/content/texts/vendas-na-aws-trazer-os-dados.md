> [!definicao]
>
> A **extração incremental** copia só o que mudou desde a última vez. Ela é rápida e leve. E tem uma armadilha: feita do jeito óbvio, perde pedidos sem avisar ninguém.

> [!analogia] O carteiro e a caixa de correio
>
> O carteiro passa às 11h e leva as cartas. Uma carta datada das 10h58 só cai na caixa às 11h01, porque a pessoa demorou no portão. Se amanhã ele pegar só as cartas datadas **depois das 11h**, essa fica para sempre no fundo. Ele precisa aceitar cartas com data um pouco anterior.

```animacao
carta-atrasada-aws
```

## O jeito óbvio

Guarde uma **marca**: "já copiei até as 11h". Na próxima vez, peça tudo com `atualizado_em` maior que a marca. Parece completo.

O buraco está na **transação lenta**. Um pedido recebe a hora 10h58 e só é confirmado no banco às 11h01. Às 11h, a cópia não o enxerga. Ao meio-dia, a pergunta é "o que mudou depois das 11h?", e a hora dele é 10h58. Ele nunca será copiado.

## A prova

O pedido 2 é a transação lenta. Quatro pedidos existem no banco:

```text no PostgreSQL, com duas conexões ao mesmo tempo
sem folga    11h: 2 linhas | 12h: 1 linhas | pedidos no lago: [1, 3, 4]
com folga    11h: 2 linhas | 12h: 3 linhas | pedidos no lago: [1, 2, 3, 4]
```

Sem folga, três pedidos. Nenhum erro, nenhum aviso: só um total um pouco menor, que alguém nota em março.

## Com folga

```py extrair.py
FOLGA = timedelta(minutes=10)  # cobre transação que demorou a confirmar

MUDOU = """
select id, loja, cliente, status, total_centavos, criado_em, atualizado_em
  from pedidos
 where atualizado_em > :desde and atualizado_em <= :ate
 order by atualizado_em
"""

def extrair(banco, guardar, marca, agora=None, folga=FOLGA):
    """`marca` lê e grava até onde já copiamos. Ela só anda depois que o arquivo foi salvo."""
    ate = agora or datetime.now(timezone.utc)
    desde = marca.ler()
    linhas = banco.run(MUDOU, desde=desde - folga, ate=ate)
    nomes = [c["name"] for c in banco.columns]
    if linhas:
        corpo = "\n".join(json.dumps(dict(zip(nomes, l)), default=str) for l in linhas)
        guardar(f"bronze/pedidos/dia={ate:%Y-%m-%d}/{ate:%H%M%S}.json.gz", gzip.compress(corpo.encode()))
    marca.gravar(ate)
    return len(linhas)
```

Cada decisão do código responde a uma falha:

- a **folga** de dez minutos volta um pouco no tempo e traz os atrasados, junto com alguns repetidos;
- o **limite de cima** (`ate`) é fixo: sem ele, linhas que chegam durante a cópia ficariam pela metade;
- a marca é gravada **por último**: se a função morrer antes, a próxima copia tudo de novo;
- o arquivo leva a **hora no nome**: a mesma execução repetida grava por cima, e não ao lado.

Os repetidos são esperados. Quem os remove é a [camada prata](/conceitos/vendas-na-aws-camadas-qualidade-e-tabelas-iceberg).

Quanto de folga? Mais que a transação mais longa do sistema. Se existe um lote noturno de uma hora, dez minutos não bastam.

## O que essa técnica não vê

```ramos
O que aconteceu na origem?
Linha apagada com DELETE -> some da origem, e a cópia não fica sabendo; marque como cancelado, ou use captura de mudanças
Alguém alterou sem mudar atualizado_em -> garanta com um gatilho no banco
Valor que mudou duas vezes na hora -> só a última versão chega, e para vendas está bom
```

Quando esses casos importam, a opção é a **captura de mudanças** (CDC). O [DMS](/conceitos/como-o-dms-funciona) lê o diário do próprio banco, onde estão todas as gravações, na ordem, inclusive os `DELETE`. É mais preciso e dá mais trabalho: um diário parado enche o disco da origem.

## Ler da réplica

A [réplica de leitura](/conceitos/multi-az-e-replicas-de-leitura-no-rds) chega alguns segundos depois do principal. A folga cobre isso também. Se o atraso da réplica passar de dez minutos, o limite de cima mente. Ponha um alarme em `ReplicaLag`, com um limite bem abaixo da folga.

## A rede e as permissões

```hcl main.tf, o que a função pode
resource "aws_iam_role_policy" "extrair" {
  role = aws_iam_role.extrair.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Action = "s3:PutObject", Resource = ["${aws_s3_bucket.lago.arn}/bronze/*", "${aws_s3_bucket.lago.arn}/marcas/*"] },
    { Effect = "Allow", Action = "s3:GetObject", Resource = "${aws_s3_bucket.lago.arn}/marcas/*" },
    { Effect = "Allow", Action = "secretsmanager:GetSecretValue", Resource = var.segredo_replica },
  ] })
}
```

Ela grava em `bronze/` e em `marcas/`, e em mais nada: um defeito na extração não alcança a prata nem o ouro. No banco, entra com um usuário que só lê a tabela de pedidos.

```hcl uma cópia por vez
resource "aws_lambda_function" "extrair" {
  function_name                  = "quitanda-extrair"
  role                           = aws_iam_role.extrair.arn
  runtime                        = "python3.14"
  handler                        = "funcao.receber"
  filename                       = "pacote.zip"
  timeout                        = 300
  memory_size                    = 1024
  reserved_concurrent_executions = 1 # duas cópias ao mesmo tempo brigariam pela marca
  environment { variables = { LAGO = local.lago, SEGREDO = var.segredo_replica } }
  vpc_config {
    subnet_ids         = var.sub_redes
    security_group_ids = [var.grupo_rede]
  }
}
```

## A primeira carga

Três anos de pedidos não cabem em uma execução de cinco minutos. Faça a primeira carga à parte, mês a mês, com a mesma função e datas passadas à mão. Ou use a exportação de um snapshot do RDS para o S3, que já sai em Parquet e não lê o banco vivo.

## O que foi testado

A perda e a folga foram medidas em PostgreSQL. A função completa, com a marca no S3 e a senha no cofre, foi só conferida no plano do Terraform.

> [!atencao] Dado pessoal não precisa ir
>
> O painel soma vendas. Ele não precisa de nome, CPF nem endereço. Deixe essas colunas na origem: o que não foi copiado não vaza, e não precisa ser apagado depois em trinta lugares.
