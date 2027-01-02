> [!definicao]
>
> A pergunta não é "recomendação funciona?". É: **quanto a mais** ela vende, comparada a uma lista que o seu banco faz de graça? Este artigo monta essa comparação, com a loja pequena e com a grande.

> [!analogia] O cardápio do dia
>
> O restaurante podia contratar alguém para decorar o gosto de cada cliente. Antes, pôs uma **lousa** na porta: "hoje: feijoada". Custou um giz, e metade pede o prato da lousa. Só quando o salão ficou enorme, com gente voltando toda semana, o garçom que lembra de cada um **pagou o próprio salário**.

```animacao
lousa-do-prato-do-dia-aws
```

## O adversário: dois SELECTs

```sql loja.sql
CREATE TABLE compra (pessoa int, produto text, dia date);
INSERT INTO compra VALUES
 (1,'manga','2026-12-20'),(1,'limão','2026-12-20'),(2,'manga','2026-12-21'),(2,'limão','2026-12-21'),
 (3,'manga','2026-12-22'),(3,'pão','2026-12-22'),(4,'pão','2026-12-23'),(4,'queijo','2026-12-23'),
 (5,'pão','2026-12-24'),(5,'queijo','2026-12-24'),(6,'pão','2026-12-24'),(7,'panetone','2026-11-02');
```

```sql recomendar.sql
\echo Mais vendidos dos últimos 14 dias
SELECT produto, count(*) AS vendas FROM compra
WHERE dia > DATE '2026-12-25' - 14 GROUP BY produto ORDER BY vendas DESC, produto LIMIT 3;

\echo Quem levou manga também levou
SELECT b.produto, count(DISTINCT b.pessoa) AS pessoas
FROM compra a JOIN compra b ON a.pessoa = b.pessoa AND b.produto <> a.produto
WHERE a.produto = 'manga' GROUP BY b.produto ORDER BY pessoas DESC, b.produto;
```

```text saída
Mais vendidos dos últimos 14 dias
 produto | vendas 
---------+--------
 pão     |      4
 manga   |      3
 limão   |      2
(3 rows)

Quem levou manga também levou
 produto | pessoas 
---------+---------
 limão   |       2
 pão     |       1
(2 rows)
```

Roda uma vez por hora, grava numa tabela, e a tela lê. Cobre a página inicial e a do produto. Ponha no ar **isto** primeiro, e meça.

## Quando um modelo ganha da lista

Duas mil pessoas de mentira, cada uma com um gosto escondido entre oito. O modelo adivinha o gosto pelo que ela já comprou. A lista popular é igual para todos. Mudamos duas coisas: quantas compras se conhece de cada pessoa, e o quanto o gosto **manda** na compra.

```py disputa.py
import random
from collections import Counter
random.seed(11)

def compra(gosto, forca):      # ou segue o próprio gosto, ou leva um dos populares
    return (gosto, random.randrange(10)) if random.random() < forca else ("geral", min(int(random.expovariate(.5)), 9))

def disputa(forca, historico, pessoas=2000):
    gente = [random.randrange(8) for _ in range(pessoas)]
    passado = [[compra(g, forca) for _ in range(historico)] for g in gente]
    vendas = Counter(c for p in passado for c in p)
    populares = [c for c, _ in vendas.most_common(5)]
    popular = pessoal = 0
    for g, p in zip(gente, passado):
        proxima, pistas = compra(g, forca), Counter(c[0] for c in p if c[0] != "geral")
        lista = populares
        if pistas:
            palpite = pistas.most_common(1)[0][0]
            lista = sorted((c for c in vendas if c[0] == palpite), key=vendas.get, reverse=True)[:5]
        popular += proxima in populares; pessoal += proxima in lista
    return popular / pessoas, pessoal / pessoas

print("gosto manda em   compras conhecidas   popular acerta   modelo acerta")
for forca in (.3, .8):
    for h in (1, 10):
        a, b = disputa(forca, h)
        print(f"{forca:>14.0%}   {h:>18}   {a:>14.0%}   {b:>13.0%}")
```

O resultado:

```text saída
gosto manda em   compras conhecidas   popular acerta   modelo acerta
           30%                    1              65%             51%
           30%                   10              62%             15%
           80%                    1              19%             35%
           80%                   10              18%             41%
```

Onde quase todos levam a mesma coisa, a lista popular **ganha**, e com folga. Conhecer mais a pessoa até atrapalhou este modelo, que insiste no gosto dela quando ela só queria pão. Onde o gosto manda, ele acerta o dobro, e melhora com mais histórico.

O nosso modelo é de brinquedo, e os clientes foram inventados. Um serviço de verdade sabe misturar o popular com o pessoal e não erra tão feio. A pergunta continua a mesma, e só os **seus** dados respondem: na sua loja, as pessoas são mesmo diferentes umas das outras?

## O teste que vale

Acertar o passado não prova que alguém **compraria mais**. Talvez a pessoa fosse levar o limão de qualquer jeito. Divida os clientes em dois grupos por sorteio e compare as vendas. Quantas pessoas são necessárias?

```py quantos.py
import math
def por_grupo(base, ganho):       # 95% de confiança, 80% de chance de perceber
    novo = base * (1 + ganho); meio = (base + novo) / 2
    return math.ceil((1.96 * math.sqrt(2 * meio * (1 - meio)) + .84 * math.sqrt(base * (1 - base) + novo * (1 - novo))) ** 2 / (novo - base) ** 2)
for ganho in (.50, .20, .05):
    print(f"de 3% para {3 * (1 + ganho):.2f}% de compra: {por_grupo(.03, ganho):>7} pessoas em cada grupo")
```

O resultado:

```text saída
de 3% para 4.50% de compra:    2515 pessoas em cada grupo
de 3% para 3.60% de compra:   13898 pessoas em cada grupo
de 3% para 3.15% de compra:  207703 pessoas em cada grupo
```

Loja com 5 mil visitantes por mês não consegue enxergar um ganho de 5%. Ela pode até tê-lo, e nunca vai saber. Nesse caso, a discussão do modelo é prematura.

## Os custos, sem esquecer nenhum

**O que entra na conta**

```arvore
personalize
  campanha # mínimo de pedidos por segundo, ligada o mês todo
  treino # por hora, a cada nova versão
  dados # por GB importado e eventos
  equipe # enviar eventos, filtros, acompanhar
  espera # região fora do Brasil
```

Compare com a **margem** do que vendeu a mais, e não com o valor da venda. Mil reais a mais de mercadoria, com 20% de margem, pagam duzentos de serviço.

## A decisão

```ramos
Qual caminho?
Menos de mil interações -> mais vendidos e escolha à mão
Catálogo pequeno, visita rara -> SELECT de quem levou também levou
Cinquenta mil interações, gente voltando -> teste o Personalize contra o SELECT
Catálogo que muda todo dia, texto rico -> busca por vetores com a descrição
Recomendação é o coração do negócio -> modelo próprio, com equipe
```

A busca por [vetores](/conceitos/busca-vetorial-no-opensearch-service) merece atenção: recomenda produto **novo**, sem nenhuma venda, pela semelhança da descrição.

> [!atencao] O ganho que era Natal
>
> Ligaram a recomendação em dezembro, as vendas subiram 40%, e o modelo levou a fama. Era dezembro. Sem um grupo que **não** recebe a recomendação ao mesmo tempo, não há como saber. Deixe sempre 5% dos clientes na lista simples, mesmo depois de aprovado.
