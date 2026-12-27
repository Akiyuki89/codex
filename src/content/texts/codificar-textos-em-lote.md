> [!definicao]
>
> **Codificar** é passar um texto pelo modelo e receber o vetor dele. Parece um passo só, e são quatro: **prefixo**, **lote**, ***pooling*** e **normalização**.

> [!analogia] A balsa do rio
>
> A balsa demora o mesmo com um carro ou com vinte. Então, ela espera encher: isso é o **lote**. Se um caminhão enorme entra com dezenove motos, sobra muito **chão vazio** entre elas. Por isso o rapaz da fila junta veículos de tamanho parecido. E cada um passa com a placa que diz o que é: **carga** ou **passeio**.

```animacao
balsa-do-rio-ml
```

## O arquivo que toda a etapa usa

Este é o `vetores.py`. Ele baixa um modelo pequeno do Hugging Face numa **revisão fixa** e roda no processador comum, sem placa de vídeo. Instale com `pip install onnxruntime tokenizers huggingface_hub numpy`.

```py vetores.py
import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

# nome: repositório, revisão, arquivo, limite de tokens, prefixo da pergunta, prefixo da passagem
MODELOS = {
    "e5": (
        "intfloat/multilingual-e5-small",
        "614241f622f53c4eeff9890bdc4f31cfecc418b3",
        "onnx/model_qint8_avx512_vnni.onnx",
        512,
        "query: ",
        "passage: ",
    ),
    "minilm": (
        "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
        "e8f8c211226b894fcb81acc59f3b34ba3efd5f42",
        "onnx/model_quint8_avx2.onnx",
        128,
        "",
        "",
    ),
}

class Codificador:
    def __init__(self, nome="e5"):
        repo, rev, arquivo, limite, self.pergunta, self.passagem = MODELOS[nome]
        self.tok = Tokenizer.from_file(hf_hub_download(repo, "tokenizer.json", revision=rev))
        self.tok.enable_truncation(limite)
        self.tok.enable_padding(pad_id=1, pad_token="<pad>")
        op = ort.SessionOptions()
        op.intra_op_num_threads = 3
        self.rede = ort.InferenceSession(hf_hub_download(repo, arquivo, revision=rev), op)
        self.entradas = {e.name for e in self.rede.get_inputs()}

    def __call__(self, textos, pergunta=False, lote=16):
        prefixo = self.pergunta if pergunta else self.passagem
        ordem = sorted(
            range(len(textos)), key=lambda i: len(textos[i])
        )  # tamanhos parecidos juntos
        saida = np.zeros((len(textos), 384), dtype=np.float32)
        for a in range(0, len(ordem), lote):
            idx = ordem[a : a + lote]
            fichas = self.tok.encode_batch([prefixo + textos[i] for i in idx])
            ids = np.array([f.ids for f in fichas], dtype=np.int64)
            mascara = np.array([f.attention_mask for f in fichas], dtype=np.int64)
            dados = {
                "input_ids": ids,
                "attention_mask": mascara,
                "token_type_ids": np.zeros_like(ids),
            }
            camadas = self.rede.run(
                None, {k: v for k, v in dados.items() if k in self.entradas}
            )[0]
            m = mascara[..., None]
            media = (camadas * m).sum(1) / m.sum(1)  # média sem o preenchimento
            saida[idx] = media / np.linalg.norm(media, axis=1, keepdims=True)
        return saida
```

A biblioteca `sentence-transformers` faz tudo isso com `model.encode(...)`. Aqui está aberto para você ver as quatro etapas. Os arquivos são versões **comprimidas** para 8 bits, com cerca de 120 MB cada. Em outra máquina, a terceira casa dos números pode mudar.

## Prefixos de pergunta e passagem

O modelo E5 foi treinado com `query: ` antes das perguntas e `passage: ` antes dos textos. A ficha dele avisa que, sem isso, a qualidade cai. Outros modelos usam outras palavras, ou nenhuma.

```py codificar.py
from vetores import Codificador
codificar = Codificador("e5")

textos = ["O reembolso pode ser pedido em até 30 dias.", "A loja abre às nove da manhã."]
certo = codificar(["qual o prazo do reembolso?"], pergunta=True) @ codificar(textos).T
codificar.pergunta = codificar.passagem = ""                 # de propósito, sem prefixo
errado = codificar(["qual o prazo do reembolso?"], pergunta=True) @ codificar(textos).T
print("com prefixo:", certo.round(3), "| sem:", errado.round(3))
codificar.pergunta, codificar.passagem = "query: ", "passage: "
```

```text
com prefixo: [[0.887 0.811]] | sem: [[0.908 0.837]]
```

A ordem não mudou neste caso fácil, e **todos os números** mudaram. O perigo é misturar: indexar com prefixo e consultar sem. Nada quebra, e a busca piora em silêncio.

Repare também que o texto errado tira nota alta. Neste modelo, quase tudo fica entre 0,7 e 1. A nota serve para **ordenar**, e não para dizer “84% de certeza”.

## Lote, preenchimento e pooling

Num lote, todos os textos precisam ter o mesmo comprimento. Os curtos ganham **preenchimento** (*padding*) até alcançar o maior. É o chão vazio da balsa:

```py codificar.py
curtos, longos = ["Abre às nove."] * 8, ["A troca pede recibo e vale por sete dias. " * 12] * 8
misturado = [t for par in zip(curtos, longos) for t in par]

def aproveitamento(textos, lote=8):
    uteis = total = 0
    for i in range(0, len(textos), lote):
        f = codificar.tok.encode_batch(textos[i:i + lote])
        uteis += sum(sum(x.attention_mask) for x in f)
        total += sum(len(x.ids) for x in f)
    return uteis / total

print(f"misturado: {aproveitamento(misturado):.0%} de tokens úteis")
print(f"ordenado:  {aproveitamento(sorted(misturado, key=len)):.0%} de tokens úteis")
```

```text
misturado: 53% de tokens úteis
ordenado:  100% de tokens úteis
```

Por isso o `vetores.py` ordena por tamanho antes de formar os lotes e devolve tudo na ordem original.

O modelo entrega **um vetor por token**. *Pooling* é resumir esses vetores em um. Os dois modelos daqui usam a **média**, e a média precisa **ignorar o preenchimento**: é o papel da máscara. Outros modelos usam só o primeiro token. A ficha diz qual, e trocar estraga tudo.

Por fim, **normalizar** é dividir o vetor pelo próprio comprimento, para todos medirem 1. Daí em diante, a multiplicação simples já dá o [cosseno](/conceitos/vetores-e-distancias):

```py codificar.py
import numpy as np
v = codificar(["um texto", "outro texto, bem mais comprido que o primeiro"])
print(np.linalg.norm(v, axis=1).round(4), v.shape)
```

```text
[1. 1.] (2, 384)
```

## Cache por conteúdo, modelo e revisão

Codificar custa. Se o texto não mudou, reaproveite. A chave precisa conter **tudo o que muda o resultado**:

```py codificar.py
import hashlib
from vetores import MODELOS

cache, chamadas = {}, []

def com_cache(textos, nome="e5"):
    repo, revisao, arquivo, _, _, prefixo = MODELOS[nome]
    chave = lambda t: hashlib.sha256(
        "|".join([repo, revisao, arquivo, prefixo, t]).encode()
    ).hexdigest()
    faltam = [t for t in dict.fromkeys(textos) if chave(t) not in cache]
    if faltam:
        chamadas.append(len(faltam))
        cache.update(zip(map(chave, faltam), codificar(faltam)))
    return np.array([cache[chave(t)] for t in textos])

com_cache(["A troca vale por 7 dias.", "O frete sai pelo peso."])
com_cache(["A troca vale por 10 dias.", "O frete sai pelo peso."])  # só um mudou
print("textos calculados em cada chamada:", chamadas)
```

```text
textos calculados em cada chamada: [2, 1]
```

> [!nao] Cache só pelo texto
>
> Você atualiza o modelo, o cache devolve vetores **do antigo**, e metade do índice fala uma língua, metade fala outra.

> [!atencao] Teste de sanidade de um minuto
>
> Codifique um texto sozinho e depois no meio de um lote com um texto enorme. Os dois vetores devem ser quase iguais. Se não forem, a média está somando o preenchimento.
