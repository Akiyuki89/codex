> [!definicao]
>
> Os Transformers se dividem em três **famílias**, conforme **quem pode olhar para quem**: o **encoder** (como o BERT) olha para os dois lados, o **decoder** (como o GPT) só para trás, e o **encoder-decoder** (como o T5) tem um de cada, conversando.

> [!analogia] Três profissionais da palavra
>
> O **revisor** lê a página inteira, vai e volta, e diz o que ela tem. O **repentista** improvisa: só sabe o que já cantou e solta o próximo verso. O **tradutor** ouve a frase toda em uma língua e a escreve na outra, consultando as anotações a cada palavra. Os três dominam a mesma língua. O que muda é o **trabalho**.

```animacao
tres-profissionais-ml
```

## Encoder: ler tudo e entender

No **encoder**, não há máscara causal. “Banco” pode usar uma palavra que vem **depois** dele:

```py
import torch
from torch import nn

torch.manual_seed(46)
camada = lambda: nn.TransformerEncoderLayer(
    32, nhead=4, dim_feedforward=64, dropout=0.0, batch_first=True, norm_first=True
)
encoder, decoder = camada().eval(), camada().eval()
causal = nn.Transformer.generate_square_subsequent_mask(5)

x = torch.randn(1, 5, 32)
y = x.clone()
y[0, 4] = torch.randn(32)  # muda só o último token
with torch.no_grad():
    mudou = lambda a, b: ["mudou" if d > 1e-5 else "igual" for d in (a - b).abs().amax(-1)[0]]
    print("encoder:", mudou(encoder(x), encoder(y)))
    print(
        "decoder:",
        mudou(
            decoder(x, src_mask=causal, is_causal=True),
            decoder(y, src_mask=causal, is_causal=True),
        ),
    )
```

```text
encoder: ['mudou', 'mudou', 'mudou', 'mudou', 'mudou']
decoder: ['igual', 'igual', 'igual', 'igual', 'mudou']
```

No encoder, mexer no fim da frase muda a leitura de **todas** as palavras. No decoder, o passado não se altera.

O **BERT**, de 2018, aprendeu escondendo palavras e adivinhando, o [masked language modeling](/conceitos/objetivos-de-modelos-de-linguagem). A saída é **um vetor por token**. Com uma camada pequena em cima, ele classifica frases, marca nomes ou gera [embeddings](/conceitos/embeddings).

## Decoder causal: escrever o próximo

A linha do **GPT**, também de 2018, usa só o **decoder**. O treino é prever o próximo token, em toda posição ao mesmo tempo. Para gerar, repete-se: prevê um, cola no fim, prevê outro.

Boa parte dos modelos de conversa segue esse desenho. A vantagem é a **generalidade**: quase toda tarefa pode ser escrita como “continue este texto”. Classificar vira completar “O setor deste chamado é:”.

## Encoder-decoder: ler de um lado, escrever do outro

O **T5**, de 2019, e o Transformer original, feito para tradução, têm as duas metades. A ponte é a **atenção cruzada** (*cross-attention*): as perguntas (Q) vêm do texto que está sendo **escrito**, e as chaves e valores (K, V) vêm do texto **lido**.

```py
entrada, escrito = torch.randn(1, 7, 32), torch.randn(1, 3, 32)  # 7 tokens lidos, 3 já escritos
cruzada = nn.MultiheadAttention(32, 4, batch_first=True)
saida, pesos = cruzada(query=escrito, key=entrada, value=entrada)
print(
    "saída:",
    tuple(saida.shape),
    "| pesos:",
    tuple(pesos.shape),
    "= cada escrito olha para os 7 lidos",
)
```

```text
saída: (1, 3, 32) | pesos: (1, 3, 7) = cada escrito olha para os 7 lidos
```

O T5 trata toda tarefa como **texto entra, texto sai**, com um prefixo que diz qual é, como `summarize:` ou `translate English to German:`.

## Qual usar

| | Encoder | Decoder | Encoder-decoder |
| --- | --- | --- | --- |
| Exemplo | BERT | GPT | T5 |
| Vê o futuro? | Sim | Não | O lado que lê, sim; o que escreve, não |
| Treino típico | Adivinhar lacunas | Prever o próximo | Reconstruir trechos apagados |
| Bom em | Classificar, extrair, embeddings, [reranking](/conceitos/reranking) | Conversar, completar, seguir instruções | Traduzir, resumir, transcrever |

> [!sim] Volume alto e resposta fixa pedem encoder
>
> Para rotular milhões de tíquetes em 10 setores, um encoder pequeno ajustado responde em uma passada só e não inventa um 11º setor. O gerador escreve token por token e precisa de conferência.

> [!atencao] O nome “encoder” confunde
>
> Um **tokenizador** também tem um `encode`, que só troca texto por números. E um modelo de [embeddings](/conceitos/bi-encoder-e-cross-encoder) pode ser feito de um decoder adaptado. Olhe a **máscara** e a **saída** para saber o que ele é.
