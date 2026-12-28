> [!definicao]
>
> Um modelo **multimodal** trabalha com mais de um tipo de dado, como **imagem e texto**. O jeito mais usado de juntar os dois é ensinar duas redes a escrever no **mesmo mapa**: a foto de um cachorro e a frase “um cachorro” caem no mesmo canto.

> [!analogia] O jogo da memória
>
> Num baralho, metade das cartas tem **fotos**, e a outra metade tem **frases**. Espalhe oito pares na mesa. Para acertar, cada foto precisa achar a **sua** frase no meio das oito. No começo é chute. Depois de mil mesas, você passa a olhar a foto e já **imaginar a frase**, inclusive de fotos que nunca viu.

```animacao
jogo-da-memoria-ml
```

## Codificar os dois lados

São duas redes. O **encoder de imagem** (uma [CNN ou um ViT](/conceitos/cnn-resnet-e-vision-transformer)) devolve um vetor. O **encoder de texto** (um Transformer) devolve outro, do **mesmo tamanho**. A semelhança é o [cosseno](/conceitos/vetores-e-distancias) entre os dois.

```text
foto     → encoder de imagem → [0,8  0,1  …]  ┐
                                              ├→ cosseno → parecem?
legenda  → encoder de texto  → [0,7  0,2  …]  ┘
```

Como os vetores se calculam **separados**, dá para guardar os de um milhão de fotos e, na hora da busca, codificar só a frase. É a ideia do [bi-encoder](/conceitos/bi-encoder-e-cross-encoder).

## O treino no estilo CLIP

O **CLIP**, publicado pela OpenAI em 2021, treinou essas duas redes com centenas de milhões de pares da internet. A regra é a do jogo da memória. Em cada lote, monte a tabela de todas as fotos contra todas as frases. A **diagonal** é o par certo:

```py clip.py
import torch
from torch.nn import functional as F

fotos = F.normalize(torch.tensor([[1.0, 0.1, 0.0], [0.1, 1.0, 0.2], [0.0, 0.3, 1.0]]), dim=1)
frases = F.normalize(torch.tensor([[0.9, 0.2, 0.1], [0.2, 0.8, 0.1], [0.3, 0.9, 0.4]]), dim=1)

tabela = fotos @ frases.T
print("linhas = fotos (gato, bola, barco), colunas = frases:\n", tabela.round(decimals=2))

certo = torch.arange(3)
for temperatura in (1.0, 0.07):
    por_foto, por_frase = F.cross_entropy(tabela / temperatura, certo), F.cross_entropy(
        tabela.T / temperatura, certo
    )
    print(
        f"temperatura {temperatura}: foto→frase {por_foto:.2f} | frase→foto {por_frase:.2f} | perda {(por_foto + por_frase) / 2:.2f}"
    )
```

```text
linhas = fotos (gato, bola, barco), colunas = frases:
 tensor([[0.9900, 0.3400, 0.3800],
        [0.3300, 0.9900, 0.9600],
        [0.1700, 0.3900, 0.6200]])
temperatura 1.0: foto→frase 0.84 | frase→foto 0.85 | perda 0.85
temperatura 0.07: foto→frase 0.18 | frase→foto 1.59 | perda 0.89
```

- A perda é cobrada nas **duas direções**: cada foto escolhe a frase, e cada frase escolhe a foto.
- As outras frases do lote são os exemplos errados, de graça. Lote maior, jogo mais difícil, aprendizado melhor.
- A **temperatura** aumenta o contraste. Com 0,07, uma confusão pequena custa caro. Aqui, a frase do barco está perto demais da bola, e a perda mostra isso.

O detalhe está em [aprendizado contrastivo](/conceitos/aprendizado-contrastivo).

## Classificar sem treinar de novo

Com o mapa pronto, escreva as classes em frases e veja qual fica mais perto da foto. É a classificação **zero-shot**:

```py clip.py
classes = ["foto de um gato", "foto de uma bola", "foto de um barco"]
nova = F.normalize(torch.tensor([0.15, 0.9, 0.1]), dim=0)            # vetor de uma foto nunca vista
chances = (nova @ frases.T / 0.07).softmax(0)
for c, p in zip(classes, chances): print(f"{c:<18}{p:.2f}")
```

```text
foto de um gato   0.00
foto de uma bola  0.67
foto de um barco  0.33
```

O barco ainda levou um terço, por causa daquela frase mal posicionada. Para acrescentar uma classe, escreva outra frase. Mas a chance só compara **as opções dadas**: diante de uma foto de avião, uma das três ainda ganharia.

## Atenção cruzada: a palavra olha a imagem

Um vetor por foto serve para buscar. Para **responder** “de que cor é a bola à esquerda?”, ele é resumido demais. A saída é manter a imagem em **pedaços** e deixar cada palavra consultar todos. Na [atenção](/conceitos/atencao-em-transformers) comum, as palavras consultam umas às outras. Na **cruzada**, a pergunta vem de um lado, e as respostas, do outro:

```py cruzada.py
pedacos = ["céu", "bola", "grama", "cachorro"]  # quatro pedaços da foto
chaves = torch.tensor([[3.0, 0, 0], [0, 3.0, 0], [0, 0.3, 1.0], [0, 0, 3.0]])
valores = torch.tensor(
    [[0.0, 0, 1], [1.0, 0, 0], [0, 1.0, 0], [0.5, 0.3, 0.2]]
)  # cor média (vermelho, verde, azul)

perguntas = {"bola": torch.tensor([0, 3.0, 0]), "animal": torch.tensor([0, 0, 3.0])}
for palavra, q in perguntas.items():
    peso = (chaves @ q / 3**0.5).softmax(0)
    print(
        f"{palavra:<7}",
        dict(zip(pedacos, [round(p, 2) for p in peso.tolist()])),
        "→ cor",
        [round(v, 2) for v in (peso @ valores).tolist()],
    )
```

```text
bola    {'céu': 0.01, 'bola': 0.98, 'grama': 0.01, 'cachorro': 0.01} → cor [0.98, 0.01, 0.01]
animal  {'céu': 0.01, 'bola': 0.01, 'grama': 0.03, 'cachorro': 0.96} → cor [0.48, 0.32, 0.2]
```

A palavra “bola” olhou para o pedaço da bola e trouxe de lá a cor vermelha. Os números foram postos à mão; numa rede, são aprendidos.

É assim que um gerador de imagens obedece ao texto: a cada passo da [difusão](/conceitos/modelos-generativos), os pedaços da imagem consultam as palavras do pedido.

Um **modelo visão–linguagem** (*VLM*) recebe imagem e texto e responde em texto. Há dois desenhos comuns:

| Desenho | Como a imagem entra |
| --- | --- |
| **Prefixo** | Os pedaços viram “palavras” especiais, postas antes da pergunta |
| **Atenção cruzada** | Camadas extras do modelo de texto consultam a imagem |

> [!sim] Teste com as suas fotos
>
> Modelos treinados com imagens da internet vão bem em fotos comuns e podem ir mal em radiografias, telas de sistema e peças de fábrica.

> [!nao] Confie em contagem e posição
>
> “Três xícaras à esquerda do bule” é difícil para um vetor por imagem. Monte casos assim no seu teste.

> [!atencao] O texto dentro da foto também fala
>
> Uma maçã com um papel escrito “iPod” colado já enganou o CLIP, que leu o papel. O mesmo vale para um VLM que lê uma tela com instruções escondidas. Trate o texto de uma imagem como **dado de um estranho**, conforme [segurança de sistemas com LLM](/conceitos/seguranca-de-sistemas-com-llm).
