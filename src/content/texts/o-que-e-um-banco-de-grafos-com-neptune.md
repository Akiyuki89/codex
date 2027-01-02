> [!definicao]
>
> Um **banco de grafos** guarda **pontos** (pessoas, produtos, contas) e **ligações** entre eles (comprou, conhece, mora com). Ele é bom em perguntas que **caminham**: "quem comprou o mesmo que a Ana, e o que mais levou?". O da AWS se chama **Amazon Neptune**.

> [!analogia] A árvore genealógica
>
> Numa pilha de certidões, descobrir o primo de segundo grau é um trabalho de horas: acha-se a mãe, depois a mãe dela, depois os irmãos… Na **árvore genealógica** pendurada na parede, põe-se o dedo em um nome e se **segue o risco**. A informação é a mesma. O que mudou foi ter as ligações já desenhadas.

```animacao
arvore-genealogica-aws
```

## Pontos, ligações e etiquetas

```text a quitanda em grafo
(Ana)   ──COMPROU──▶ (manga)
(Bento) ──COMPROU──▶ (manga)
(Bento) ──COMPROU──▶ (queijo)
```

| Palavra | O que é | Exemplo |
|---|---|---|
| Nó (*node*) | o ponto | Ana, manga |
| Aresta (*edge*) | a ligação, que tem direção | COMPROU |
| Etiqueta (*label*) | o tipo do ponto | Cliente, Produto |
| Propriedade | um dado no ponto ou na ligação | preço, data |

Se a ideia é nova, comece por [o que é um grafo](/conceitos/o-que-e-um-grafo).

## "Quem levou isto também levou"

A pergunta em **openCypher**, uma das línguas do Neptune, parece um desenho:

```text recomendação em openCypher
MATCH (a:Cliente {nome: 'Ana'})-[:COMPROU]->(p)<-[:COMPROU]-(outro)-[:COMPROU]->(s)
WHERE NOT (a)-[:COMPROU]->(s)
RETURN s.nome AS sugestao, count(DISTINCT outro) AS pessoas
ORDER BY pessoas DESC
```

Leia como um caminho: da Ana, vá ao que ela comprou; dali, **volte** para quem mais comprou; desses, siga para o que eles levaram. Tire o que a Ana já tem.

Não há Neptune no laboratório desta trilha. Para ver a resposta, o mesmo passeio, com a biblioteca `networkx`, do Python:

```py sugestoes.py
import networkx as nx
from collections import defaultdict

g = nx.DiGraph()
g.add_edges_from([
    ("Ana", "manga"), ("Ana", "uva"),
    ("Bento", "manga"), ("Bento", "queijo"),
    ("Carla", "uva"), ("Carla", "queijo"), ("Carla", "pão"),
    ("Davi", "alface"), ("Davi", "pão"),
], tipo="COMPROU")

pessoas = defaultdict(set)
for produto in g.successors("Ana"):                 # o que a Ana comprou
    for outro in g.predecessors(produto):           # quem mais comprou
        for sugestao in g.successors(outro):        # o que eles levaram
            if outro != "Ana" and not g.has_edge("Ana", sugestao):
                pessoas[sugestao].add(outro)

for s, quem in sorted(pessoas.items(), key=lambda x: -len(x[1])):
    print(f"{s:8} {len(quem)} pessoa(s): {', '.join(sorted(quem))}")
```

O resultado:

```text saída
queijo   2 pessoa(s): Bento, Carla
pão      1 pessoa(s): Carla
```

O queijo vem primeiro, porque dois caminhos diferentes chegam nele. O Davi nem foi visitado: nada o liga à Ana. Esse é o ponto: o trabalho depende do **tamanho da vizinhança**, e não do tamanho do banco.

## Três línguas

| Língua | Jeito | Use quando |
|---|---|---|
| **openCypher** | um desenho do caminho | você está começando |
| **Gremlin** | uma sequência de passos no código | prefere montar a consulta no programa |
| **SPARQL** | frases de três partes, do padrão RDF | troca dados com catálogos públicos |

openCypher e Gremlin enxergam os **mesmos** dados. SPARQL trabalha com outro formato, separado.

## Como ele é por dentro

O Neptune parece um primo do [Aurora](/conceitos/como-o-aurora-guarda-os-dados):

- os dados ficam em seis cópias, em três zonas, num volume que cresce sozinho até 128 TiB;
- um servidor grava, e até **15 réplicas** só leem;
- há [volta no tempo](/conceitos/backups-e-restauracao-no-rds) e fotos;
- ele vive na rede privada. Não existe endereço público por padrão.

Há também o **Neptune Analytics**, outro produto. Ele carrega o grafo inteiro na memória e roda algoritmos prontos, como achar os pontos mais influentes ou os grupos. Serve para analisar, e não para o site do dia a dia.

## Criar

```bash
aws neptune create-db-cluster --db-cluster-identifier quitanda-grafo \
  --engine neptune \
  --serverless-v2-scaling-configuration MinCapacity=1,MaxCapacity=8 \
  --query 'DBCluster.[DBClusterIdentifier,Engine,Port]'
```

```json saída
[
    "quitanda-grafo",
    "neptune",
    8182
]
```

Essa é a resposta de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que só anota o pedido. Na sua conta ainda falta criar uma instância do tipo `db.serverless` dentro do cluster.

A capacidade é medida em **NCU**, cada uma com cerca de 2 GB de memória. O mínimo é **1**: ele diminui, mas **não desliga**. Fica cobrando de madrugada também. Os valores estão na [página de preços](https://aws.amazon.com/neptune/pricing/).

> [!atencao] Grafo não é sinônimo de "dados ligados"
>
> Toda loja tem dados ligados: cliente, pedido, produto. Um banco relacional faz isso muito bem, com chaves e `JOIN`. O grafo compensa quando a pergunta tem **muitos passos**, ou um número de passos que você não sabe antes. O [próximo artigo](/conceitos/quando-usar-grafos-com-neptune) mede essa fronteira.
