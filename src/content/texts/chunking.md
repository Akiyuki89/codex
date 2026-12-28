> [!definicao]
>
> ***Chunking*** é cortar um documento em pedaços, os ***chunks***. O pedaço é a unidade que o sistema **busca** e **entrega**. Grande demais, vem com assunto sobrando. Pequeno demais, chega sem o que o explica.

> [!analogia] Recortar um gibi
>
> Você quer colar os quadrinhos na parede. Se cortar com a régua, **de dez em dez centímetros**, algum balão sai pela metade: “Cuidado, atrás de vo”. Se cortar pela **linha preta** entre os quadrinhos, cada pedaço conta uma cena. Dá mais trabalho, porque você precisa **olhar** a página antes de usar a tesoura.

```animacao
recortar-o-gibi-ml
```

## Janelas fixas por token

**Token** é o pedacinho de texto que o modelo enxerga, em geral um pedaço de palavra. A janela fixa conta tokens e corta sempre no mesmo número. É a régua do gibi.

```py cortar.py
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

tok = Tokenizer.from_file(hf_hub_download("intfloat/multilingual-e5-small", "tokenizer.json",
                          revision="614241f622f53c4eeff9890bdc4f31cfecc418b3"))
tok.no_truncation()

texto = """## Troca
A troca vale por 7 dias. Leve o recibo.

## Reembolso
O pedido é feito em até 30 dias. O valor volta pelo mesmo meio.

Compras no Pix voltam no mesmo dia."""

def janela(texto, tamanho):
    pos = tok.encode(texto, add_special_tokens=False).offsets     # onde cada token começa e acaba
    return [texto[pos[a][0]:pos[min(a + tamanho, len(pos)) - 1][1]]
            for a in range(0, len(pos), tamanho)]

for p in janela(texto, 18): print(repr(p))
```

```text
'## Troca\nA troca vale por 7 dias. Leve o recibo.\n\n## Re'
'embolso\nO pedido é feito em até 30 dias. O valor volta pelo mesmo meio'
'.\n\nCompras no Pix voltam no mesmo dia.'
```

O corte não respeita nada: começa uma seção no fim de um pedaço e termina no outro. A vantagem é a previsão. Você sabe quantos pedaços vai ter e que nenhum passa do limite do modelo.

## Divisão recursiva por seção e parágrafo

A ideia é ter uma lista de **cortes preferidos**, do melhor para o pior. Tenta-se o primeiro. O pedaço ainda ficou grande? Tenta-se o seguinte, **só naquele pedaço**.

```py cortar.py
import re
CORTES = [r"\n(?=## )", r"\n\n", r"(?<=[.!?])\s", r"\s"]       # seção, parágrafo, frase, palavra

def quantos(t): return len(tok.encode(t, add_special_tokens=False).ids)

def recursiva(texto, limite, nivel=0):
    if quantos(texto) <= limite or nivel == len(CORTES):
        return [texto.strip()]
    saida, atual = [], ""
    for parte in re.split(CORTES[nivel], texto):
        junto = (atual + "\n" + parte).strip() if atual else parte
        if quantos(junto) <= limite and nivel > 0: atual = junto       # junta vizinhos pequenos
        else:
            if atual: saida.append(atual)
            atual = parte
    saida.append(atual)
    return [p for s in saida for p in recursiva(s, limite, nivel + 1)] if any(
        quantos(s) > limite for s in saida) else [s.strip() for s in saida]

for p in recursiva(texto, 24): print(quantos(p), repr(p))
```

```text
16 '## Troca\nA troca vale por 7 dias. Leve o recibo.'
21 '## Reembolso\nO pedido é feito em até 30 dias. O valor volta pelo mesmo meio.'
9 'Compras no Pix voltam no mesmo dia.'
```

Cada pedaço agora tem frases inteiras. O tamanho varia, e tudo bem: ele é um **teto**, não uma meta. Bibliotecas de RAG trazem versões prontas disso, com o nome de *recursive splitter*.

## Fronteiras semânticas e o custo delas

E quando o texto não tem título nem parágrafo, como a transcrição de uma conversa? Dá para comparar **cada frase com a seguinte**. Onde a semelhança cai, o assunto mudou, e ali vai o corte. A semelhança vem de um modelo de [embedding](/conceitos/embeddings). O `Codificador` mora no arquivo `vetores.py`, explicado em [codificar textos em lote](/conceitos/codificar-textos-em-lote).

```py cortar.py
import numpy as np
from vetores import Codificador

frases = ["O campeonato começa às nove da manhã.", "Cada partida dura quarenta minutos.",
          "São no máximo trinta jogadores por rodada.", "O campeão da rodada leva um troféu.",
          "O frete é calculado pelo peso do pacote.", "Encomendas leves vão pelo correio comum.",
          "A entrega na serra demora um dia a mais.", "O motoboy só atende o centro da cidade."]
v = Codificador("minilm")(frases)

vizinhas = [round(float(v[i] @ v[i + 1]), 2) for i in range(len(v) - 1)]
print("cada frase com a seguinte:", vizinhas)
print("menor valor depois de:", frases[int(np.argmin(vizinhas))])
```

```text
cada frase com a seguinte: [0.14, 0.58, 0.22, 0.04, 0.15, 0.24, -0.05]
menor valor depois de: A entrega na serra demora um dia a mais.
```

Errou. O assunto muda no **frete**, e o menor valor caiu entre duas frases de entrega. Uma frase curta carrega pouca informação, e o número oscila. Melhor perguntar pelo **grupo**: em que ponto os dois lados ficam mais unidos por dentro?

```py cortar.py
def uniao(grupo):                       # cresce quando os vetores apontam para o mesmo lado
    return np.linalg.norm(grupo.sum(axis=0)) ** 2 / len(grupo)

notas = [uniao(v[:k]) + uniao(v[k:]) for k in range(1, len(v))]
k = int(np.argmax(notas)) + 1
print("cortar entre:", frases[k - 1], "//", frases[k])
print("vetores calculados só para decidir:", len(v))
```

```text
cortar entre: O campeão da rodada leva um troféu. // O frete é calculado pelo peso do pacote.
vetores calculados só para decidir: 8
```

Agora sim. Com frases ambíguas, até o grupo erra por uma ou duas posições. E fica a conta: foram 8 vetores antes de indexar qualquer coisa. Um manual de 20 mil frases pede 20 mil, e cada mudança no texto repete parte do trabalho.

## Qual usar

| Texto | Comece por |
| --- | --- |
| Tem títulos e parágrafos | **Recursiva**, com a seção como primeiro corte |
| Linhas soltas, registros, texto sem estrutura | **Janela fixa**, com alguma sobreposição |
| Longo, corrido, sem marcas, com vários assuntos | Teste a **semântica** contra a janela |

> [!sim] Leia trinta pedaços
>
> Sorteie trinta, imprima e leia. Se você não entende o pedaço sozinho, a busca também não vai entender.

> [!nao] Contar letras no lugar de tokens
>
> O limite do modelo é em tokens. Em português, uma palavra comprida pode virar três ou quatro, e o fim do pedaço é cortado **sem aviso**.

> [!atencao] A semântica nem sempre vence
>
> Ela parece mais inteligente, e em muitos acervos com bons títulos empata com o corte por seção, que sai de graça. Só troque depois de [medir](/conceitos/pratica-tamanho-do-chunk).
