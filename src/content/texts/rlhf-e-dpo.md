> [!definicao]
>
> **RLHF** (*Reinforcement Learning from Human Feedback*) treina o modelo com notas dadas por um **modelo de recompensa**, que aprendeu com preferências humanas. **DPO** (*Direct Preference Optimization*) usa os mesmos pares **direto** na perda.

> [!analogia] Adestrar o cachorro
>
> Você não explica “senta” com palavras. O cachorro tenta algo, e você dá ou não o **petisco**. No RLHF, há um **ajudante** que aprendeu o seu gosto e distribui petiscos o dia inteiro por você. No DPO, não há ajudante: você mostra duas cenas gravadas, “isto sim, isto não”, e ele aprende com elas. Nos dois casos, a coleira impede que ele saia correndo para longe.

```animacao
adestrar-o-cachorro-ml
```

## Modelo de recompensa

Pessoas não conseguem julgar milhões de respostas. Então, treina-se um modelo para **imitar o julgamento**: ele recebe uma resposta e devolve uma nota. Os dados são os pares. A regra é que a escolhida tenha nota maior:

```text
perda = −log( sigmoide( nota(escolhida) − nota(rejeitada) ) )
```

Se a escolhida já está bem acima, a perda é quase zero. Se está abaixo, a perda é grande. Um exemplo com três medidas por resposta, e um avaliador que valoriza o acerto e se cansa de texto longo:

```py
import torch, torch.nn.functional as F

g = torch.Generator().manual_seed(64)
gosto = torch.tensor([2.0, 0.5, -1.0])  # acerto, educação, tamanho (ninguém vê isto)
a, b = torch.randn(600, 3, generator=g), torch.randn(600, 3, generator=g)
prefere_a = torch.rand(600, generator=g) < torch.sigmoid((a - b) @ gosto)
escolhida, rejeitada = torch.where(prefere_a[:, None], a, b), torch.where(
    prefere_a[:, None], b, a
)

nota = torch.nn.Linear(3, 1, bias=False)
otim = torch.optim.Adam(nota.parameters(), lr=0.05)
for _ in range(300):  # treina com 500 pares
    perda = -F.logsigmoid(nota(escolhida[:500]) - nota(rejeitada[:500])).mean()
    otim.zero_grad()
    perda.backward()
    otim.step()
print("gosto descoberto:", [round(v, 1) for v in nota.weight[0].tolist()])
print(
    f"acerta a escolha em {(nota(escolhida[500:]) > nota(rejeitada[500:])).float().mean():.0%} dos 100 pares novos"
)
```

```text
gosto descoberto: [2.1, 0.5, -0.9]
acerta a escolha em 82% dos 100 pares novos
```

Só com “esta ou aquela”, ele recuperou o gosto, bem de perto. Não chega a 100% porque o avaliador também hesita. Num LLM, a nota sai de uma camada extra no fim do próprio Transformer.

## RLHF, política de referência e PPO

Com o avaliador pronto, o ciclo é este:

**Uma volta do RLHF**

```fluxo
O modelo gera respostas para um lote de pedidos
O modelo de recompensa dá nota a cada uma
Desconta-se a distância em relação ao modelo de partida
Um passo pequeno aumenta a chance das respostas de nota alta
```

Em aprendizado por reforço, o modelo que age chama-se **política**. A **política de referência** é a cópia congelada do ponto de partida. Ela é a coleira: quem se afasta muito perde pontos. A distância é a [divergência KL](/conceitos/entropia-e-divergencia-kl), e o botão **β** diz quanto ela pesa. Com cinco estilos de resposta, dá para calcular o resultado final exato:

```py
import numpy as np

estilo = ["direta", "gentil", "longa", "bajuladora", "sem sentido"]
referencia = np.array([0.30, 0.30, 0.25, 0.10, 0.05])
recompensa = np.array([1.0, 1.1, 1.2, 1.6, 0.0])  # o avaliador gosta de bajulação
for beta in (2.0, 0.5, 0.1):
    p = referencia * np.exp(recompensa / beta)
    p /= p.sum()
    print(f"beta {beta}: " + " | ".join(f"{e} {v:.0%}" for e, v in zip(estilo, p)))
```

```text
beta 2.0: direta 28% | gentil 30% | longa 26% | bajuladora 13% | sem sentido 3%
beta 0.5: direta 22% | gentil 27% | longa 27% | bajuladora 24% | sem sentido 0%
beta 0.1: direta 1% | gentil 2% | longa 4% | bajuladora 93% | sem sentido 0%
```

Coleira curta (β alto), e o modelo quase não muda. Coleira longa demais, e ele corre atrás do defeito do avaliador. Esse é o assunto do [próximo artigo](/conceitos/riscos-do-treino-por-preferencia).

O **PPO** (*Proximal Policy Optimization*) é o algoritmo clássico do passo pequeno. Ele compara a chance da resposta agora e antes do passo, a **razão**, e **corta** o ganho quando ela passa de um limite, em geral 20%:

```py
def ganho(razao, vantagem, corte=0.2):  # vantagem: quanto a nota superou o esperado
    return min(razao * vantagem, np.clip(razao, 1 - corte, 1 + corte) * vantagem)

for razao in (1.0, 1.1, 1.2, 1.5, 3.0):
    print(f"razão {razao}: ganho {ganho(razao, vantagem=1.0):.1f}")
```

```text
razão 1.0: ganho 1.0
razão 1.1: ganho 1.1
razão 1.2: ganho 1.2
razão 1.5: ganho 1.2
razão 3.0: ganho 1.2
```

De 1,2 em diante, o ganho para de subir. Não há prêmio por exagerar num passo só.

## DPO e preferências pareadas

O RLHF pede quatro modelos na memória: política, referência, recompensa e um que estima o valor esperado. O **DPO** mostrou que dá para chegar ao mesmo objetivo direto dos pares, só com política e referência:

```text
perda = −log( sigmoide( β · ( avanço(escolhida) − avanço(rejeitada) ) ) )

avanço(y) = log da chance de y na política − log da chance de y na referência
```

Em palavras: aumente a chance da escolhida **mais** do que a da rejeitada, sempre em relação ao ponto de partida.

Para ver funcionando, treinamos um modelo minúsculo que é **indeciso**: diante de `Cabcd>`, metade das vezes copia, e metade inverte. As pessoas preferem a cópia.

```py mini.py
import torch, torch.nn as nn, torch.nn.functional as F

A = "abcdefghij"
VOCAB = A + "CIP>."
ID = {c: i for i, c in enumerate(VOCAB)}
TAREFAS = {
    "C": lambda s: s,
    "I": lambda s: s[::-1],
    "P": lambda s: "".join(A[(A.index(c) + 1) % 10] for c in s),
}

class Bloco(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.q, self.k, self.v, self.o = (nn.Linear(d, d) for _ in range(4))
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x):
        h = self.n1(x)
        q, k, v = (
            f(h).unflatten(-1, (4, -1)).transpose(1, 2) for f in (self.q, self.k, self.v)
        )
        x = x + self.o(
            F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).flatten(2)
        )
        return x + self.mlp(self.n2(x))

class MiniLM(nn.Module):
    def __init__(self, d=64, camadas=2):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(VOCAB), d), nn.Embedding(16, d)
        self.blocos = nn.Sequential(*(Bloco(d) for _ in range(camadas)))
        self.saida = nn.Linear(d, len(VOCAB))

    def forward(self, x):
        return self.saida(self.blocos(self.tok(x) + self.pos(torch.arange(x.size(1)))))
```

```py
import copy
from mini import *

def pares(n, g):
    s = ["".join(A[k] for k in l) for l in torch.randint(0, 10, (n, 4), generator=g)]
    monta = lambda f: torch.tensor([[ID[c] for c in "C" + x + ">" + f(x) + "."] for x in s])
    return monta(TAREFAS["C"]), monta(TAREFAS["I"])  # escolhida, rejeitada

def log_chance(m, x):  # soma só na resposta
    lp = m(x[:, :-1]).log_softmax(-1).gather(-1, x[:, 1:, None]).squeeze(-1)
    return lp[:, 5:].sum(1)

torch.manual_seed(64)
g = torch.Generator().manual_seed(64)
politica = MiniLM()
otim = torch.optim.AdamW(politica.parameters(), lr=3e-3)
for _ in range(500):  # o ponto de partida: 50% de cada
    x = torch.cat(pares(64, g))
    perda = -log_chance(politica, x).mean()
    otim.zero_grad()
    perda.backward()
    otim.step()

@torch.no_grad()
def chances():
    sim, nao = pares(500, torch.Generator().manual_seed(5))
    return f"copiar {log_chance(politica, sim).exp().mean():.0%} | inverter {log_chance(politica, nao).exp().mean():.1%}"

print("antes do DPO: ", chances())
referencia = copy.deepcopy(politica).requires_grad_(False)  # a cópia congelada
otim, beta = torch.optim.AdamW(politica.parameters(), lr=3e-4), 0.1
for passo in range(1, 41):
    sim, nao = pares(64, g)
    avanco = lambda x: log_chance(politica, x) - log_chance(referencia, x)
    perda = -F.logsigmoid(beta * (avanco(sim) - avanco(nao))).mean()
    otim.zero_grad()
    perda.backward()
    otim.step()
    if passo in (10, 40):
        print(f"após {passo} passos:", chances())
```

```text
antes do DPO:  copiar 47% | inverter 46.6%
após 10 passos: copiar 74% | inverter 16.2%
após 40 passos: copiar 77% | inverter 0.2%
```

A inversão quase sumiu. Some as duas chances na última linha: **não dá 100%**. Uma parte foi para respostas que ninguém pediu. A perda do DPO só cobra a **distância** entre as duas, e às vezes quem paga é a escolhida. Por isso, acompanhe também a chance da escolhida e a qualidade do texto gerado.

## Com a biblioteca TRL

A **TRL**, da Hugging Face, traz os dois métodos prontos. O `DPOTrainer` recebe três colunas: `prompt`, `chosen` e `rejected`. Um teste de fumaça, com dois passos, em um modelo pequeno:

```py
from datasets import Dataset, disable_progress_bars
from transformers import AutoModelForCausalLM, AutoTokenizer, PrinterCallback
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()
from trl import DPOConfig, DPOTrainer  # pip install trl

disable_progress_bars()

NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
tok = AutoTokenizer.from_pretrained(NOME, revision=REV)
modelo, ref = (
    AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32)
    for _ in range(2)
)
dados = Dataset.from_list(
    [
        {
            "prompt": [{"role": "user", "content": "Como cancelo a assinatura?"}],
            "chosen": [{"role": "assistant", "content": "Em Conta > Plano > Cancelar."}],
            "rejected": [{"role": "assistant", "content": "Que ótima pergunta! Cancelar é..."}],
        }
    ]
    * 4
)
ajustes = DPOConfig(
    "saida",
    beta=0.1,
    max_steps=2,
    per_device_train_batch_size=2,
    learning_rate=1e-5,
    report_to="none",
    save_strategy="no",
    disable_tqdm=True,
    use_cpu=True,
    bf16=False,
)
treinador = DPOTrainer(
    model=modelo, ref_model=ref, args=ajustes, train_dataset=dados, processing_class=tok
)
treinador.remove_callback(PrinterCallback)
print("passos dados:", treinador.train().global_step)
```

```text
passos dados: 2
```

Dois passos não ensinam nada. Servem para conferir que os dados estão no formato certo antes de gastar horas. E passe a referência você mesmo: sem o `ref_model`, esta versão da TRL (1.20) carrega outra cópia pelo **nome** do modelo, sem a revisão que você fixou. Com um modelo PEFT, a referência é dispensada, porque basta desligar o adaptador.

> [!sim] Faça o ajuste supervisionado antes
>
> Preferência refina quem já responde razoavelmente. Se nenhuma das duas respostas do par presta, o modelo aprende a escolher a menos ruim.

> [!nao] Começar pelo RLHF completo
>
> São mais modelos, mais botões e mais jeitos de dar errado. Para a maioria das equipes, DPO sobre um LoRA é o primeiro experimento.

> [!atencao] Os pares devem parecer com o seu modelo
>
> O DPO funciona melhor quando as respostas comparadas saíram do modelo que será treinado, ou de um parecido. Pares de outro modelo ensinam a evitar erros que o seu nem cometeria.
