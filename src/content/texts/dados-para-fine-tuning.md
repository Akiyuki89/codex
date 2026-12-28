> [!definicao]
>
> Um dataset de **ajuste supervisionado** é uma coleção de pares: o **pedido** e a **resposta desejada**. O modelo aprende a responder daquele jeito.

> [!analogia] O livrinho de frases do viajante
>
> Antes da viagem, você estuda um livrinho: “Quando ouvirem *isto*, digam *aquilo*”. Ele não ensina a língua inteira, e sim como agir em cada situação. Se todas as páginas forem sobre pedir café, você viaja sabendo só pedir café. E, se uma resposta estiver errada, você vai repeti-la com confiança.

```animacao
livrinho-de-frases-ml
```

## Pares de instrução e resposta

O formato mais usado é um arquivo **JSONL**: um exemplo por linha. Guarde junto a origem e a família da tarefa, que serão úteis logo abaixo.

```json exemplo.json
{
  "mensagens": [
    {"role": "system", "content": "Extraia os campos do ticket em JSON."},
    {"role": "user", "content": "fui cobrado duas vezes, preciso para hoje"},
    {"role": "assistant", "content": "{\"tema\": \"cobranca\", \"urgente\": true}"}
  ],
  "familia": "extracao-cobranca",
  "origem": "escrito pela equipe, revisado por duas pessoas"
}
```

O que faz um bom conjunto:

- **Respostas que você publicaria.** O modelo copia também os defeitos.
- **Variedade no pedido**: curto, longo, com erro de digitação, irritado.
- **Casos difíceis**: campo ausente, dois temas, pedido fora do assunto. Mostre como recusar ou dizer “não sei”.
- **Formato idêntico** em todas as respostas. Se metade traz `urgente: "sim"` e metade `true`, ele sorteia.

## Conversas, templates e tokens de controle

Para o modelo, tudo é uma fila só de tokens. Como ele sabe quem falou? O **template de conversa** costura as mensagens com **tokens de controle**, marcas que o usuário não vê. Veja o do SmolLM2, um modelo pequeno e aberto:

```py
from transformers import AutoTokenizer                      # pip install transformers

tok = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM2-135M-Instruct",
                                    revision="12fd25f77366fa6b3b4b768ec3050bf629380bac")
conversa = [{"role": "system", "content": "Extraia o tema."},
            {"role": "user", "content": "fui cobrado duas vezes"},
            {"role": "assistant", "content": "cobranca"}]
print(tok.apply_chat_template(conversa, tokenize=False))
print("um token só:", tok.encode("<|im_start|>"), "| fim da fala:", tok.eos_token)
```

```text
<|im_start|>system
Extraia o tema.<|im_end|>
<|im_start|>user
fui cobrado duas vezes<|im_end|>
<|im_start|>assistant
cobranca<|im_end|>

um token só: [1] | fim da fala: <|im_end|>
```

Três cuidados:

1. **Cada modelo tem o seu template.** Não escreva as marcas à mão: use `apply_chat_template`.
2. **Treino e uso têm de ser iguais.** Uma quebra de linha a mais já é um pedido diferente do que ele treinou.
3. **O token de fim faz parte da resposta.** Se ele não entra no treino, o modelo não aprende a **parar**.

Na hora de usar, peça o começo da fala do assistente com `add_generation_prompt=True`. No treino, não, porque a resposta já está lá.

## Duplicação semântica e separação por tarefa

Dois exemplos podem dizer a mesma coisa com outras palavras. Isso gera dois problemas: o modelo dá peso demais àquele caso, e uma cópia pode cair no **teste**. Primeiro, ache as quase iguais comparando pedaços de palavras:

```py
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

pedidos = [
    "fui cobrado duas vezes",
    "Fui cobrado 2 vezes!",
    "cobraram em dobro no cartão",
    "não consigo entrar na conta",
    "nao consigo entrar na minha conta",
    "o webhook parou",
]
X = TfidfVectorizer(
    analyzer="char_wb", ngram_range=(2, 4), strip_accents="unicode"
).fit_transform(pedidos)
sim = (X @ X.T).toarray()
for i, j in zip(*np.triu_indices(len(pedidos), 1)):
    if sim[i, j] > 0.5:
        print(f"{sim[i, j]:.2f}  {pedidos[i]!r} ~ {pedidos[j]!r}")
```

```text
0.66  'fui cobrado duas vezes' ~ 'Fui cobrado 2 vezes!'
0.89  'não consigo entrar na conta' ~ 'nao consigo entrar na minha conta'
```

As cópias com troca de letras aparecem. Já “cobraram em dobro no cartão” ficou de fora, com semelhança de 0,18, embora diga **o mesmo** que as duas primeiras. Para achar esse tipo, compare [embeddings](/conceitos/embeddings) no lugar das letras. E olhe os pares antes de apagar: “ativar” e “desativar” também se parecem.

Depois, **separe por família**. Se os exemplos nasceram do mesmo molde, o molde inteiro vai para um lado só:

```py
from sklearn.model_selection import GroupShuffleSplit, train_test_split

rng = np.random.default_rng(62)
familia = np.repeat(np.arange(40), 25)                      # 40 moldes, 25 variações de cada
linhas = np.arange(len(familia))
sorteio = train_test_split(linhas, test_size=0.2, random_state=62)
grupos = next(GroupShuffleSplit(1, test_size=0.2, random_state=62).split(linhas, groups=familia))
for nome, (treino, teste) in (("linhas sorteadas", sorteio), ("por família", grupos)):
    visto = np.isin(familia[teste], familia[treino]).mean()
    print(f"{nome:<17} teste com molde já visto no treino: {visto:.0%}")
```

```text
linhas sorteadas  teste com molde já visto no treino: 100%
por família       teste com molde já visto no treino: 0%
```

No sorteio, **todo** o teste usa moldes que o modelo já viu. A nota sairia ótima e falaria só de memória.

> [!sim] Leia cem exemplos em voz alta
>
> Antes de treinar, sorteie cem e leia. É o melhor uso de uma hora no projeto inteiro. Resposta errada, truncada ou com dado pessoal aparece rápido.

> [!nao] Juntar datasets da internet sem olhar
>
> Cada um tem licença, idioma, formato e qualidade diferentes. Some o que não dá para rastrear, e você não saberá explicar o que o modelo aprendeu.

> [!atencao] O exemplo de recusa também precisa de medida
>
> Se um terço dos seus exemplos diz “não posso ajudar”, o modelo aprende que recusar é normal, e passa a recusar o que devia responder. Conte quantos há, e compare com a proporção do uso real.
