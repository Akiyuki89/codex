> [!definicao]
>
> Um **log** (registro) é uma linha escrita pelo programa: "10h02, pedido 1482 recusado, cartão vencido". O **CloudWatch Logs** recebe essas linhas de toda parte e guarda. O **Logs Insights** é a caixa de perguntas: "quantos erros por minuto, por rota, na última hora?".

> [!analogia] O livro de ocorrências
>
> Na portaria da fábrica há um livro. Cada vigia escreve a hora e o que viu. O ponteiro do painel diz que algo esquentou, e o **livro conta a história**. Se cada vigia escreve do seu jeito, alguém precisa ler tudo. Se todos preenchem as **mesmas colunas**, dá para perguntar "quantas vezes o portão 3 ficou aberto em março?" sem ler página por página.

```animacao
livro-de-ocorrencias-aws
```

## Grupo e stream

```arvore
/aws/lambda/quitanda-pagar # grupo: um por programa
├── 2027/01/02/[12]a1b2 # stream: uma cópia da função
├── 2027/01/02/[12]c3d4 # outra cópia, ao mesmo tempo
└── 2027/01/01/[11]e5f6 # de ontem, versão anterior
```

O **grupo** tem as regras: por quanto tempo guardar, quem pode ler, com qual chave cifrar. O **stream** você quase nunca escolhe. A busca é feita no grupo.

Lambda, ECS, API Gateway e dezenas de serviços já escrevem aqui. Em uma máquina EC2, instale o agente do CloudWatch.

## Acompanhar ao vivo

```bash
aws logs tail /aws/lambda/quitanda-pagar --since 10m --follow
```

É o comando mais útil do dia a dia: mostra os últimos dez minutos e continua mostrando o que chega. No console, a mesma ideia se chama **Live Tail**, com 1.800 minutos grátis por mês.

## Escreva colunas, e não frases

| Assim é difícil | Assim é pesquisável |
|---|---|
| `Erro ao pagar o pedido 1482 do Centro, demorou 812ms!!` | `{"nivel":"erro","rota":"/pagar","pedido":1482,"loja":"centro","ms":812}` |

Com JSON, o Logs Insights descobre os campos sozinho. Cada programa tem um jeito de fazer isso; em Python, um `print(json.dumps({...}))` já serve na Lambda.

Três linhas de um arquivo de exemplo com três mil:

```text api.log
{"minuto": 0, "nivel": "info", "rota": "/cestas", "pedido": 1000, "ms": 68}
{"minuto": 0, "nivel": "info", "rota": "/cestas", "pedido": 1001, "ms": 27}
{"minuto": 0, "nivel": "info", "rota": "/cestas", "pedido": 1002, "ms": 41}
```

## A primeira pergunta

No console, escolha o grupo, escolha **a última hora** e escreva:

```text consulta no Logs Insights
fields @timestamp, rota, pedido, ms
| filter nivel = "erro"
| sort @timestamp desc
| limit 20
```

Lê-se de cima para baixo, e cada `|` passa o resultado adiante: mostre estes campos, só dos erros, do mais novo para o mais velho, e pare em 20. O `@timestamp` e o `@message` existem sempre.

## A pergunta que resolve o plantão

```text qual rota falha mais, e quanto demora
stats count() as total,
      sum(if(nivel = "erro", 1, 0)) as erros,
      pct(ms, 99) as p99
  by rota
| sort erros desc
```

A mesma conta, feita em Python sobre o arquivo de exemplo, para você ver o formato da resposta:

```py agrupar.py
import json, math
from collections import defaultdict
grupos = defaultdict(list)
for linha in open("api.log"):
    e = json.loads(linha)
    grupos[e["rota"]].append(e)

print(f"{'rota':<11}{'total':>6}{'erros':>7}{'p99':>7}")
for rota, es in sorted(grupos.items(), key=lambda g: -sum(e["nivel"] == "erro" for e in g[1])):
    ms = sorted(e["ms"] for e in es)
    erros = sum(e["nivel"] == "erro" for e in es)
    print(f"{rota:<11}{len(es):>6}{erros:>7}{ms[math.ceil(len(ms) * .99) - 1]:>7}")
```

O resultado:

```text saída
rota        total  erros    p99
/pagar        304     34   3421
/cestas      1815     21    289
/carrinho     881     12    537
```

A rota menos usada é a que mais falha. Lendo linha por linha, isso levaria uma tarde.

Troque `by rota` por `by bin(5m)` e a resposta vira um gráfico ao longo do tempo.

## Comandos que valem decorar

| Comando | Faz |
|---|---|
| `parse` | tira campos de uma linha que não é JSON |
| `pattern` | junta linhas parecidas e conta cada tipo |
| `diff` | compara com o período anterior: o que é novo? |
| `dedup` | tira repetidos |
| `limit any` | para de ler assim que achar o bastante |
| `estimate` | diz quantos bytes a consulta leria, sem rodá-la |

Em um erro desconhecido, comece por `pattern @message`. Mil linhas viram cinco tipos.

Além da linguagem própria, o Logs Insights aceita SQL e PPL, do OpenSearch. Há também um botão que escreve a consulta a partir de uma frase sua. Leia antes de rodar.

## Quanto custa perguntar

A consulta é cobrada pelos **gigabytes lidos**, e não pelos que aparecem. Em São Paulo, em janeiro de 2027, são US$ 0,009 por gigabyte. Um grupo com 2 TB lido por inteiro dá cerca de US$ 18, a cada clique. Os 5 GB iniciais do mês são grátis, divididos entre receber, guardar e consultar.

Três hábitos seguram a conta: horário curto, grupo certo e um **índice de campo** no que você mais filtra, como `pedido`. O assunto inteiro está em [quanto custa guardar logs](/conceitos/quanto-custa-guardar-logs-no-cloudwatch).

## Limites

- Uma linha pode ter até 1 MB.
- Uma consulta roda por até 60 minutos e devolve no máximo 100.000 linhas.
- O grupo nasce com prazo **"nunca apagar"**. Troque no primeiro dia.

> [!atencao] O que não pode estar no log
>
> Senha, número de cartão, chave de acesso e CPF aparecem em logs todo dia, quase sempre porque alguém registrou o pedido inteiro "para depurar". Muito mais gente lê o log do que o banco. Registre o número do pedido, e nunca o corpo dele. Existe uma proteção que mascara dados sensíveis no grupo, e ela é a segunda barreira, e não a primeira.
