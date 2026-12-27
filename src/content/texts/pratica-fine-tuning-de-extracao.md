> [!definicao]
>
> Nesta prática, um modelo aberto de **135 milhões de parâmetros** aprende a extrair campos de tickets, na CPU. O rival é ele mesmo, sem treino, com **exemplos no prompt**.

> [!analogia] Etiquetar malas no aeroporto
>
> O funcionário novo recebe um cartão com quatro etiquetas prontas e imita o jeito de escrever. A forma fica perfeita, e o destino vai errado, porque ele copia o do cartão. Depois de uma manhã com um colega que corrige cada uma, ele passa a **ler** a passagem. Só tropeça no que não apareceu naquela manhã.

```animacao
etiquetar-malas-ml
```

## O desafio

Ajuste um modelo pequeno para extrair campos de tickets. Compare com exemplos no prompt em mensagens de clientes nunca vistos.

## O que preparar

`pip install torch transformers peft`. O modelo é o [SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct), de licença Apache 2.0, com uns 270 MB para baixar. Ele foi feito sobretudo para inglês, o que torna o teste em português mais duro. O ajuste usa [LoRA](/conceitos/lora), que treina uma fração pequena dos pesos; o próximo módulo explica como.

## 1. Tickets inventados, clientes separados

Cada cliente tem um **molde** de escrita. Os moldes do teste e a quarta frase de cada assunto não aparecem no treino.

```py tickets.py
import json, random

TEMA = {
    "login": [
        "não consigo entrar",
        "minha senha não funciona",
        "o acesso foi negado",
        "a tela de login trava",
    ],
    "relatorio": [
        "o relatório sai em branco",
        "o gráfico do mês sumiu",
        "a planilha exportada vem vazia",
        "o relatório mensal não abre",
    ],
    "cobranca": [
        "o boleto veio com valor errado",
        "fui cobrado duas vezes",
        "a fatura não chegou",
        "a cobrança do cartão está errada",
    ],
    "api": [
        "a API devolve erro 500",
        "o webhook parou de chegar",
        "a integração caiu",
        "o token da API expirou",
    ],
}
URGENCIA = {
    "alta": ["parou tudo aqui", "é urgente", "preciso para hoje", "a equipe está parada"],
    "baixa": ["sem pressa", "pode ser semana que vem", "quando der", "não é urgente"],
}
TREINO = [
    "Oi, {p}. {u}. Pedido {n}.",
    "Pedido {n}: {p}, {u}.",
    "{u}! {p} (pedido {n}).",
    "Bom dia. No pedido {n}, {p}. {u}, obrigado.",
    "{p}... {u}... pedido {n}",
    "Olá, sou o Beto. {p}. Pedido {n}. {u}.",
]
NOVOS = [
    "Pessoal, {p} desde ontem. {u}. É o pedido {n}, valeu!",
    "Assunto: pedido {n}. {p}, {u}. Grata, Lia",
    "Boa tarde! Sobre o {n}: {p}. {u}.",
]

def gerar(moldes, frases, n, semente):
    r = random.Random(semente)
    saida = []
    for _ in range(n):
        t, u, num = r.choice(list(TEMA)), r.choice(list(URGENCIA)), r.randint(1000, 9999)
        texto = r.choice(moldes).format(
            p=TEMA[t][r.choice(frases)], u=URGENCIA[u][r.choice(frases)], n=num
        )
        saida.append((texto, {"tema": t, "urgencia": u, "pedido": num}))
    return saida

treino, teste = gerar(TREINO, [0, 1, 2], 200, 62), gerar(NOVOS, [3], 36, 63)
```

```py
from tickets import *
print(len(treino), "de treino,", len(teste), "de teste")
for t, y in (treino[0], teste[0]): print(t, "=>", json.dumps(y))
```

```text
200 de treino, 36 de teste
Bom dia. No pedido 4901, o gráfico do mês sumiu. preciso para hoje, obrigado. => {"tema": "relatorio", "urgencia": "alta", "pedido": 4901}
Assunto: pedido 5818. o token da API expirou, não é urgente. Grata, Lia => {"tema": "api", "urgencia": "baixa", "pedido": 5818}
```

## 2. O modelo e a correção por campo

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()

NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
tok = AutoTokenizer.from_pretrained(NOME, revision=REV, padding_side="left")
modelo = AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32)

def prompt(texto, exemplos=()):
    msgs = [
        {
            "role": "system",
            "content": "Extraia tema, urgencia e pedido do ticket. Responda em JSON.",
        }
    ]
    for t, y in exemplos:
        msgs += [
            {"role": "user", "content": t},
            {"role": "assistant", "content": json.dumps(y)},
        ]
    return tok.apply_chat_template(
        msgs + [{"role": "user", "content": texto}], tokenize=False, add_generation_prompt=True
    )

@torch.no_grad()
def responder(m, exemplos=()):
    m.eval()
    saida = []
    for i in range(0, len(teste), 12):
        e = tok(
            [prompt(t, exemplos) for t, _ in teste[i : i + 12]],
            return_tensors="pt",
            padding=True,
        )
        g = m.generate(**e, max_new_tokens=30, do_sample=False, pad_token_id=tok.pad_token_id)
        saida += tok.batch_decode(g[:, e.input_ids.shape[1] :], skip_special_tokens=True)
    return saida

def corrigir(respostas):
    linhas = []
    for r, (_, certo) in zip(respostas, teste):
        try:
            d = json.loads(r)
        except ValueError:
            d = None
        ok = {k: isinstance(d, dict) and d.get(k) == v for k, v in certo.items()}
        linhas.append({"json": isinstance(d, dict), **ok, "tudo": all(ok.values())})
    return {k: sum(l[k] for l in linhas) for k in linhas[0]}

placar = {"base, só a instrução": responder(modelo)}
print("primeira resposta:", repr(placar["base, só a instrução"][0][:70]))
print(corrigir(placar["base, só a instrução"]))
```

```text
primeira resposta: 'Extraia tema, urgencia e pedido do ticket. Responda em JSON.'
{'json': 0, 'tema': 0, 'urgencia': 0, 'pedido': 0, 'tudo': 0}
```

Só com a instrução, ele não acerta nem o formato. É um modelo muito pequeno.

## 3. O rival: exemplos no prompt

Um exemplo de cada tema, tirado do **treino**, com as duas urgências presentes:

```py
exemplos = [
    next(x for x in treino if x[1]["tema"] == t and x[1]["urgencia"] == u)
    for t, u in zip(TEMA, ("alta", "baixa", "baixa", "alta"))
]
placar["base, 4 exemplos"] = responder(modelo, exemplos)
print(corrigir(placar["base, 4 exemplos"]))
print(
    "temas que ele respondeu:",
    sorted({r.split('"')[3] for r in placar["base, 4 exemplos"] if r.count('"') > 3}),
)
```

```text
{'json': 36, 'tema': 15, 'urgencia': 20, 'pedido': 36, 'tudo': 14}
temas que ele respondeu: ['cobranca', 'equipe', 'pedido', 'relatorio', 'tela', 'token']
```

## 4. O ajuste

O pedido recebe **-100**, e só o JSON e o token de fim entram na perda.

```py
from peft import LoraConfig, get_peft_model

torch.manual_seed(62)
r = random.Random(62)
ajustado = get_peft_model(
    modelo,
    LoraConfig(r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"),
)
otim = torch.optim.AdamW([p for p in ajustado.parameters() if p.requires_grad], lr=2e-3)

ajustado.train()
for passo in range(28):
    ids, alvo = [], []
    for texto, y in r.sample(treino, 6):
        p, c = tok(prompt(texto)).input_ids, tok(json.dumps(y) + tok.eos_token).input_ids
        ids.append(p + c)
        alvo.append([-100] * len(p) + c)
    L = max(map(len, ids))
    cheio = lambda v, x: torch.tensor([i + [x] * (L - len(i)) for i in v])
    perda = ajustado(
        input_ids=cheio(ids, tok.pad_token_id),
        labels=cheio(alvo, -100),
        attention_mask=cheio([[1] * len(i) for i in ids], 0),
    ).loss
    perda.backward()
    otim.step()
    otim.zero_grad()
    if passo % 9 == 0:
        print(f"passo {passo:>2}: perda {perda.item():.3f}")
```

```text
passo  0: perda 1.726
passo  9: perda 0.362
passo 18: perda 0.069
passo 27: perda 0.090
```

## 5. O placar

```py
placar["ajustado, só a instrução"] = responder(ajustado)
print(f"acertos em {len(teste)} tickets")
for nome, resp in placar.items():
    print(f"{nome:<25}", corrigir(resp))
print()
for (t, y), resp in zip(teste, placar["ajustado, só a instrução"]):
    if resp != json.dumps(y):
        print("ticket:", t)
        print("  saiu:", resp)
        break
```

```text
acertos em 36 tickets
base, só a instrução      {'json': 0, 'tema': 0, 'urgencia': 0, 'pedido': 0, 'tudo': 0}
base, 4 exemplos          {'json': 36, 'tema': 15, 'urgencia': 20, 'pedido': 36, 'tudo': 14}
ajustado, só a instrução  {'json': 36, 'tema': 36, 'urgencia': 13, 'pedido': 36, 'tudo': 13}

ticket: Assunto: pedido 5818. o token da API expirou, não é urgente. Grata, Lia
  saiu: {"tema": "api", "urgencia": "alta", "pedido": 5818}
```

O total empatou, e os campos contam histórias opostas. O que há com a urgência do ajustado?

```py
from collections import Counter

print(
    Counter(
        (y["urgencia"], json.loads(r)["urgencia"])
        for (_, y), r in zip(teste, placar["ajustado, só a instrução"])
    )
)
```

```text
Counter({('baixa', 'alta'): 23, ('alta', 'alta'): 13})
```

Cada par é (certo, respondido). Ele diz “alta” para **todos**. No treino, “é urgente” sempre queria dizer alta. No teste, a frase nova é “**não** é urgente”, e ele nunca viu essa negação.

## O que concluir

- Os quatro exemplos no prompt resolveram o **formato** e a cópia do número. No tema, o modelo inventou rótulos fora da lista, como `equipe` e `token`.
- O ajuste resolveu o **tema** por completo, em clientes e frases que não estavam no treino.
- Na **urgência**, o ajuste foi pior que o rival. A culpa é do conjunto de treino: faltou negação. O conserto é escrever exemplos com “não é urgente” e “não precisa ser hoje”, e medir em um **teste novo**, porque este já foi visto.
- A linha “tudo” diria empate, e ninguém descobriria nada. Olhe por campo.

## Limitação

Os tickets saíram de moldes, e texto de gente é muito mais variado. São 36 casos, **uma** semente e uma única frase nova por assunto: outra execução muda alguns acertos, e uma frase infeliz derruba um campo inteiro. No tema, a sorte ajudou: as frases novas trazem a palavra do rótulo, como “login” e “API”. E o rival foi fraco por causa do tamanho. Um modelo maior, com os mesmos quatro exemplos no prompt, pode dispensar o ajuste. Compare sempre com o **melhor** prompt que você puder pagar.

## Vá além

1. Ponha a negação no treino, crie novos moldes de teste e rode de novo. A urgência volta?
2. Peça os rótulos permitidos na instrução dos quatro exemplos. O rival melhora no tema?
3. Ponha no teste um ticket **sem** número. O que o modelo inventa? Como você ensinaria a responder `null`?

> [!atencao] Regra para o que é regra, modelo para o que é linguagem
>
> O número do pedido tem formato fixo, e uma expressão regular acerta sempre. O tema depende de entender a frase. Dividir a tarefa assim costuma render mais que aumentar o modelo.
