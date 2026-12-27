> [!definicao]
>
> O **autograd** é a parte do PyTorch que calcula gradientes. Ele **grava** cada conta feita com tensores marcados e, quando você pede, percorre a gravação **de trás para a frente**, aplicando a [regra da cadeia](/conceitos/gradiente-e-regra-da-cadeia).

> [!analogia] A filmadora ligada
>
> Você ensaia uma dança com a filmadora **gravando**. Errou o final? Passe a fita **ao contrário** e veja qual passo causou o tropeço. Rebobinar gasta a fita: para analisar outra vez, grave de novo. E no dia em que só quer dançar, **desligue** a câmera. Sobra bateria.

```animacao
filmadora-ligada-ml
```

## requires_grad e o grafo dinâmico

Marque um tensor com `requires_grad=True`, e tudo o que nascer dele entra na gravação:

```py
import torch

w = torch.tensor(3.0, requires_grad=True)
x = torch.tensor(2.0)
erro = (w * x - 10) ** 2
print("erro:", erro.item())
print("última conta gravada:", type(erro.grad_fn).__name__)

erro.backward()
print("inclinação em w:", w.grad.item())
```

```text
erro: 16.0
última conta gravada: PowBackward0
inclinação em w: -16.0
```

Confira na mão: o palpite é 6, faltam 4, e a inclinação é 2 × (−4) × 2 = −16. Só `w` ganhou `.grad`, porque só ele foi marcado.

A gravação se chama **grafo**, e ele é **dinâmico**: nasce de novo cada vez que o código roda. Então um `if` ou um `for` do Python funciona sem cerimônia:

```py
def f(v):
    return v ** 2 if v > 0 else -5 * v      # caminhos diferentes, grafos diferentes

for valor in (3.0, -3.0):
    v = torch.tensor(valor, requires_grad=True)
    f(v).backward()
    print(f"em {valor}: inclinação {v.grad.item()}")
```

```text
em 3.0: inclinação 6.0
em -3.0: inclinação -5.0
```

## backward e acúmulo de gradientes

O `backward()` **soma** no `.grad`. Ele não apaga o que estava lá.

```py
w = torch.tensor(3.0, requires_grad=True)
for vez in range(3):
    ((w * x - 10) ** 2).backward()
    print(f"depois de {vez + 1} backward: {w.grad.item()}")
w.grad = None                               # é o que o zero_grad() faz
```

```text
depois de 1 backward: -16.0
depois de 2 backward: -32.0
depois de 3 backward: -48.0
```

Parece defeito, e é útil: dá para juntar o gradiente de vários lotes pequenos como se fossem um lote grande. É o [acúmulo de gradientes](/conceitos/treinar-mais-rapido-na-gpu). O preço é ter de **limpar** antes de cada passo.

Outro tropeço: rebobinar a mesma fita duas vezes. Depois do `backward()`, o PyTorch solta a memória da gravação.

```py
erro = torch.exp(w * x)
erro.backward()
erro.backward()
```

```text
RuntimeError: Trying to backward through the graph a second time (or directly access saved tensors after they have already been freed). Saved intermediate values of the graph are freed when you call .backward() or autograd.grad(). Specify retain_graph=True if you need to backward through the graph a second time or if you need to access saved tensors after calling backward.
```

Na maioria dos casos, a cura não é o `retain_graph=True` da mensagem. É refazer a ida: um `forward` para cada `backward`.

## detach, no_grad e inference_mode

Gravar custa memória. Às vezes você não quer gravar nada:

```py
w = torch.randn(3, requires_grad=True)
saida = (w * 2).sum()

print("detach:        ", saida.detach().requires_grad)
with torch.no_grad():
    print("no_grad:       ", (w * 2).requires_grad)
with torch.inference_mode():
    r = w * 2
    print("inference_mode:", r.requires_grad, "| é tensor de inferência:", r.is_inference())
```

```text
detach:         False
no_grad:        False
inference_mode: False | é tensor de inferência: True
```

| Ferramenta | O que faz | Quando |
| --- | --- | --- |
| `t.detach()` | Tira **este** tensor da gravação | Guardar a perda para um gráfico; tratar um valor como fixo |
| `torch.no_grad()` | Desliga a gravação em um **trecho** | Atualizar pesos à mão; validação |
| `torch.inference_mode()` | Desliga e ainda dispensa anotações internas | Previsão pura; o resultado não pode voltar para um treino |

A terceira é a mais econômica e a mais rígida. Se você tentar usar o resultado em uma conta com gradiente, ela reclama. Na dúvida, `no_grad`.

> [!nao] Guardar a perda inteira em uma lista
>
> `historico.append(perda)` guarda junto a fita de cada passo, e a memória cresce até acabar. Use `historico.append(perda.item())`, que guarda só o número.

> [!atencao] Mexer em um peso exige câmera desligada
>
> Um tensor marcado não aceita alteração no próprio lugar com a gravação ligada, como em `w -= 0.1 * w.grad`. Faça dentro de `torch.no_grad()`. É assim que os otimizadores trabalham por dentro.
