> [!definicao]
>
> Nesta prática, você monta **20 pares** de pergunta e trecho em português e compara em que **posição** o trecho certo aparece na busca **lexical** (por palavras) e na busca **densa** (por [embeddings](/conceitos/embeddings)).

> [!analogia] Os dois atendentes da livraria
>
> “Tem aquele livro do menino que mora em um planeta pequeno?” O primeiro atendente procura **“menino”** e **“planeta”** nos títulos e não acha nada. O segundo leu os livros: “*O Pequeno Príncipe*, ali na estante”. Agora peça pelo **código de barras**. O segundo hesita, e o primeiro acha na hora.

```animacao
atendentes-da-livraria-ml
```

## O desafio

Monte 20 pares em português com sinônimos e termos técnicos. Compare posições dos trechos corretos na busca lexical e densa.

## 1. Os pares

São dez perguntas com **sinônimos**, em que a pessoa usa outras palavras, e dez com **termos técnicos**.

```py pares.py
sinonimos = [
    ("como paro de assinar", "Para encerrar o plano, acesse Conta e escolha Cancelamento."),
    ("quero meu dinheiro de volta", "O reembolso cai na fatura em até dois ciclos."),
    ("não lembro a senha", "Para redefinir a credencial, clique em Recuperar acesso."),
    ("mudei de casa", "Atualize o endereço de entrega antes do próximo envio."),
    ("a tela ficou congelada", "Se o aplicativo travar, feche e abra de novo."),
    ("tem desconto para estudante", "Alunos com matrícula ativa pagam metade do valor."),
    ("quanto tempo demora para chegar", "O prazo de envio é de cinco dias úteis."),
    ("o produto veio quebrado", "Itens com defeito podem ser trocados em trinta dias."),
    ("quero falar com uma pessoa", "O atendimento humano funciona das 9h às 18h."),
    ("dividir a conta em várias vezes", "O parcelamento está disponível no cartão de crédito."),
]
tecnicos = [
    ("ERR_042", "ERR_042: o cartão foi recusado pelo emissor."),
    ("ERR_024", "ERR_024: tempo esgotado ao falar com o servidor."),
    ("limite da API v2", "A API v2 aceita 100 requisições por minuto."),
    ("limite da API v3", "A API v3 aceita 600 requisições por minuto."),
    ("configurar SAML", "O login por SAML exige o certificado do provedor."),
    (
        "o que é idempotency key",
        "Envie o cabeçalho Idempotency-Key para não repetir a cobrança.",
    ),
    ("webhook assinado", "Cada webhook leva uma assinatura HMAC no cabeçalho."),
    ("exportar CSV", "Baixe os dados em CSV no menu Relatórios."),
    ("token expirado 401", "O código 401 indica que o token de acesso venceu."),
    ("rotação de chaves", "Troque a chave secreta a cada 90 dias em Segurança."),
]
pares = sinonimos + tecnicos
trechos = [t for _, t in pares]
print(len(pares), "pares | exemplo:", pares[0])
```

```text
20 pares | exemplo: ('como paro de assinar', 'Para encerrar o plano, acesse Conta e escolha Cancelamento.')
```

Cada busca recebe os **20 trechos** e precisa pôr o certo em primeiro.

## 2. A busca lexical

É o BM25, com acento e maiúscula removidos dos dois lados:

```py lexical.py
import re, unicodedata
from collections import Counter
from math import log
import numpy as np

def cortar(texto):
    t = unicodedata.normalize("NFD", texto.casefold())
    return re.findall(r"\w+", "".join(c for c in t if unicodedata.category(c) != "Mn"))

docs = [Counter(cortar(t)) for t in trechos]
medio = np.mean([sum(d.values()) for d in docs])

def bm25(consulta, k1=1.5, b=0.75):
    notas = np.zeros(len(docs))
    for p in cortar(consulta):
        n = sum(p in d for d in docs)
        for i, d in enumerate(docs):
            notas[i] += (
                log(1 + (len(docs) - n + 0.5) / (n + 0.5))
                * d[p]
                * (k1 + 1)
                / (d[p] + k1 * (1 - b + b * sum(d.values()) / medio))
            )
    return notas
```

## 3. A busca densa

Aqui um modelo treinado faz falta: sinônimo se aprende com milhões de frases. Usamos o `paraphrase-multilingual-MiniLM-L12-v2`, da Sentence Transformers, licença Apache 2.0, na versão compactada de 118 MB que roda em CPU.

```bash
pip install onnxruntime tokenizers huggingface_hub
```

```py densa.py
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Padding, Tokenizer, Truncation

NOME, REVISAO = (
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
    "e8f8c211226b894fcb81acc59f3b34ba3efd5f42",
)
tok = Tokenizer.from_file(hf_hub_download(NOME, "tokenizer.json", revision=REVISAO))
tok.truncation, tok.padding = Truncation(128), Padding(
    pad_id=1, pad_token="<pad>"
)  # 1 é o <pad> deste modelo
tok = tok.compile()
sessao = ort.InferenceSession(
    hf_hub_download(NOME, "onnx/model_quint8_avx2.onnx", revision=REVISAO)
)

def codificar(textos):
    lote = tok.encode_batch(textos)
    ids, masc = (
        np.array([getattr(e, c) for e in lote], dtype=np.int64)
        for c in ("ids", "attention_mask")
    )
    entradas = {"input_ids": ids, "attention_mask": masc, "token_type_ids": np.zeros_like(ids)}
    saida = sessao.run(None, {i.name: entradas[i.name] for i in sessao.get_inputs()})[
        0
    ]  # um vetor por token
    v = (saida * masc[..., None]).sum(1) / masc.sum(1, keepdims=True)  # média sem o enchimento
    return v / np.linalg.norm(v, axis=1, keepdims=True)

D = codificar(trechos)
densa = lambda consulta: D @ codificar([consulta])[0]
print("vetores dos trechos:", D.shape)
```

```text
vetores dos trechos: (20, 384)
```

O `compile()` é da versão 1 do `tokenizers`. Em versões mais antigas, o limite e o enchimento se ligam com `enable_truncation` e `enable_padding`, e não há essa etapa.

A `REVISAO` prende a versão exata dos arquivos. Sem ela, o resultado pode mudar se o autor publicar outra.

## 4. Comparar posições

```py comparar.py
def posicao(notas, certo):
    return int(
        (notas >= notas[certo]).sum()
    )  # empate conta contra; sem nenhuma palavra, vira a última

linhas = [(q, posicao(bm25(q), i), posicao(densa(q), i)) for i, (q, _) in enumerate(pares)]
print(f"{'pergunta':<33}{'lexical':>8}{'densa':>7}")
for q, a, b in linhas:
    print(
        f"{q:<33}{a:>8}{b:>7}"
        + ("   <- lexical melhor" if a < b else "   <- densa melhor" if b < a else "")
    )
```

```text
pergunta                          lexical  densa
como paro de assinar                   20      2   <- densa melhor
quero meu dinheiro de volta            20      1   <- densa melhor
não lembro a senha                      5      7   <- lexical melhor
mudei de casa                           4      5   <- lexical melhor
a tela ficou congelada                 20      1   <- densa melhor
tem desconto para estudante            20      1   <- densa melhor
quanto tempo demora para chegar        20      1   <- densa melhor
o produto veio quebrado                20      1   <- densa melhor
quero falar com uma pessoa             20      2   <- densa melhor
dividir a conta em várias vezes        20      4   <- densa melhor
ERR_042                                 1      2   <- lexical melhor
ERR_024                                 1      1
limite da API v2                        1      1
limite da API v3                        1      1
configurar SAML                         1      1
o que é idempotency key                 1      1
webhook assinado                        1      1
exportar CSV                            1      1
token expirado 401                      1      1
rotação de chaves                      20      2   <- densa melhor
```

```py comparar.py
print(f"{'grupo':<12}{'busca':<9}{'em 1º':>6}{'até 3º':>8}{'MRR':>7}")
for nome, parte in [("sinônimos", linhas[:10]), ("técnicos", linhas[10:])]:
    for busca, c in [("lexical", 1), ("densa", 2)]:
        p = np.array([l[c] for l in parte])
        print(f"{nome:<12}{busca:<9}{(p == 1).sum():>6}{(p <= 3).sum():>8}{(1 / p).mean():>7.2f}")
```

```text
grupo       busca     em 1º  até 3º    MRR
sinônimos   lexical       0       0   0.09
sinônimos   densa         5       7   0.66
técnicos    lexical       9       9   0.91
técnicos    densa         8      10   0.90
```

O **MRR** é a média de 1 ÷ posição: primeiro lugar vale 1, segundo vale 0,5, décimo vale 0,1.

Leia os casos, e não só a média:

- **Sinônimos:** a lexical não pôs nenhum em primeiro. “Quero meu dinheiro de volta” não divide palavra nenhuma com “reembolso”, e a densa acertou de primeira.
- **Os “acertos” da lexical em “mudei de casa” são sorte.** A posição 4 veio da palavra “de”, que casou com vários trechos.
- **`ERR_042`:** a densa o colocou em **segundo**, atrás de um trecho parecido. Para quem está com o cartão recusado, é a página errada.
- **“Rotação de chaves”:** é termo técnico, e o texto diz “troque a chave”. Volta a ser caso de sinônimo.

## O que concluir

- Cada busca falha em um lugar diferente. É o melhor argumento para usar **as duas**, a [busca híbrida](/conceitos/candidatos-da-busca-hibrida).
- Nos termos técnicos, 9 contra 8 em primeiro lugar é um empate. O que decide é **qual** erro dói mais no seu produto.
- A densa também errou feio: “não lembro a senha” ficou em 7º. O trecho fala em “redefinir a credencial”, e ela não fez a ligação.

## Limitação

São 20 pares e só 20 trechos, escritos pela mesma pessoa. Em um acervo de milhares, haverá muito mais trechos parecidos disputando o primeiro lugar. O modelo é um só, pequeno e compactado, e outro pode se sair diferente. E uma pergunta a mais certa muda a taxa do grupo em 10 pontos.

## Vá além

1. Some as duas buscas pela posição, com a [fusão de posições](/conceitos/reciprocal-rank-fusion). Ela pega o melhor dos dois lados?
2. Acrescente 20 trechos que **quase** respondem a cada pergunta. Quem cai mais?
3. Escreva 5 perguntas com gíria da sua região e veja onde a densa se perde.
