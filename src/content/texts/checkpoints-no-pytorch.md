> [!definicao]
>
> Um **checkpoint** é uma fotografia do treino gravada em disco. Com ele, você **retoma** depois de uma queda, **volta** para a melhor versão e **entrega** o modelo para outro programa usar.

> [!analogia] O ponto de salvar do videogame
>
> Antes do chefão, você salva. O jogo não guarda só a fase: guarda a **vida**, a **mochila** e as **missões** abertas. Se guardasse só o mapa, você voltaria no lugar certo e de mãos vazias. No treino, os pesos são o mapa. A mochila é o estado do **otimizador**.

```animacao
ponto-de-salvar-ml
```

## state_dict do modelo e do otimizador

O **`state_dict`** é um dicionário: o nome de cada peça e o seu tensor.

```py
import torch
from torch import nn

torch.manual_seed(0)
rede = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
otim = torch.optim.Adam(rede.parameters(), lr=0.01)
print({k: tuple(v.shape) for k, v in rede.state_dict().items()})

rede(torch.randn(16, 4)).sum().backward()
otim.step()
print("o Adam guarda, para cada peso:", list(otim.state_dict()["state"][0]))
```

```text
{'0.weight': (8, 4), '0.bias': (8,), '2.weight': (2, 8), '2.bias': (2,)}
o Adam guarda, para cada peso: ['step', 'exp_avg', 'exp_avg_sq']
```

O Adam anota as médias dos gradientes passados (`exp_avg` e `exp_avg_sq`). Essa memória acerta o tamanho de cada passo. Perdê-la é voltar sem a mochila.

Salvar e carregar só para **usar** o modelo:

```py
torch.save(rede.state_dict(), "pesos.pt")

outra = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))      # mesma arquitetura
outra.load_state_dict(torch.load("pesos.pt", weights_only=True))
outra.eval()
x = torch.randn(3, 4)
print("mesma resposta?", torch.equal(rede(x), outra(x)))
```

```text
mesma resposta? True
```

O arquivo tem os **números**, e não a receita da rede. Quem carrega precisa criar a mesma arquitetura antes. Se ela mudou, o erro diz qual peça não encaixa:

```py
nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 2)).load_state_dict(
    torch.load("pesos.pt", weights_only=True)
)
```

```text
RuntimeError: Error(s) in loading state_dict for Sequential:
	size mismatch for 0.weight: copying a param with shape torch.Size([8, 4]) from checkpoint, the shape in current model is torch.Size([16, 4]).
	size mismatch for 0.bias: copying a param with shape torch.Size([8]) from checkpoint, the shape in current model is torch.Size([16]).
	size mismatch for 2.weight: copying a param with shape torch.Size([2, 8]) from checkpoint, the shape in current model is torch.Size([2, 16]).
```

## Scheduler, época e estado dos geradores

Para **continuar** o treino, guarde tudo o que muda durante ele:

| Peça | Se faltar |
| --- | --- |
| Pesos | Não há o que retomar |
| Estado do otimizador | O Adam esquece as médias e dá passos desajeitados no começo |
| Estado do scheduler | A taxa de aprendizado volta ao início do plano |
| Época | Você não sabe quanto falta |
| Estado dos geradores de números aleatórios | O embaralhamento e o dropout seguem outro caminho |

O **scheduler** é o plano que muda a [taxa de aprendizado](/conceitos/taxa-de-aprendizado-e-convergencia) ao longo do treino. O **gerador** é a fonte dos sorteios.

```py
def salvar(caminho, epoca, melhor):
    torch.save(
        {
            "epoca": epoca,
            "melhor": melhor,
            "rede": rede.state_dict(),
            "otim": otim.state_dict(),
            "plano": plano.state_dict(),
            "gerador": torch.get_rng_state(),
        },
        caminho,
    )

def carregar(caminho):
    c = torch.load(caminho, weights_only=True)
    rede.load_state_dict(c["rede"])
    otim.load_state_dict(c["otim"])
    plano.load_state_dict(c["plano"])
    torch.set_rng_state(c["gerador"])
    return c["epoca"], c["melhor"]

plano = torch.optim.lr_scheduler.CosineAnnealingLR(otim, T_max=10)
for _ in range(4):
    otim.step()
    plano.step()
salvar("ultimo.pt", epoca=4, melhor=0.31)
sorteio = torch.rand(2)

for _ in range(3):  # o treino segue e muda tudo
    otim.step()
    plano.step()
print("antes de carregar:", otim.param_groups[0]["lr"])
print("época e melhor:", carregar("ultimo.pt"), "| taxa:", round(otim.param_groups[0]["lr"], 6))
print("próximo sorteio repetido?", torch.equal(sorteio, torch.rand(2)))
```

```text
antes de carregar: 0.0020610737385376348
época e melhor: (4, 0.31) | taxa: 0.006545
próximo sorteio repetido? True
```

Com placa de vídeo, some `torch.cuda.get_rng_state_all()`. Se você sorteia com NumPy ou com o módulo `random`, eles têm estado próprio e também precisam entrar.

## Melhor checkpoint e retomada

O último não é sempre o melhor. Guarde **dois** arquivos:

```py
historico = [0.52, 0.41, 0.36, 0.38, 0.40, 0.43]        # perda de validação por época
melhor, paciencia, sem_melhora = float("inf"), 3, 0
for epoca, perda in enumerate(historico, 1):
    novo = perda < melhor
    melhor, sem_melhora = (perda, 0) if novo else (melhor, sem_melhora + 1)
    print(f"época {epoca}: {perda:.2f} | grava ultimo.pt" + (" e melhor.pt" if novo else ""))
    if sem_melhora == paciencia:
        print("três épocas sem melhorar: parar e usar melhor.pt")
        break
```

```text
época 1: 0.52 | grava ultimo.pt e melhor.pt
época 2: 0.41 | grava ultimo.pt e melhor.pt
época 3: 0.36 | grava ultimo.pt e melhor.pt
época 4: 0.38 | grava ultimo.pt
época 5: 0.40 | grava ultimo.pt
época 6: 0.43 | grava ultimo.pt
três épocas sem melhorar: parar e usar melhor.pt
```

- **`ultimo.pt`** serve para **retomar** depois de uma queda.
- **`melhor.pt`** serve para **usar**. Ele foi escolhido pela **validação**, e o teste continua fechado.

Grave em um arquivo temporário e renomeie com `os.replace`. Se a luz cair no meio da gravação, o checkpoint anterior continua inteiro.

> [!nao] Carregar checkpoint de desconhecido com weights_only=False
>
> O formato antigo usa *pickle*, que pode **executar código** ao abrir o arquivo. O padrão `weights_only=True` aceita só tensores e tipos básicos. Se um arquivo da internet pedir para desligar essa proteção, desconfie dele.

> [!atencao] Escreva a receita junto dos números
>
> Guarde no checkpoint também a configuração: tamanhos das camadas, vocabulário, média e desvio da normalização, versão do código. Daqui a seis meses, `pesos_final_v2.pt` sozinho não diz a ninguém como usá-lo.
