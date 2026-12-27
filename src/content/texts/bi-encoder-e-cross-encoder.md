> [!definicao]
>
> Há dois jeitos de dizer se dois textos combinam. O **bi-encoder** transforma cada um em vetor, **separados**, e compara os vetores. O **cross-encoder** lê os **dois juntos** e devolve uma nota.

> [!analogia] O currículo e a entrevista
>
> Chegam 5.000 candidatos. Ninguém entrevista todos. Primeiro, você passa os olhos nos **currículos**, resumos feitos **antes** e sem saber da vaga, e separa 20. Depois, **entrevista** esses 20, com a vaga na mão, pergunta por pergunta. O currículo é o bi-encoder. A entrevista é o cross-encoder.

```animacao
curriculo-e-entrevista-ml
```

## Quem lê o quê

```text
bi-encoder:      pergunta  → modelo → vetor ┐
                                            ├→ cosseno → nota
                 documento → modelo → vetor ┘   (o do documento já estava pronto)

cross-encoder:   [pergunta + documento] → modelo → nota
```

A diferença aparece na conta. Suponha 100 mil documentos e que cada passada pelo modelo leve 5 milissegundos. É uma suposição redonda para comparar os dois, e não uma medida:

```py
docs, ms = 100_000, 5
print(f"cross-encoder em tudo:     {docs * ms / 1000:7.1f} s por pergunta")
print(f"bi-encoder, por pergunta:  {ms / 1000:7.3f} s + comparar vetores prontos")
print(f"bi + cross nos 50 melhores:{(1 + 50) * ms / 1000:7.3f} s + comparar vetores prontos")
```

```text
cross-encoder em tudo:       500.0 s por pergunta
bi-encoder, por pergunta:    0.005 s + comparar vetores prontos
bi + cross nos 50 melhores:  0.255 s + comparar vetores prontos
```

E comparar 100 mil vetores prontos é uma multiplicação de matriz:

```py
import time, torch

torch.manual_seed(44)
base = torch.nn.functional.normalize(torch.randn(docs, 384), dim=1)
q = torch.nn.functional.normalize(torch.randn(384), dim=0)
(base @ q).topk(50)  # aquecimento
t = time.perf_counter()
(base @ q).topk(50)
print(f"100 mil comparações: {(time.perf_counter() - t) * 1000:.0f} ms nesta máquina")
```

```text
100 mil comparações: 4 ms nesta máquina
```

E por que o cross-encoder acerta mais? O currículo foi resumido **sem saber a pergunta**. Um documento que fala de dez assuntos cabe em um vetor só, e o detalhe que você procura pode ter sumido na média. Lendo junto, o modelo liga “prazo” na pergunta com “até 7 dias” no texto. Ele não gera vetor nenhum: serve só para dar nota a pares. O segundo passo se chama [reranking](/conceitos/reranking).

| | Bi-encoder | Cross-encoder |
| --- | --- | --- |
| Lê | Um texto por vez | O par |
| Adianta trabalho? | Sim, guarda os vetores | Não |
| Usa em | Milhões de documentos | Dezenas de candidatos |

## Normalização, cosseno e produto escalar

Para comparar vetores há três réguas comuns:

- **Produto escalar**: multiplica posição com posição e soma. Leva em conta a direção **e o tamanho**.
- **Cosseno**: só a direção. É o produto dividido pelos dois tamanhos.
- **Distância**: quanto falta para um chegar no outro.

```py
q = torch.tensor([1.0, 1.0])
docs = {
    "direção certa, curto": torch.tensor([1.0, 0.9]),
    "direção torta, comprido": torch.tensor([6.0, 1.0]),
}
for nome, d in docs.items():
    print(
        f"{nome:<25} produto {q @ d:.2f} | cosseno {torch.cosine_similarity(q, d, dim=0):.2f}"
    )
```

```text
direção certa, curto      produto 1.90 | cosseno 1.00
direção torta, comprido   produto 7.00 | cosseno 0.81
```

As réguas **discordaram**: pelo produto, ganha o comprido. **Normalizar** é deixar todo vetor com tamanho 1. Aí o produto **é** o cosseno, e a ordem pela distância também fica igual:

```py
n = lambda v: v / v.norm(dim=-1, keepdim=True)
A, B = n(torch.randn(1, 8)), n(torch.randn(1000, 8))
produto, distancia = (A @ B.T)[0], torch.cdist(A, B)[0]
print("mesma ordem?", torch.equal(produto.argsort(descending=True), distancia.argsort()))
```

```text
mesma ordem? True
```

Qual usar? **A do treino do modelo.** A página do modelo diz. Se ele foi treinado com cosseno, normalize e use o produto, que é mais barato.

## Modelos multilíngues e instruções de consulta

Um modelo **multilíngue** põe várias línguas na **mesma loja**: “cancelar assinatura” fica perto de *cancel subscription*. Dá para perguntar em português e achar um manual em inglês. Para o português, confira se ele aparece na lista de línguas e teste com as **suas** frases: gíria, sigla e termo técnico são os pontos fracos comuns.

Alguns modelos foram treinados com uma **etiqueta** no começo do texto. A família E5, por exemplo, espera:

```text
query: como cancelo o plano?
passage: Para encerrar a assinatura, acesse Conta > Plano.
```

Outros pedem uma frase inteira de instrução, só na consulta. A etiqueta conta ao modelo que uma **pergunta** curta deve ficar perto de uma **resposta** longa, e não de outra pergunta.

> [!nao] Etiqueta de um lado só, ou do modelo errado
>
> Se você indexou sem `passage:` e consulta com `query:`, os textos caem em cantos diferentes da loja. Nada avisa. Copie o formato da documentação do modelo e teste com pares conhecidos.

> [!atencao] Semelhança 0,8 não é 80% de certeza
>
> Cada modelo tem a sua faixa. Em alguns, frases sem relação já ficam em 0,7. Olhe a **distância** entre as notas de pares certos e errados do seu conjunto antes de escolher um corte.
