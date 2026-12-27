> [!definicao]
>
> **Aprendizado contrastivo** ensina um modelo a gerar [embeddings](/conceitos/embeddings) mostrando **comparações**: estes dois combinam, **aproxime**; estes dois não, **afaste**. Ninguém precisa dizer qual é o vetor certo.

> [!analogia] Reconhecer gêmeos
>
> No primeiro dia, a professora confunde os gêmeos Caio e Davi. Vê-los ao lado de um adulto não ajuda em nada: a diferença é óbvia. O que ensina é ver **os dois juntos** e notar a pinta no queixo. E, se alguém trocar os crachás, ela aprende **errado**, com toda a convicção.

```animacao
reconhecer-gemeos-ml
```

## Pares positivos e negativos difíceis

- **Positivo**: par que combina. Uma pergunta e a sua resposta; duas frases que dizem o mesmo; duas fotos do mesmo item.
- **Negativo**: par que não combina. Sorteado, costuma ser óbvio.
- **Negativo difícil**: parece certo e não é. Para “como **cancelo** o plano?”, o texto “como **contratar** o plano” divide quase todas as palavras e responde outra coisa.

Vamos ao material: oito assuntos, com cinco jeitos de dizer cada um. A última frase de cada linha fica guardada para o teste.

```py contraste.py
import torch
from torch import nn

assuntos = [
    [
        "quero cancelar o plano",
        "encerrar minha assinatura",
        "parar de assinar o serviço",
        "cancelamento da assinatura",
        "encerrar o plano",
    ],
    [
        "segunda via do boleto",
        "emitir outra fatura",
        "imprimir a fatura novamente",
        "baixar boleto de novo",
        "outra via da fatura",
    ],
    [
        "esqueci minha senha",
        "não consigo fazer login",
        "recuperar o acesso",
        "trocar a senha perdida",
        "recuperar senha esquecida",
    ],
    [
        "cobrança em dobro no cartão",
        "fui cobrado duas vezes",
        "valor repetido no extrato",
        "pagamento duplicado",
        "cartão cobrado em dobro",
    ],
    [
        "o aplicativo trava ao abrir",
        "app fecha sozinho",
        "a tela congela no celular",
        "programa não abre",
        "aplicativo congela e fecha",
    ],
    [
        "mudar o endereço de entrega",
        "corrigir o local da entrega",
        "entregar em outra rua",
        "atualizar meu cep",
        "trocar o endereço e cep",
    ],
    [
        "onde está meu pedido",
        "rastrear a encomenda",
        "o pacote não chegou",
        "acompanhar o envio",
        "rastrear pedido que não chegou",
    ],
    [
        "falar com um atendente",
        "quero conversar com uma pessoa",
        "telefone do suporte",
        "atendimento humano",
        "conversar com atendente humano",
    ],
]
vocab = {
    p: i for i, p in enumerate(sorted({p for a in assuntos for f in a for p in f.split()}))
}
ids = lambda f: torch.tensor([vocab[p] for p in f.split()])

class Codificador(nn.Module):
    def __init__(self, n=32):
        super().__init__()
        self.palavras = nn.EmbeddingBag(
            len(vocab), n, mode="mean"
        )  # média dos vetores das palavras

    def forward(self, frases):
        t = [ids(f) for f in frases]
        inicio = torch.tensor([0] + [len(x) for x in t[:-1]]).cumsum(0)
        return nn.functional.normalize(self.palavras(torch.cat(t), inicio), dim=1)

def acerto(rede):
    with torch.no_grad():
        base = rede([f for a in assuntos for f in a[:4]])
        novas = rede([a[4] for a in assuntos])
        return ((novas @ base.T).argmax(1) // 4 == torch.arange(8)).sum().item()

torch.manual_seed(1)
print(len(vocab), "palavras | acertos sem treino:", acerto(Codificador()), "de 8")
```

```text
94 palavras | acertos sem treino: 5 de 8
```

Sem treino, ela já acerta cinco. Os vetores são sorteados, e frases que dividem palavras dividem pedaços do vetor. Falta aprender que “segunda via” e “imprimir novamente” são a mesma coisa.

## Triplet loss e InfoNCE

A **triplet loss** olha três frases: a **âncora**, uma que combina e uma que não. O par certo precisa ganhar por uma **margem**:

```text
perda = máximo( 0, distância(âncora, positiva) − distância(âncora, negativa) + margem )
```

```py
trinca = lambda dp, dn, margem=0.3: max(0.0, dp - dn + margem)
for nome, dp, dn in [
    ("negativo óbvio", 0.2, 1.4),
    ("negativo difícil", 0.2, 0.3),
    ("ordem trocada", 0.9, 0.3),
]:
    print(f"{nome:<17} perda {trinca(dp, dn):.1f}")
```

```text
negativo óbvio    perda 0.0
negativo difícil  perda 0.2
ordem trocada     perda 0.9
```

O negativo óbvio deu perda **zero**: a rede não aprende nada com ele. É o adulto ao lado do gêmeo.

A **InfoNCE** olha o lote inteiro de uma vez. Com 8 pares, cada frase tem uma parceira e 7 erradas, de graça. Vira uma **prova de múltipla escolha**, e a perda é a [entropia cruzada](/conceitos/funcoes-de-perda) de sempre:

```py contraste.py
def infonce(a, b, temperatura=0.1):
    notas = a @ b.T / temperatura                       # lote x lote: todos contra todos
    return nn.functional.cross_entropy(notas, torch.arange(len(a)))       # a certa está na diagonal

a = nn.functional.normalize(torch.tensor([[1.0, 0.1], [0.1, 1.0], [-1.0, 0.2]]), dim=1)
print("pares alinhados:  ", round(infonce(a, a).item(), 4))
print("pares trocados:   ", round(infonce(a, a[[1, 2, 0]]).item(), 4))
```

```text
pares alinhados:   0.0003
pares trocados:    12.2023
```

A **temperatura** regula a exigência. Baixa, a rede se concentra nos negativos mais parecidos. Alta, trata todos quase por igual.

## Negativos no lote e falsos negativos

Aproveitar o resto do lote é barato: cada frase nova serve de negativo para todas as outras. A armadilha é o par que **combina** e entrou como errado, o **falso negativo**. É o crachá trocado.

Ele aparece de dois jeitos: duas frases do mesmo assunto caem no mesmo lote, ou alguém procura negativos difíceis com uma busca e pega um texto que, na verdade, **respondia** à pergunta. Vamos simular o segundo. A quarta frase de cada assunto entra como negativo difícil: primeiro do assunto **errado**, como deve ser, e depois do **próprio** assunto.

```py contraste.py
def treinar(rotulo_errado, semente, passos=150):
    torch.manual_seed(semente)
    rede = Codificador()
    otim = torch.optim.Adam(rede.parameters(), lr=0.02)
    for _ in range(passos):
        i, j = torch.randperm(3)[:2].tolist()  # duas frases do mesmo assunto
        a, b = rede([f[i] for f in assuntos]), rede(
            [f[j] for f in assuntos]
        )  # lote: um exemplo por assunto
        dificil = rede([assuntos[k if rotulo_errado else (k + 3) % 8][3] for k in range(8)])
        notas = torch.cat([a @ b.T, (a * dificil).sum(1, keepdim=True)], 1) / 0.1
        perda = nn.functional.cross_entropy(notas, torch.arange(8))
        otim.zero_grad()
        perda.backward()
        otim.step()
    with torch.no_grad():
        quarta = rede([f[3] for f in assuntos])
        irmas = torch.stack([rede(f[:3]) for f in assuntos]).mean(1)
        return acerto(rede), (quarta * irmas).sum(1).mean().item()

for nome, errado in [("negativos corretos", False), ("falsos negativos", True)]:
    r = torch.tensor([treinar(errado, s) for s in range(5)]).mean(0).tolist()
    print(
        f"{nome:<19} acertos {r[0]:.1f} de 8 | semelhança da 4ª frase com as irmãs {r[1]:.2f}"
    )
```

```text
negativos corretos  acertos 7.6 de 8 | semelhança da 4ª frase com as irmãs 0.12
falsos negativos    acertos 7.4 de 8 | semelhança da 4ª frase com as irmãs -0.18
```

Com os rótulos corretos, os 8 assuntos se separam quase todos. Com os crachás trocados, a quarta frase foi **empurrada para longe** da própria família: semelhança negativa. E olhe o placar: 7,6 contra 7,4 é um empate. A nota geral quase não mudou, e o estrago ficou escondido em um canto.

Por isso, confira com os olhos uma amostra dos negativos difíceis antes de treinar. O “errado mais parecido” que uma busca traz muitas vezes está **certo**, e só não tinha rótulo.

> [!sim] Lote variado antes de lote grande
>
> Um lote maior traz mais negativos e, com assuntos repetidos, mais falsos negativos também. Monte lotes com **um exemplo por assunto** ou ignore os iguais.

> [!atencao] A comparação ensina o que você comparar
>
> Se os positivos forem “mesma pergunta em outras palavras”, o modelo aprende **paráfrase**. Se forem “pergunta e resposta”, aprende **busca**. Usar um no lugar do outro dá um modelo bom na prova errada.
