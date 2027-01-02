> [!definicao]
>
> O **Amazon OpenSearch Service** roda para você o **OpenSearch**, um programa de código aberto feito para **procurar palavras em muitos textos** e devolver primeiro o que mais interessa. É o motor por trás da caixinha de busca de muita loja.

> [!analogia] O índice no fim do livro de receitas
>
> Para achar "cebola" num livro de 400 páginas, ninguém lê as 400. Vai ao **índice do fim**: "cebola: 12, 48, 301". Alguém leu o livro inteiro **uma vez**, antes, e anotou as páginas. Procurar virou olhar uma linha. E a página 48, que fala de cebola o tempo todo, vale mais que a 301, que a cita de passagem.

```animacao
indice-do-livro-de-receitas-aws
```

## Por que o banco não dá conta

`WHERE nome LIKE '%pao%'` tem três problemas: lê a tabela inteira, não acha "pão" nem "pães", e devolve tudo **sem ordem de importância**. A busca de texto ataca os três com duas peças.

## Peça 1: o analisador

Antes de guardar, o texto passa por uma limpeza. A pergunta do cliente passa pela **mesma** limpeza.

```py buscador.py
import math, re, unicodedata
from collections import Counter, defaultdict

VAZIAS = {"de", "da", "do", "com", "e", "o", "a", "para", "em"}

def analisar(texto):
    sem_acento = "".join(c for c in unicodedata.normalize("NFD", texto.lower())
                         if unicodedata.category(c) != "Mn")
    saida = []
    for p in re.findall(r"[a-z0-9]+", sem_acento):
        if p in VAZIAS: continue
        for fim, troca in (("aes", "ao"), ("oes", "ao"), ("s", "")):
            if p.endswith(fim) and len(p) > 3:
                p = p[:-len(fim)] + troca
                break
        saida.append(p)
    return saida

produtos = {1: "Pão de queijo congelado", 2: "Pães integrais com castanhas",
            3: "Queijo minas", 4: "Farinha para pão e bolo de pão de ló",
            5: "Limões da horta"}

indice = defaultdict(dict)
for n, texto in produtos.items():
    for palavra, vezes in Counter(analisar(texto)).items():
        indice[palavra][n] = vezes

def buscar(pergunta, k1=1.2, b=0.75):
    tamanho = {n: len(analisar(t)) for n, t in produtos.items()}
    media = sum(tamanho.values()) / len(tamanho)
    notas = Counter()
    for palavra in analisar(pergunta):
        onde = indice.get(palavra, {})
        raridade = math.log(1 + (len(produtos) - len(onde) + .5) / (len(onde) + .5))
        for n, tf in onde.items():
            notas[n] += raridade * tf * (k1 + 1) / (tf + k1 * (1 - b + b * tamanho[n] / media))
    return notas.most_common()
```

```text O que sobra de cada texto
Pães integrais com castanhas   ['pao', 'integrai', 'castanha']
Limões da horta                ['limao', 'horta']
```

"Integrai" não é palavra, e mostra o limite da nossa regra: quem buscar "integral" não acha "integrais". O OpenSearch traz analisadores prontos por idioma, com regras bem melhores. O nosso se chama `portuguese`.

## Peça 2: o índice invertido e a nota

```text Uma linha do índice, e duas buscas
pao    -> {1: 1, 2: 1, 4: 2}
queijo -> {1: 1, 3: 1}

PAO
  0.62  Farinha para pão e bolo de pão de ló
  0.54  Pão de queijo congelado
  0.54  Pães integrais com castanhas

pão de queijo
  1.41  Pão de queijo congelado
  1.01  Queijo minas
  0.62  Farinha para pão e bolo de pão de ló
  0.54  Pães integrais com castanhas
```

Quem digitou "PAO" achou "Pães". Em "pão de queijo", o produto com **as duas** palavras ficou em cima. A conta da nota é o [BM25](/conceitos/bag-of-words-tf-idf-e-bm25), a mesma que o OpenSearch usa: palavra rara vale mais, repetição ajuda cada vez menos e texto comprido perde pontos.

## No serviço de verdade

Você conversa por HTTP, com JSON. Pedidos para o seu domínio (não executados aqui):

```json indice.json
{
  "mappings": {
    "properties": {
      "nome":      { "type": "text", "analyzer": "portuguese" },
      "categoria": { "type": "keyword" },
      "preco":     { "type": "scaled_float", "scaling_factor": 100 }
    }
  }
}
```

```json busca.json
{
  "query": {
    "bool": {
      "must":   { "match": { "nome": { "query": "pao de quejo", "fuzziness": "AUTO" } } },
      "filter": [{ "term": { "categoria": "padaria" } }, { "range": { "preco": { "lte": 30 } } }]
    }
  },
  "aggs": { "por_categoria": { "terms": { "field": "categoria" } } }
}
```

- **`text`** passa pelo analisador; **`keyword`** é guardado inteiro, para filtro exato.
- **`fuzziness`** perdoa erro de digitação.
- **`filter`** não dá nota, só corta. Ponha ali tudo que é sim ou não.
- **`aggs`** conta por grupo: são os "Padaria (12)" da lateral da loja.

## Domínio ou Serverless

| | Domínio | Serverless |
|---|---|---|
| Você escolhe | máquinas, discos, versão | mínimo e máximo de OCUs |
| Cobrança | por hora de máquina, parada ou não | por OCU-hora e por dado guardado |
| Parado | paga igual | vai a zero, com mínimo 0 |
| Plugins próprios | sim | não |
| Entre regiões | sim | não |

Uma **OCU** é um pedaço de máquina com 6 GiB de memória. As coleções novas do Serverless (*NextGen*) podem ter mínimo zero, e a primeira busca depois do silêncio demora mais. As antigas, chamadas de *Classic*, seguem outras regras. Em dezembro de 2026, o domínio aceita até o OpenSearch 3.9. Versões de 2.3 a 2.9 já pagam taxa de **suporte estendido**. Os preços estão na página do serviço.

## Como os dados chegam lá

**O caminho de um produto**

```fluxo
Cadastro | a loja grava no banco, que é o oficial
Aviso | a mudança sai por um stream ou fila
Cópia | uma função escreve no OpenSearch
Busca | a loja procura lá e pega só os códigos
```

Do DynamoDB, do RDS e do Aurora, o *OpenSearch Ingestion* faz esse transporte sem você programar. A novidade leva de um a alguns segundos para aparecer na busca.

## Quando não usar

Loja com três mil produtos: a busca de texto do próprio PostgreSQL resolve sem outro servidor para cuidar. O OpenSearch entra com muitos textos, filtros combinados ou muita gente procurando ao mesmo tempo.

> [!atencao] Usar o índice como banco
>
> A busca funciona tão bem que alguém passa a gravar o produto **só** lá. Um dia é preciso trocar o analisador, e isso exige recriar o índice a partir do original, que não existe. Trate o OpenSearch como cópia descartável e mantenha pronto o programa que o enche do zero.
