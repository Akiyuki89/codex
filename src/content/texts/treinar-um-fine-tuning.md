> [!definicao]
>
> **Fine-tuning** é continuar o treino de um modelo que já sabe bastante, com poucos exemplos da **sua** tarefa. No ajuste supervisionado, a perda é calculada **só na resposta**.

> [!analogia] O caderno de caligrafia
>
> A folha traz a frase impressa pela professora, e embaixo uma linha em branco. O aluno lê a frase e escreve a dele. Na correção, a caneta vermelha passa **só na linha do aluno**. Corrigir a letra impressa não ensinaria nada. No fine-tuning, a pergunta é a parte impressa, e a **máscara** diz à caneta onde passar.

```animacao
caderno-de-caligrafia-ml
```

## O modelo pronto, em miniatura

Um LLM de verdade não cabe em um exemplo de segundos. Este cabe: um [Transformer](/conceitos/bloco-transformer) minúsculo, que lê letras. A linha `Cabcd>abcd.` pede para **copiar**, e `Iabcd>dcba.`, para **inverter**. O ponto final é o token de fim.

```py mini.py
import torch, torch.nn as nn, torch.nn.functional as F

A = "abcdefghij"
VOCAB = A + "CIP>."
ID = {c: i for i, c in enumerate(VOCAB)}
TAREFAS = {
    "C": lambda s: s,
    "I": lambda s: s[::-1],  # copiar, inverter
    "P": lambda s: "".join(A[(A.index(c) + 1) % 10] for c in s),
}  # próxima letra

class MiniLM(nn.Module):
    def __init__(self, d=64, camadas=2, contexto=64):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(VOCAB), d), nn.Embedding(contexto, d)
        bloco = nn.TransformerEncoderLayer(
            d, 4, 4 * d, dropout=0.0, batch_first=True, norm_first=True
        )
        self.corpo = nn.TransformerEncoder(bloco, camadas, enable_nested_tensor=False)
        self.saida = nn.Linear(d, len(VOCAB))

    def forward(self, x):
        t = x.size(1)
        futuro = torch.triu(torch.full((t, t), float("-inf")), 1)  # não pode espiar à frente
        return self.saida(
            self.corpo(self.tok(x) + self.pos(torch.arange(t)), mask=futuro, is_causal=True)
        )

def lote(tarefas, n, g):
    linhas = []
    for i, letras in enumerate(torch.randint(0, 10, (n, 4), generator=g)):
        s = "".join(A[k] for k in letras)
        t = tarefas[i % len(tarefas)]
        linhas.append(t + s + ">" + TAREFAS[t](s) + ".")
    return torch.tensor([[ID[c] for c in linha] for linha in linhas])

@torch.no_grad()
def nota(modelo, tarefa, g, n=300):
    x = lote([tarefa], n, g)
    y = x[:, :6]  # só o pedido
    for _ in range(4):
        y = torch.cat([y, modelo(y)[:, -1].argmax(-1, keepdim=True)], 1)
    return (y[:, 6:10] == x[:, 6:10]).all(1).float().mean().item()
```

## Máscara de perda nas respostas-alvo

Um modelo de linguagem é treinado para prever o próximo token em **toda** posição. Aqui, isso é desperdício: as letras do pedido são sorteadas, e ninguém pode adivinhá-las. A saída é marcar essas posições com **-100**, o valor que a entropia cruzada do PyTorch ignora por padrão.

```py
from mini import *

def alvos(x, so_resposta):
    y = x[:, 1:].clone()                     # o alvo de cada posição é o token seguinte
    if so_resposta: y[:, :5] = -100          # apaga o pedido, que termina em ">"
    return y

x = lote(["I"], 1, torch.Generator().manual_seed(1))
print("lê:    ", " ".join(VOCAB[i] for i in x[0, :-1]))
print("corrige:", " ".join("·" if i == -100 else VOCAB[i] for i in alvos(x, True)[0].tolist()))
```

```text
lê:     I f j e i > i e j f
corrige: · · · · · i e j f .
```

Em ` > `, o modelo já tem de dizer a primeira letra da resposta. E o ponto entra na correção, para ele aprender a parar.

Agora, o treino com e sem a máscara:

```py
def treinar(modelo, tarefas, passos, lr, g, so_resposta=True):
    otim = torch.optim.AdamW(modelo.parameters(), lr=lr)
    for _ in range(passos):
        x = lote(tarefas, 128, g)
        perda = F.cross_entropy(
            modelo(x[:, :-1]).flatten(0, 1), alvos(x, so_resposta).flatten()
        )
        otim.zero_grad()
        perda.backward()
        otim.step()
    return perda.item()

for so_resposta in (False, True):
    torch.manual_seed(62)
    g = torch.Generator().manual_seed(62)
    modelo = MiniLM()
    perda = treinar(modelo, "CI", 300, 3e-3, g, so_resposta)
    print(
        f"corrigir {'só a resposta' if so_resposta else 'tudo':<14} perda {perda:.3f}"
        f" | copiar {nota(modelo, 'C', g):.0%} | inverter {nota(modelo, 'I', g):.0%}"
    )
torch.save(modelo.state_dict(), "base.pt")
```

```text
corrigir tudo           perda 0.932 | copiar 100% | inverter 100%
corrigir só a resposta  perda 0.000 | copiar 100% | inverter 100%
```

Os dois aprenderam. A diferença está na **perda**: sem máscara, ela estaciona num valor alto, porque inclui letras impossíveis de prever, e esconde o que importa. Aqui, os pedidos são curtos. Com pedidos longos e respostas curtas, a maior parte da correção cairia no texto do usuário.

## O ajuste em si

O `base.pt` é o nosso “modelo pronto”. O fine-tuning carrega esses pesos e ensina a tarefa **P**, próxima letra, com **passo menor**:

```py
modelo = MiniLM()
modelo.load_state_dict(torch.load("base.pt"))
g = torch.Generator().manual_seed(7)
print(f"antes:  próxima letra {nota(modelo, 'P', g):.0%}")
treinar(modelo, "P", 150, 1e-3, g)
print(f"depois: próxima letra {nota(modelo, 'P', g):.0%}")
```

```text
antes:  próxima letra 0%
depois: próxima letra 100%
```

Metade dos passos, e a tarefa nova saiu. O que aconteceu com as antigas? Está no [próximo artigo](/conceitos/avaliar-um-fine-tuning).

## Truncamento, packing e validação

**Truncamento.** Todo modelo tem um tamanho máximo. O excesso é cortado, em geral no **fim**, justo onde mora a resposta. **Packing** é o contrário: exemplos curtos dividem a mesma linha, em vez de completá-la com [enchimento](/conceitos/sequencias-mascaras-e-padding).

```py
import numpy as np

rng = np.random.default_rng(62)
pedido, resposta = rng.lognormal(5.2, 0.7, 2000).astype(int), rng.integers(20, 60, 2000)
total, maximo = pedido + resposta, 512
print(f"exemplos sem nenhum token de resposta após o corte: {(pedido >= maximo).sum()}")
print(
    f"exemplos com a resposta cortada no meio: {((pedido < maximo) & (total > maximo)).sum()}"
)

cabem = np.sort(total[total <= maximo])[::-1]
linhas = []
for t in cabem:  # põe cada um na primeira linha com espaço
    i = next((i for i, usado in enumerate(linhas) if usado + t <= maximo), None)
    if i is None:
        linhas.append(t)
    else:
        linhas[i] += t
print(
    f"uma linha por exemplo: {cabem.sum() / (len(cabem) * maximo):.0%} de uso | "
    f"com packing: {cabem.sum() / (len(linhas) * maximo):.0%}"
)
```

```text
exemplos sem nenhum token de resposta após o corte: 148
exemplos com a resposta cortada no meio: 36
uma linha por exemplo: 44% de uso | com packing: 99%
```

Descarte ou encurte o pedido dos que não cabem: um exemplo sem alvo só gasta conta. No packing, cuide para que um exemplo **não enxergue** o vizinho de linha. As bibliotecas resolvem isso reiniciando as posições e separando a atenção.

**Validação.** Meça a perda em exemplos separados, por família, durante o treino. Em ajuste, poucas passadas pelos dados costumam bastar: quando a perda de validação sobe, o modelo começou a decorar.

## Transformers, Datasets e Trainer

Na prática, três bibliotecas da Hugging Face cuidam do loop: **Transformers** traz o modelo, **Datasets** guarda e transforma os dados, e o **Trainer** treina, valida e salva. A mesma tarefa, com um GPT-2 minúsculo e de pesos sorteados:

```py
from datasets import Dataset  # pip install datasets accelerate
from transformers import (
    GPT2Config,
    GPT2LMHeadModel,
    PrinterCallback,
    Trainer,
    TrainingArguments,
    set_seed,
)
from transformers.utils import logging

logging.set_verbosity_error()

set_seed(62)
g = torch.Generator().manual_seed(62)

def tabela(n):
    x = lote("CI", n, g)
    y = x.clone()
    y[:, :6] = -100  # aqui, NÃO desloque: o modelo desloca
    return Dataset.from_dict({"input_ids": x.tolist(), "labels": y.tolist()})

gpt = GPT2LMHeadModel(
    GPT2Config(
        vocab_size=len(VOCAB),
        n_positions=64,
        n_embd=64,
        n_layer=2,
        n_head=4,
        tie_word_embeddings=False,
        bos_token_id=None,
        eos_token_id=ID["."],
        resid_pdrop=0,
        embd_pdrop=0,
        attn_pdrop=0,
    )
)
ajustes = TrainingArguments(
    "saida",
    max_steps=300,
    per_device_train_batch_size=128,
    learning_rate=3e-3,
    eval_strategy="steps",
    eval_steps=100,
    save_strategy="no",
    report_to="none",
    disable_tqdm=True,
    logging_strategy="no",
    use_cpu=True,
)
treinador = Trainer(gpt, ajustes, train_dataset=tabela(6000), eval_dataset=tabela(500))
treinador.remove_callback(PrinterCallback)  # menos texto na tela
treinador.train()
for r in treinador.state.log_history:
    if "eval_loss" in r:
        print(f"passo {r['step']}: perda de validação {r['eval_loss']:.4f}")
```

```text
passo 100: perda de validação 0.4290
passo 200: perda de validação 0.0213
passo 300: perda de validação 0.0031
```

Uma diferença derruba muita gente: os modelos da biblioteca **deslocam os alvos sozinhos**. Você entrega `labels` do mesmo tamanho de `input_ids`. Deslocar por conta própria faria o modelo aprender a prever **dois** tokens à frente.

> [!sim] Imprima um exemplo já mascarado
>
> Antes de treinar, decodifique um item do lote e marque o que será corrigido, como no primeiro quadro. Metade dos defeitos de fine-tuning aparece aí.

> [!nao] Usar o passo do treino do zero
>
> Um `lr` grande apaga em poucos passos o que o modelo levou muito tempo para aprender. Comece pequeno e aumente só se a perda não cair.

> [!atencao] Comece pelo ajuste de vinte exemplos
>
> Treine em vinte exemplos até o modelo decorá-los. Se ele não consegue, há defeito na máscara, no template ou nos dados, e você descobriu isso em um minuto.
