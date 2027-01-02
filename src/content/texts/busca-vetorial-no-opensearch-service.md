> [!definicao]
>
> Na **busca vetorial**, cada texto vira uma lista de números, um **vetor**, que funciona como um endereço no mapa dos sentidos. "Quero algo para dor de garganta" cai perto de "mel com própolis", mesmo sem **nenhuma palavra** em comum. Procurar é achar os vizinhos.

> [!analogia] A feira organizada por assunto
>
> Na feira, as barracas de chá, mel e própolis ficam no mesmo canto. Quem chega rouco não precisa saber a palavra "própolis": vai ao **canto** e olha em volta. Ninguém percorre a feira toda. Às vezes a melhor barraca está logo depois da esquina e passa batida, e ainda assim a compra sai boa.

```animacao
feira-por-assunto-aws
```

## Medir a distância

Aqui os números foram dados à mão, com três notas por produto: quanto é **doce**, quanto lembra **saúde**, quanto é de **limpeza**. Um modelo de verdade cria centenas de números sozinho.

```py mapa.py
import math
produtos = {"mel com própolis": (.7, .9, 0), "bala de hortelã": (.9, .4, 0),
            "goiabada": (1, .1, 0), "sabão em barra": (0, .1, 1)}

def cosseno(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b))

pergunta = (.3, 1, 0)   # "algo para dor de garganta"
for nome, v in sorted(produtos.items(), key=lambda p: -cosseno(pergunta, p[1])):
    print(f"{cosseno(pergunta, v):.2f}  {nome}")
```

O resultado:

```text saída
0.93  mel com própolis
0.65  bala de hortelã
0.38  goiabada
0.10  sabão em barra
```

A conta é a [semelhança do cosseno](/conceitos/similaridade-do-cosseno): 1 é a mesma direção, 0 é nada a ver.

## Comparar com todos não escala

Com dez mil produtos, cada pergunta faria dez mil contas. O atalho é separar os itens em **bairros** antes e, na hora da pergunta, visitar só os mais próximos:

```py bairros.py
import math, random
random.seed(1)
D = 16
centros = [[random.gauss(0, 1) for _ in range(D)] for _ in range(60)]
itens = [[c + random.gauss(0, .7) for c in random.choice(centros)] for _ in range(10000)]
dist = math.dist

placas = random.sample(itens, 100)                 # cem itens viram placa de bairro
bairro = [[] for _ in placas]
for i, v in enumerate(itens):
    bairro[min(range(100), key=lambda b: dist(v, placas[b]))].append(i)

perguntas = [[c + random.gauss(0, .7) for c in random.choice(centros)] for _ in range(30)]
certo = [set(sorted(range(10000), key=lambda i: dist(q, itens[i]))[:10]) for q in perguntas]

print("bairros   contas por pergunta   acerto dos 10 melhores")
for visitar in (1, 3, 8, 100):
    contas = acertos = 0
    for q, c in zip(perguntas, certo):
        perto = sorted(range(100), key=lambda b: dist(q, placas[b]))[:visitar]
        olhados = [i for b in perto for i in bairro[b]]
        contas += 100 + len(olhados)
        acertos += len(c & set(sorted(olhados, key=lambda i: dist(q, itens[i]))[:10]))
    print(f"{visitar:>7}   {contas // 30:>19}   {acertos / 3:>21.0f}%")
```

O resultado:

```text saída
bairros   contas por pergunta   acerto dos 10 melhores
      1                   237                      62%
      3                   487                      88%
      8                  1149                      98%
    100                 10100                     100%
```

Esse é o acordo de toda busca vetorial grande: **olhar menos e errar um pouco**. O acerto tem nome, *recall*. O método que o OpenSearch mais usa, o **HNSW**, faz o atalho com uma rede de vizinhos em vez de bairros. Os dois estão em [HNSW e IVFFlat](/conceitos/hnsw-e-ivfflat).

## No serviço

```json vetores.json
{
  "settings": { "index.knn": true },
  "mappings": {
    "properties": {
      "nome":  { "type": "text", "analyzer": "portuguese" },
      "ativo": { "type": "boolean" },
      "sentido": {
        "type": "knn_vector", "dimension": 1024,
        "method": { "name": "hnsw", "engine": "faiss", "space_type": "cosinesimil" }
      }
    }
  }
}
```

(Pedido para o seu domínio, não executado aqui.) A `dimension` precisa bater com o modelo que gera os vetores: 1.024 é o padrão do Titan Text Embeddings V2. Trocou de modelo, recalcule **tudo**: endereços de dois mapas diferentes não se comparam.

Se não quiser cuidar dos vetores, o *enriquecimento semântico automático* do serviço os cria durante a gravação.

## Palavra e sentido juntos

A busca por sentido tropeça em código, sigla e nome próprio. "Parafuso M6" e "parafuso M8" são quase vizinhos no mapa, e o cliente só quer um. A **busca híbrida** faz as duas e junta as listas pela posição:

```py hibrida.py
palavra = ["parafuso M6", "chave M6", "porca M6"]
sentido = ["parafuso M8", "parafuso M6", "prego"]

notas = {}
for lista in (palavra, sentido):
    for lugar, item in enumerate(lista, 1):
        notas[item] = notas.get(item, 0) + 1 / (60 + lugar)
for item, nota in sorted(notas.items(), key=lambda p: -p[1]):
    print(f"{nota:.4f}  {item}")
```

O resultado:

```text saída
0.0325  parafuso M6
0.0164  parafuso M8
0.0161  chave M6
0.0159  porca M6
0.0159  prego
```

Quem apareceu nas duas listas venceu. Essa soma por posição se chama *RRF*.

## Onde guardar os vetores na AWS

| Lugar | Combina com |
|---|---|
| [S3 Vectors](/conceitos/s3-vectors) | muitos vetores, poucas perguntas por segundo |
| OpenSearch | muita pergunta ao mesmo tempo, filtros, busca híbrida |
| OpenSearch com motor `s3vector` | continuar com a API e guardar os vetores no S3 |
| PostgreSQL com `pgvector` | o dado já mora lá e cabe na máquina |

Um milhão de vetores com 1.024 números de 4 bytes dá cerca de 4 GB. No S3 Vectors, gravar uma vez e guardar por um mês:

```text Só gravar e guardar
S3 Vectors, gravar   4 GB  US$      1,40
S3 Vectors, guardar  4 GB  US$      0,44
----------------------------------------
Total do mês               US$      1,84
```

As perguntas são cobradas à parte, e o preço está na página do S3. No OpenSearch, a conta é de máquina ligada: o HNSW pede os vetores **na memória**. Para gastar menos, há a busca em disco e a [quantização](/conceitos/quantizacao-de-vetores).

> [!atencao] Sempre vem resposta
>
> Busca por palavra pode voltar vazia. A vetorial **sempre** devolve os dez mais próximos, mesmo que o mais próximo esteja longe. Quem pergunta por pneu na quitanda recebe goiabada com cara de certeza. Defina uma nota mínima medida com perguntas suas e mostre "não encontramos" abaixo dela.
