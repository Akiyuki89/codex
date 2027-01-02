> [!definicao]
>
> O **Amazon Personalize** cria **recomendações**: "para você", "quem levou isto também levou", "em alta". Você entrega o histórico de cliques e compras, escolhe uma **receita** pronta e recebe uma API que devolve uma lista de produtos para cada pessoa.

> [!analogia] O feirante que lembra
>
> O feirante bom não pergunta "o que vai hoje?". Diz: "a manga que o senhor gosta chegou, e quem leva manga está levando este limão". Ele não estudou estatística. **Lembra** de quem levou o quê, na feira toda, há anos. Para o freguês novo, sem lembrança nenhuma, oferece o que está saindo mais.

```animacao
feirante-que-lembra-aws
```

## A ideia, com uma tabela

"Quem levou também levou" nasce de contar pares. Mas contar só não resolve: a sacola aparece com tudo.

```py pares.py
import math
from collections import Counter
from itertools import combinations
compras = [{"manga", "limão", "sacola"}, {"manga", "limão", "sacola"}, {"manga", "limão"}, {"manga", "sacola"},
           {"pão", "queijo", "sacola"}, {"pão", "queijo", "sacola"}, {"pão", "sacola"}, {"queijo", "sacola"}]

sozinho = Counter(i for c in compras for i in c)
juntos = Counter(frozenset(p) for c in compras for p in combinations(c, 2))

def parecidos(item, conta):
    outros = [(conta(item, o), o) for o in sozinho if o != item and juntos[frozenset((item, o))]]
    return ", ".join(f"{o} {n:.2f}" for n, o in sorted(outros, reverse=True))

print("só contando:          ", parecidos("manga", lambda a, b: juntos[frozenset((a, b))]))
print("descontando a fama:   ", parecidos("manga", lambda a, b: juntos[frozenset((a, b))] / math.sqrt(sozinho[a] * sozinho[b])))
```

O resultado:

```text saída
só contando:           sacola 3.00, limão 3.00
descontando a fama:    limão 0.87, sacola 0.57
```

Na primeira conta, limão e sacola empatam. Na segunda, o limão ganha: a sacola acompanha **qualquer** compra. Os modelos do Personalize vão bem além disso e levam em conta a **ordem**: quem viu fralda ontem e mamadeira hoje.

## O que entregar

Três arquivos, e só o primeiro é obrigatório:

| Conjunto | Exemplo |
|---|---|
| Interações | pessoa, produto, hora, tipo (viu, comprou) |
| Itens | produto, categoria, preço, data de chegada |
| Pessoas | pessoa, bairro, tipo de assinatura |

```csv interacoes.csv
USER_ID,ITEM_ID,TIMESTAMP,EVENT_TYPE
u-318,manga,1796144400,comprou
u-318,limao,1796230800,viu
u-77,pao,1796148000,comprou
```

O mínimo aceito é de **1.000 interações**, com ao menos 25 pessoas que tenham duas ou mais. O recomendado é bem maior: 50 mil interações de mil pessoas. Um conferente simples evita a recusa:

```py conferir.py
import random
from collections import Counter
random.seed(1)
linhas = [(f"u-{int(random.expovariate(1 / 120))}", f"p-{random.randrange(60)}") for _ in range(1500)]
por_pessoa = Counter(u for u, _ in linhas)
frequentes = sum(n >= 2 for n in por_pessoa.values())
print(f"interações: {len(linhas)} (mínimo 1000, bom 50000)")
print(f"pessoas com duas ou mais: {frequentes} (mínimo 25, bom 1000)")
```

O resultado:

```text saída
interações: 1500 (mínimo 1000, bom 50000)
pessoas com duas ou mais: 265 (mínimo 25, bom 1000)
```

Passa no mínimo e está longe do recomendado. Dá para criar; não espere boas recomendações.

Não mande nome, e-mail nem CPF. Um **código** que só você sabe a quem pertence basta para o serviço.

## As receitas

```ramos
Onde a lista vai aparecer?
Na página inicial, para cada um -> User-Personalization-v2
Na página do produto -> Similar-Items
Ordenar uma busca para aquela pessoa -> Personalized-Ranking-v2
O que está subindo agora -> Trending-Now
Quem receberia bem este e-mail -> Item-Affinity
```

Para loja e para vídeo, há pacotes já ajustados, os *recommenders*, com nomes de caso de uso.

## O caminho até a tela

**Do arquivo à recomendação**

```fluxo
Conjunto | grupo de dados, formato e importação do S3
Solução | receita escolhida, o serviço treina
Campanha | a versão treinada vira uma API
Eventos | cada clique novo entra na hora
Pedido | GetRecommendations devolve os códigos
```

```py pedir.py
import boto3
p = boto3.client("personalize-runtime", region_name="us-east-1")
r = p.get_recommendations(
    campaignArn="arn:aws:personalize:us-east-1:123456789012:campaign/quitanda-inicio",
    userId="u-318", numResults=10,
    filterArn="arn:aws:personalize:us-east-1:123456789012:filter/so-em-estoque",
)
print([i["itemId"] for i in r["itemList"]], r["recommendationId"])
```

(Não executado.) Guarde o `recommendationId` e mande junto quando a pessoa clicar: é como se sabe que a recomendação funcionou. E o **filtro** importa muito: nada pior que oferecer o que acabou ou o que ela comprou ontem.

Para o lote de e-mails da semana, use o modo em lote, sem campanha ligada.

## Região, preço e privacidade

Sem São Paulo na lista, o histórico vai para outra região, e a ida e volta soma tempo à página. Peça as recomendações **depois** de mostrar o resto da tela, ou guarde-as por alguns minutos.

A campanha cobra por um **mínimo de pedidos por segundo**, mesmo parada. O valor padrão é 1; deixe assim e acompanhe. Some o preço de importar e de treinar, na página do serviço.

Diga na política de privacidade que há recomendação personalizada, e ofereça como desligar. Evite inferir coisa íntima: remédio, gravidez, religião.

> [!atencao] A lista que só mostra o que já vende
>
> O modelo recomenda o popular, o popular vende mais, e o treino seguinte aprende que o popular é bom. O produto novo nunca aparece. As receitas de personalização reservam uma parte da lista para **explorar** itens novos. Não zere esse ajuste para "melhorar o número" do mês.
