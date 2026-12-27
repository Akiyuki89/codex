> [!definicao]
>
> Um **grafo** é um desenho de pontos e linhas. No RAG, os pontos são **entidades** (serviço, equipe, banco) e as linhas são **relações** (“usa”, “cuida de”). A busca acha um ponto e **caminha pelas linhas**.

> [!analogia] A árvore da família
>
> “Quem são os primos da Bia?” Ninguém escreveu essa lista. Uma certidão diz que o Davi é pai da Bia. Outra diz que a Nair é mãe do Davi e da Rosa. Uma terceira diz que o Caio é filho da Rosa. **Subindo e descendo** pelas certidões, você chega ao Caio. E, se alguém duvidar, você mostra as três folhas.

```animacao
arvore-da-familia-ml
```

## A pergunta que a busca comum não alcança

“Se o banco Jaci parar, que equipes eu aviso?” Cada pedaço da resposta mora em um documento:

```py grafo.py
from vetores import Codificador  # de "codificar textos em lote"

docs = {
    "d1": "O serviço Checkout depende do serviço Pagamentos.",
    "d2": "O serviço pagamentos depende do banco Jaci.",
    "d3": "O serviço svc-relatorios depende do banco Jaci.",
    "d4": "A equipe Caju cuida do serviço Pagamentos.",
    "d5": "A equipe Umbu cuida do serviço Relatórios.",
    "d6": "A equipe Pitanga cuida do serviço Checkout.",
    "d7": "A equipe Ingá reserva a sala Jaci.",
}
cod, ids = Codificador("e5"), list(docs)
notas = (
    cod(list(docs.values()))
    @ cod(["Se o banco Jaci parar, que equipes eu aviso?"], pergunta=True)[0]
)
for i in (-notas).argsort()[:3]:
    print(ids[i], docs[ids[i]])
```

```text
d3 O serviço svc-relatorios depende do banco Jaci.
d2 O serviço pagamentos depende do banco Jaci.
d7 A equipe Ingá reserva a sala Jaci.
```

A busca trouxe o que **se parece** com a pergunta. As frases que dizem quem cuida de cada serviço não falam do Jaci, e ficaram para trás.

## Entidades, relações e identidade

Primeiro, tirar de cada frase um trio: **de quem, que ligação, para quem**. Num sistema real, um modelo de linguagem faz isso. Aqui, as frases são certinhas, e uma expressão regular basta:

```py grafo.py
import re, unicodedata
FRASE = re.compile(r"^[OA] (\w+) (\S+) (depende d[oa]|cuida d[oa]|reserva a) (\w+) (\S+)\.$")
APELIDOS = {"svc-relatorios": "relatorios"}           # lista curta, revisada por gente

def identidade(tipo, nome):
    limpo = unicodedata.normalize("NFD", nome.lower()).encode("ascii", "ignore").decode()
    return tipo, APELIDOS.get(limpo, limpo)           # o tipo faz parte da identidade

arestas = []
for d, texto in docs.items():
    t1, n1, relacao, t2, n2 = FRASE.match(texto).groups()
    arestas.append((identidade(t1, n1), relacao.split()[0], identidade(t2, n2), d))
print(len({p for a, _, b, _ in arestas for p in (a, b)}), "entidades,", len(arestas), "relações")
print([p for a, _, b, _ in arestas for p in (a, b) if p[1] == "jaci"])
```

```text
9 entidades, 7 relações
[('banco', 'jaci'), ('banco', 'jaci'), ('sala', 'jaci')]
```

A **resolução de identidade** tem dois erros possíveis:

- **Deixar separado o que é igual.** “Pagamentos” e “pagamentos” viram dois pontos, e o caminho **quebra** no meio.
- **Juntar o que é diferente.** O banco Jaci e a **sala** Jaci viram um ponto só. Aí o grafo diz que a equipe Ingá, que só reservou uma sala, depende do banco. Por isso o tipo entra na chave.

O segundo erro é pior. O primeiro deixa a resposta incompleta. O segundo **inventa** uma ligação.

## Travessia limitada, com prova em cada linha

Agora, caminhar. Sem limite, o passeio visita tudo. Vamos seguir só certos **tipos** de ligação, e até um número de passos:

```py grafo.py
def quem_e_afetado(inicio, passos):
    caminho, borda, equipes = {inicio: []}, [inicio], {}
    for _ in range(passos):
        nova = []
        for alvo in borda:
            for a, relacao, b, d in arestas:  # contra a seta: quem depende do alvo?
                if b != alvo:
                    continue
                if relacao == "cuida":
                    equipes[a[1]] = caminho[alvo] + [d]
                elif relacao == "depende" and a not in caminho:
                    caminho[a] = caminho[alvo] + [d]
                    nova.append(a)
        borda = nova
    return equipes

for passos in (1, 2, 3):
    print(passos, "passo(s):", quem_e_afetado(("banco", "jaci"), passos))
```

```text
1 passo(s): {}
2 passo(s): {'caju': ['d2', 'd4'], 'umbu': ['d3', 'd5']}
3 passo(s): {'caju': ['d2', 'd4'], 'umbu': ['d3', 'd5'], 'pitanga': ['d2', 'd1', 'd6']}
```

Cada equipe vem com a lista de documentos que **provam o caminho**. É isso que vai para o contexto e para a [citação](/conceitos/citacoes-e-fundamentacao). Uma linha sem documento é boato.

O limite importa por três motivos: custo, ruído e confiança. Se cada relação extraída está certa em 90% das vezes, um caminho de três passos está certo em cerca de 0,9 × 0,9 × 0,9, ou **73%**, se os erros forem independentes.

> [!nao] Acesso também vale nas linhas
>
> A relação herda a permissão do documento de onde saiu. Caminhar por uma linha que o usuário não pode ler [vaza informação](/conceitos/autorizacao-no-rag), mesmo sem mostrar o texto.

## E o GraphRAG?

O nome serve para qualquer RAG com grafo. É também o nome de um **projeto aberto da Microsoft**, que acrescenta uma ideia: agrupar os pontos muito ligados entre si, as **comunidades**, e escrever um **relatório** de cada grupo.

```py grafo.py
import networkx as nx
g = nx.Graph([(a, b) for a, _, b, _ in arestas])
for grupo in nx.community.louvain_communities(g, seed=0):
    print(sorted(" ".join(ponto) for ponto in grupo))
```

```text
['banco jaci', 'equipe umbu', 'serviço relatorios']
['equipe caju', 'equipe pitanga', 'serviço checkout', 'serviço pagamentos']
['equipe inga', 'sala jaci']
```

Usamos o algoritmo Louvain, que vem no NetworkX. O projeto usa um parente, o **Leiden hierárquico**, e pede os relatórios a um modelo de linguagem. Não o executamos aqui. Segundo a documentação, há modos de busca diferentes:

| Modo | Lê | Serve para |
| --- | --- | --- |
| *Basic* | Trechos, por vetor | Comparar com o RAG comum |
| *Local* | Vizinhança da entidade e trechos | “O que se liga ao Jaci?” |
| *Global* | Relatórios das comunidades | “Quais são os grandes temas?” |
| *DRIFT* | Busca local, com informação das comunidades | Pergunta sobre uma entidade que pede mais variedade |

O modo global lê muitos relatórios por pergunta, e a própria documentação avisa que ele gasta muito. E o índice chama o modelo para **cada trecho** do acervo, antes da primeira pergunta.

## Vale a pena?

- As perguntas falam de **ligação**: quem depende, quem aprovou, o que muda junto? Teste.
- Os documentos já têm **links**? [Segui-los](/conceitos/pratica-cruzar-documentos) dá boa parte do ganho, sem extrair nada.
- As ligações já estão num **banco relacional**? Uma consulta SQL é mais certa que um grafo extraído de texto.

> [!atencao] Montar o grafo porque é bonito
>
> Faça antes a lista das perguntas que falham hoje. Se elas são “qual o prazo?”, o grafo não ajuda em nada.
