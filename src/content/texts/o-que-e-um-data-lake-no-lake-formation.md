> [!definicao]
>
> Um **data lake** (lago de dados) é um lugar barato, quase sempre o **S3**, onde a empresa guarda dados de todo tipo **no formato em que eles chegam**: tabelas, registros de sistema, imagens, planilhas. Um **catálogo** diz o que é cada pasta. O **AWS Lake Formation** é o serviço que controla **quem pode ler o quê** nesse lago.

> [!analogia] O depósito com etiquetas
>
> A Jandira aluga um depósito barato e guarda tudo: notas, fotos da vitrine, cadernos antigos. No começo joga as caixas lá dentro. Um ano depois, ninguém acha nada, e ninguém sabe se pode jogar fora. Então ela muda a regra: caixa só entra com **etiqueta** (o que é, de quando, de quem) e com o nome anotado no **livro da porta**.

```animacao
deposito-com-etiquetas-aws
```

## Lago, armazém e a mistura

| | Data lake | [Data warehouse](/conceitos/o-que-e-um-data-warehouse-no-redshift) | Lakehouse |
|---|---|---|---|
| O que guarda | tudo, cru | tabelas prontas | tabelas, sobre arquivos |
| Quando define o formato | ao **ler** | ao **gravar** | ao gravar |
| Custo de guardar | o do S3 | maior | o do S3 |
| Corrigir uma linha | difícil | `UPDATE` | `UPDATE` |
| Na AWS | S3, Glue, Athena | Redshift | S3 com [Iceberg](/conceitos/tabelas-iceberg-no-athena) |

O terceiro nasceu porque o lago puro não sabia corrigir nem apagar uma linha, e a lei exige apagar dados de quem pede. Hoje, um lago novo costuma começar já com tabelas Iceberg.

## Definir o formato na hora de ler

Aqui está a ideia que separa o lago do banco. Os mesmos três arquivos, guardados como chegaram:

```bash
head -n 2 lago/vendas/loja.csv lago/entregas/app.jsonl lago/avaliacoes/site.txt
```

```text saída
==> lago/vendas/loja.csv <==
pedido;valor
812;49,90

==> lago/entregas/app.jsonl <==
{"pedido": 812, "minutos": 35}
{"pedido": 813, "minutos": 92}

==> lago/avaliacoes/site.txt <==
812|5|chegou tudo fresco
813|2|demorou demais
```

Cada sistema escreve do seu jeito. Ninguém os obrigou a mudar. Quem **lê** aplica o formato e cruza os três:

```py cruzar.py
import csv, json
valor = {int(l["pedido"]): float(l["valor"].replace(",", ".")) for l in csv.DictReader(open("lago/vendas/loja.csv"), delimiter=";")}
minutos = {d["pedido"]: d["minutos"] for d in map(json.loads, open("lago/entregas/app.jsonl"))}
nota = {int(p): int(n) for p, n, _ in (l.split("|") for l in open("lago/avaliacoes/site.txt"))}

print("pedido  valor  minutos  nota")
for p in valor:
    print(f"{p:>6}  {valor[p]:.2f}  {minutos[p]:>7}  {nota[p]:>4}")
```

O resultado:

```text saída
pedido  valor  minutos  nota
   812  49.90       35     5
   813  69.90       92     2
```

A entrega demorada teve nota baixa. Ninguém tinha pensado nessa pergunta quando os arquivos foram guardados. O preço da liberdade é que cada leitor precisa saber que a venda usa vírgula. É isso que o catálogo resolve.

## A organização mínima

```arvore
quitanda-lago/
├── bruto/ # como chegou, ninguém edita
│   ├── vendas/ # dt=2026-12-01/…
│   └── entregas/ # dt=2026-12-01/…
├── tratado/ # limpo, em Parquet ou Iceberg
└── pronto/ # tabelas para os painéis
```

A divisão em camadas tem [artigo próprio](/conceitos/arquitetura-medalhao-no-s3). Quatro regras valem desde a primeira pasta:

1. Toda pasta tem um **dono** com nome.
2. Toda tabela está no [catálogo](/conceitos/catalogo-de-dados-e-crawlers-no-glue).
3. Dado pessoal é marcado na entrada.
4. Toda pasta tem [prazo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3).

## Onde entra o Lake Formation

Com a política do S3, você libera **arquivos**. Não consegue dizer "a pasta, menos a coluna do CPF". O Lake Formation fica no meio e libera **tabelas, colunas e linhas**:

**Uma consulta passando pelo Lake Formation**

```fluxo
Rui pergunta | pelo Athena
O Athena consulta o Lake Formation | o Rui pode ver esta tabela?
Permissão por coluna e linha | sim, sem o CPF
Chave temporária do S3 | vale para aqueles arquivos
Resposta | só o que ele pode ver
```

O funcionamento está em [permissões por tabela e coluna](/conceitos/permissoes-por-tabela-e-coluna-no-lake-formation). O Lake Formation em si não é cobrado: paga-se o S3, o Glue e quem consulta.

## Quanto custa guardar

Dois terabytes, e as gravações de um mês com 500 mil arquivos:

```text Conta do mês
Guardar 2 TB                   2.048 GB  US$     82,94
Gravar 500 mil arquivos  500.000 envios  US$      3,50
------------------------------------------------------
Total do mês                             US$     86,44
```

Guardar é barato. O susto vem da leitura sem cuidado, assunto de [partições e Parquet](/conceitos/particoes-parquet-e-custo-no-athena). Preços de São Paulo em 1º de janeiro de 2027, sujeitos a mudança.

> [!atencao] O pântano
>
> "Joga tudo no S3, depois a gente vê." Um ano depois há pastas `teste2_final`, dados de cliente sem ninguém saber quem colocou, e um pedido de exclusão da [LGPD](/conceitos/lgpd) impossível de atender. Comece com **uma** pergunta de negócio e os dados que a respondem. O lago cresce a partir daí.
