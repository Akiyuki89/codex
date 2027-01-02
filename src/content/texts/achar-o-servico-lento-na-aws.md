> [!definicao]
>
> "O sistema está lento" não é um problema que se conserte. "O fechamento do pedido passou de 300 ms para 2 s às 14h, só na loja do Centro" é. Este artigo é um caminho de uma frase até a outra, com as ferramentas dos artigos anteriores.

> [!analogia] A esteira das cestas
>
> Na montagem, cinco pessoas: pão, fruta, queijo, laço, etiqueta. As cestas saem devagar. O rapaz da **etiqueta** parece o mais lento: está parado, olhando. Ele está parado porque a cesta **não chega**. Quem segura a fila é o laço, duas posições antes. Gritar com a etiqueta não adianta nada.

```animacao
esteira-das-cestas-aws
```

## Os quatro passos

**Do sintoma ao culpado**

```fluxo
1. Delimitar | qual operação, desde quando, para quem
2. Achar o serviço | quem gasta tempo próprio
3. Comparar | o que o pedido lento tem que o rápido não tem
4. Confirmar | mudar uma coisa e medir de novo
```

## Passo 1: delimitar

Três gráficos, lado a lado, com a mesma janela de tempo:

- **p50 e p99 da operação.** Só o p99 subiu? Alguns sofrem. Os dois subiram? É geral.
- **Volume.** Subiu junto? Pode ser falta de espaço. Não subiu? Algo mudou.
- **Publicações.** Começou logo depois de uma? Volte a versão **primeiro** e investigue depois.

## Passo 2: o tempo próprio

Um serviço que demora 900 ms pode ter trabalhado 20 e esperado 880. O que interessa é o **tempo próprio**: a duração dele menos a dos filhos.

Temos 200 rastros de exemplo. Primeiro, um dos lentos:

```py proprio.py
import json
from collections import defaultdict
rastros = json.load(open("rastros.json"))
total = lambda r: next(s["ms"] for s in r["spans"] if s["pai"] is None)

def resumo(r):
    dur, filhos, vezes = defaultdict(float), defaultdict(float), defaultdict(int)
    for s in r["spans"]:
        dur[s["nome"]] += s["ms"]; vezes[s["nome"]] += 1
        if s["pai"]: filhos[s["pai"]] += s["ms"]
    return {n: (dur[n], dur[n] - filhos[n], vezes[n]) for n in dur}

if __name__ == "__main__":
    pior = sorted(rastros, key=total)[-5]
    print(f"{'':<40}{'duração':>8}{'próprio':>9}{'vezes':>7}")
    for nome, (d, p, v) in sorted(resumo(pior).items(), key=lambda x: -x[1][0]):
        print(f"{nome:<40}{d:>8.0f}{p:>9.0f}{v:>7}")
```

```text milissegundos
                                         duração  próprio  vezes
api                                          881        6      1
pedidos                                      875       11      1
estoque                                      738       42      1
banco: SELECT estoque WHERE produto=?        696      696     38
pagamentos                                   126        9      1
operadora do cartão                          117      117      1
```

Pela duração, `api`, `pedidos` e `estoque` parecem culpados. O tempo **próprio** deles é quase nada. O dinheiro está na última coluna: a mesma consulta, dezenas de vezes.

Se ninguém tem tempo próprio grande e sobra um buraco no desenho, falta medir alguma coisa ali: uma biblioteca sem instrumentação ou uma fila interna.

## Passo 3: o que os lentos têm em comum

Um rastro é uma história. Dez são uma coincidência. Compare os grupos:

```py comparar.py
from proprio import rastros, total, resumo
from collections import Counter
ordem = sorted(rastros, key=total)
lentos, rapidos = ordem[-20:], ordem[:100]
for nome, g in (("rápidos", rapidos), ("lentos", lentos)):
    consultas = sum(len(r["spans"]) - 5 for r in g) / len(g)
    print(f"{nome:<8} total {sum(map(total, g))/len(g):>5.0f} ms   consultas {consultas:>4.1f}   itens {sum(r['itens'] for r in g)/len(g):>4.1f}   lojas {dict(Counter(r['loja'] for r in g))}")
```

```text rápidos contra lentos
rápidos  total   200 ms   consultas  2.1   itens  2.1   lojas {'sul': 45, 'norte': 27, 'centro': 28}
lentos   total   833 ms   consultas 34.8   itens 34.8   lojas {'centro': 20}
```

Agora a frase ficou boa: "pedidos com muitos itens demoram, porque o estoque é consultado **um produto por vez**". A loja do Centro aparece porque vende para restaurantes, e é pista, e não causa.

Esse padrão tem nome: **N+1**. Uma consulta para o pedido e mais uma por item. A cura é pedir todos de uma vez: `WHERE produto = ANY($1)`.

No Transaction Search, a mesma comparação é uma consulta sobre o grupo `aws/spans`:

```text consulta no Logs Insights
FILTER attributes.aws.local.service = "estoque"
| STATS count(*) as vezes, pct(durationNano, 99) / 1000000 as p99_ms by attributes.db.statement
| SORT vezes DESC
| LIMIT 10
```

## Passo 4: confirmar

Mude **uma** coisa, publique e olhe o mesmo gráfico. Se você trocou a consulta, aumentou a máquina e mexeu no cache no mesmo dia, nunca saberá o que resolveu, e vai pagar pela máquina para sempre.

## O que costuma ser

| O que se vê no rastro | Costuma ser |
|---|---|
| A mesma chamada pequena, muitas vezes, em fila | N+1 |
| Um vazio no começo da Lambda | [partida a frio](/conceitos/cold-start-da-lambda) |
| Todas as consultas lentas ao mesmo tempo | banco no limite: conexões, CPU ou trava |
| Uma chamada com duração exata, como 3.000 ms | estourou um tempo limite e tentou de novo |
| Só a primeira de cada tanto demora | conexão nova: falta reaproveitar |
| Chamadas independentes uma após a outra | dava para fazer junto |
| Um fornecedor de fora lento | tempo limite curto, e a tarefa vai para uma fila |

A quarta linha engana muito. O serviço que você chama pode responder em 20 ms na segunda tentativa, e o gráfico **dele** fica ótimo.

## Sem rastro nenhum

Dá para chegar perto com o que já existe: o `TargetResponseTime` do balanceador, a `Duration` da Lambda, o *Performance Insights* do banco. Se o tempo do balanceador é alto e o banco está tranquilo, a demora é sua ou de quem você chama. Instrumente **depois** de resolver, para não passar por isso de novo.

> [!atencao] Otimizar o que aparece
>
> Uma função que leva 2 segundos e roda uma vez por dia chama a atenção. Uma de 40 ms que roda em todo pedido, nove vezes, custa muito mais ao cliente. Multiplique a duração pelo número de vezes antes de escolher onde gastar a semana.
