> [!definicao]
>
> Nesta prática, você descobre quantos pedidos por segundo um serviço de linguagem aguenta **sem passar do limite de espera** combinado. O número que sai é a **capacidade**.

> [!analogia] A ponte com limite de peso
>
> A placa diz “máximo 10 toneladas”. Ninguém descobriu isso esperando a ponte cair. Os engenheiros puseram peso **aos poucos** e mediram o quanto ela dobrava. Primeiro, mais carros iguais. Depois, o mesmo número de carros, só que mais **pesados**. E a placa ficou **abaixo** do ponto em que a ponte começou a reclamar.

```animacao
ponte-com-limite-ml
```

## O desafio

Varie concorrência e tamanho de contexto separadamente. Escolha o maior throughput que ainda respeita um limite de p95.

## 1. A regra, antes do teste

**p95 de até 1 segundo**, para uma resposta de 4 tokens. O modelo é o SmolLM2 (135 milhões de parâmetros), rodando no processador. O serviço tem três atendentes, cada um com um núcleo:

```py
import time, numpy as np, torch
from concurrent.futures import ThreadPoolExecutor
from transformers import AutoModelForCausalLM
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()

LIMITE, ATENDENTES = 1.0, 3
torch.set_num_threads(1)
torch.manual_seed(70)
NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
modelo = AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32).eval()
servico = ThreadPoolExecutor(ATENDENTES)  # quem passa de 3 espera na fila

def responder(contexto, tokens=4):
    torch.set_num_threads(1)
    cache, entrada = None, torch.randint(100, 40000, (1, contexto))
    with torch.inference_mode():
        for _ in range(tokens):
            s = modelo(entrada, cache=cache, use_cache=True, logits_to_keep=1)
            cache = s.cache
            entrada = s.logits[:, -1].argmax(-1, keepdim=True)

def carga(concorrencia, contexto, pedidos=36):
    def cliente(_):  # pede, espera a resposta e pede de novo
        t = time.perf_counter()
        servico.submit(responder, contexto).result()
        return time.perf_counter() - t

    t = time.perf_counter()
    with ThreadPoolExecutor(concorrencia) as clientes:
        tempos = list(clientes.map(cliente, range(pedidos)))
    return pedidos / (time.perf_counter() - t), *np.percentile(tempos, [50, 95])

carga(3, 32, 6)
print("pronto para medir")  # aquecimento, fora da conta
```

```text
pronto para medir
```

## 2. Só a concorrência

O contexto fica em 64 tokens. Muda só o número de clientes ao mesmo tempo:

```py
def mostrar(nome, vazao, p50, p95):
    print(
        f"{nome:<22} {vazao:>5.1f} por s | p50 {p50:.2f} s | p95 {p95:.2f} s | {'ok' if p95 <= LIMITE else 'passou do limite'}"
    )

conc = {}
for c in (1, 2, 3, 6, 12):
    conc[c] = carga(c, 64)
    mostrar(f"{c} ao mesmo tempo", *conc[c])
melhor = max((c for c in conc if conc[c][2] <= LIMITE), key=lambda c: conc[c][0])
print("maior vazão dentro do limite:", melhor, "ao mesmo tempo")
```

```text
1 ao mesmo tempo         3.3 por s | p50 0.29 s | p95 0.40 s | ok
2 ao mesmo tempo         5.6 por s | p50 0.36 s | p95 0.38 s | ok
3 ao mesmo tempo         5.8 por s | p50 0.51 s | p95 0.55 s | ok
6 ao mesmo tempo         4.4 por s | p50 1.17 s | p95 2.14 s | passou do limite
12 ao mesmo tempo        4.8 por s | p50 2.43 s | p95 2.56 s | passou do limite
maior vazão dentro do limite: 3 ao mesmo tempo
```

De um para dois, a vazão subiu bastante. De dois para três, quase nada: os núcleos já disputam a mesma memória, e o programa que gera a carga também consome um pouco. De seis em diante, não há mais atendente livre. A vazão não cresce, e a espera dobra e dobra de novo. Tudo o que passou do ponto virou **fila**.

Olhe para dois e três: a vazão é parecida, e com dois a espera é menor. Com tão poucos pedidos, a diferença entre eles cabe no ruído.

## 3. Só o contexto

Agora são 3 clientes, sempre. Muda o tamanho da pergunta:

```py
for n in (32, 128, 256, 512): mostrar(f"contexto de {n}", *carga(3, n, 24))
```

```text
contexto de 32           5.1 por s | p50 0.59 s | p95 0.64 s | ok
contexto de 128          4.4 por s | p50 0.63 s | p95 0.83 s | ok
contexto de 256          3.3 por s | p50 0.86 s | p95 1.12 s | passou do limite
contexto de 512          1.9 por s | p50 1.51 s | p95 1.65 s | passou do limite
```

Com o mesmo número de clientes, uma pergunta 16 vezes maior derrubou a vazão para bem menos da metade e estourou o limite. Quem só testou perguntas curtas prometeu uma capacidade que não existe.

## O que concluir

- Para perguntas de 64 tokens, a escolha é **três ao mesmo tempo**: a maior vazão medida, com p95 perto da metade do limite. Dois também seria defensável.
- O serviço deve **recusar** o excesso em vez de enfileirar. Com seis clientes, ninguém ganhou nada, e todos esperaram mais.
- O limite vale para um tamanho de pergunta. Com 256 tokens, três ao mesmo tempo já não cabem no combinado. A placa da ponte precisa dizer os dois: quantos e de que peso.
- Prometa menos que o medido. Uma folga de 30% é um começo razoável, e quem confirma é o uso real.

## Limitação

São poucos pedidos por linha (24 a 36), em uma máquina que faz outras coisas ao mesmo tempo. O p95 disso é quase o segundo pior caso, e a ordem entre linhas parecidas pode mudar. Para decidir de verdade, use milhares de pedidos e repita em horários diferentes.

E o cliente do teste é educado: ele só pede de novo **depois** de receber. Gente de verdade continua chegando enquanto o serviço está lento, e a fila cresce mais do que aqui.

## Vá além

1. Faça os pedidos chegarem em ritmo fixo, sem esperar a resposta anterior. Em que ritmo a fila dispara?
2. Misture contextos: 90% de 64 tokens e 10% de 512. O que acontece com quem mandou a pergunta curta?
3. Repita com um atendente e três núcleos. A vazão muda? E o p50 com um cliente só?

> [!atencao] O teste também acha o limite do testador
>
> Se o programa que gera a carga divide os núcleos com o serviço, parte da lentidão é dele. Rode o testador em outra máquina sempre que puder.
