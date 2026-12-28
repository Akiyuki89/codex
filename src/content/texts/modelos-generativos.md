> [!definicao]
>
> Um **modelo generativo** aprende **como os dados se espalham** e sorteia exemplos **novos** com a mesma cara. As três famílias mais conhecidas para imagens são o **autoencoder variacional** (*VAE*), a **rede adversária** (*GAN*) e os **modelos de difusão**.

> [!analogia] Três alunos de desenho
>
> Todos precisam desenhar gatos que nunca existiram. A primeira **resume** cada gato num bilhete (“gordo, listrado, bravo”) e redesenha a partir do bilhete. O segundo tenta **enganar a professora**, que diz “este é falso!” até não conseguir mais. A terceira pega uma folha toda **rabiscada** e vai **apagando** o que não parece gato.

```animacao
tres-alunos-de-desenho-ml
```

## O mesmo problema para os três

Para enxergar o que cada um faz, os “dados” serão pontos num papel: oito bolinhas em círculo. Um bom gerador cria pontos **dentro** das bolinhas e visita **todas** as oito.

```py criar.py
import torch
from torch import nn

ang = torch.arange(8) * torch.pi / 4
CENTROS = torch.stack([ang.cos(), ang.sin()], 1) * 2

def reais(n):
    return CENTROS[torch.randint(8, (n,))] + 0.1 * torch.randn(n, 2)

def rede(entra, sai, n=128):
    return nn.Sequential(
        nn.Linear(entra, n), nn.ReLU(), nn.Linear(n, n), nn.ReLU(), nn.Linear(n, sai)
    )

def conferir(nome, x):
    dist, qual = torch.cdist(x, CENTROS).min(1)
    vezes = torch.bincount(qual[dist < 0.4], minlength=8)
    print(
        f"{nome:<18} dentro de uma bolinha: {(dist < 0.4).float().mean():>4.0%} | bolinhas visitadas: {(vezes > len(x) / 100).sum()} de 8"
    )

torch.manual_seed(77)
conferir("dados de verdade", reais(2000))
```

```text
dados de verdade   dentro de uma bolinha: 100% | bolinhas visitadas: 8 de 8
```

## VAE: resumir e sortear

Um **autoencoder** tem duas partes: o *encoder* aperta o exemplo em poucos números, e o *decoder* o reconstrói. Só isso não cria nada novo, porque um resumo sorteado ao acaso cairia num canto sem sentido.

O **variacional** arruma esse espaço. Cada exemplo vira uma **nuvem**, e não um ponto, e todas as nuvens são empurradas para perto do centro. Assim, qualquer sorteio perto do centro vira algo plausível. O que se maximiza é o **ELBO**:

```text
ELBO = qualidade da reconstrução − distância entre a nuvem e o sino padrão (KL)
```

O nome diz que ele é um **limite inferior** (*lower bound*) da chance que o modelo dá aos dados: subir o ELBO empurra essa chance para cima. A distância é a [divergência KL](/conceitos/entropia-e-divergencia-kl).

```py criar.py
cod, dec = rede(2, 4), rede(2, 2)  # exemplo → média e largura; resumo → exemplo
otim = torch.optim.Adam([*cod.parameters(), *dec.parameters()], 1e-3)
for _ in range(3000):
    x = reais(256)
    media, log_var = cod(x).chunk(2, dim=1)
    z = media + torch.randn_like(media) * (log_var / 2).exp()  # sorteia um ponto da nuvem
    reconstruir = (dec(z) - x).pow(2).sum(1).mean()
    kl = 0.5 * (media**2 + log_var.exp() - log_var - 1).sum(1).mean()
    otim.zero_grad()
    (reconstruir + 0.05 * kl).backward()
    otim.step()
conferir("VAE", dec(torch.randn(2000, 2)).detach())
```

```text
VAE                dentro de uma bolinha:  71% | bolinhas visitadas: 8 de 8
```

Ele visita todas as bolinhas e deixa muitos pontos **no caminho entre elas**. Em imagens, isso aparece como **borrão**: a média de duas opções nítidas.

## GAN: o gerador contra o fiscal

O **gerador** cria. O **discriminador** diz se é verdadeiro ou falso. Cada um treina contra o outro. Não há reconstrução, só a disputa.

```py criar.py
erro = nn.functional.binary_cross_entropy_with_logits

def gan(vezes_do_gerador, semente=0, passos=1000):
    torch.manual_seed(semente)
    G, D = rede(2, 2), rede(2, 1)
    og, od = torch.optim.Adam(G.parameters(), 1e-3), torch.optim.Adam(D.parameters(), 1e-3)
    um, zero = torch.ones(256, 1), torch.zeros(256, 1)
    for _ in range(passos):
        fiscal = erro(D(reais(256)), um) + erro(D(G(torch.randn(256, 2)).detach()), zero)
        od.zero_grad()
        fiscal.backward()
        od.step()
        for _ in range(vezes_do_gerador):
            engano = erro(D(G(torch.randn(256, 2))), um)  # quer ouvir "verdadeiro"
            og.zero_grad()
            engano.backward()
            og.step()
    return G(torch.randn(2000, 2)).detach()

conferir("GAN equilibrada", gan(1))
conferir("GAN desequilibrada", gan(5))
```

```text
GAN equilibrada    dentro de uma bolinha:  44% | bolinhas visitadas: 7 de 8
GAN desequilibrada dentro de uma bolinha:  97% | bolinhas visitadas: 1 de 8
```

A primeira ainda erra bastante e visita quase todas. Na segunda, o gerador treinou cinco vezes mais que o fiscal. Achou **uma** bolinha que passa e só faz aquela. É o **colapso de modos**: cada saída, sozinha, parece ótima. O defeito só aparece quando se olham **muitas**. Equilibrar os dois é a parte difícil de uma GAN.

## Difusão: aprender a limpar

Pegue um exemplo e some ruído em cem passinhos, até virar chuvisco. Isso não exige aprender nada. A rede aprende o contrário: olhando um exemplo sujo, **dizer qual ruído** foi somado. Para criar, comece do chuvisco e limpe cem vezes.

```py criar.py
T = 100
beta = torch.linspace(1e-4, 0.1, T)
resta = (1 - beta).cumprod(0)  # quanto do original sobra em cada passo

def entrada(x, t):  # o ponto e a informação de "quão sujo está"
    u = t[:, None] / T
    return torch.cat(
        [x, u, (6.28 * u).sin(), (6.28 * u).cos(), (1 - resta[t][:, None]).sqrt()], 1
    )

torch.manual_seed(77)
R = rede(6, 2)
otim = torch.optim.Adam(R.parameters(), 2e-3)
agenda = torch.optim.lr_scheduler.CosineAnnealingLR(otim, 4000)
for _ in range(4000):
    x, t, ruido = reais(512), torch.randint(T, (512,)), torch.randn(512, 2)
    a = resta[t][:, None]
    sujo = a.sqrt() * x + (1 - a).sqrt() * ruido
    perda = (R(entrada(sujo, t)) - ruido).pow(2).mean()
    otim.zero_grad()
    perda.backward()
    otim.step()
    agenda.step()

x = torch.randn(2000, 2)  # chuvisco puro
with torch.no_grad():
    for i in reversed(range(T)):
        t = torch.full((2000,), i)
        x = (x - beta[i] / (1 - resta[i]).sqrt() * R(entrada(x, t))) / (1 - beta[i]).sqrt()
        if i:
            x = x + beta[i].sqrt() * torch.randn_like(x)  # um pouco de ruído novo, menos no fim
        if i in (99, 30, 10, 0):
            conferir(f"faltam {i} passos", x)
```

```text
faltam 99 passos   dentro de uma bolinha:   9% | bolinhas visitadas: 5 de 8
faltam 30 passos   dentro de uma bolinha:  17% | bolinhas visitadas: 8 de 8
faltam 10 passos   dentro de uma bolinha:  66% | bolinhas visitadas: 8 de 8
faltam 0 passos    dentro de uma bolinha:  94% | bolinhas visitadas: 8 de 8
```

Os primeiros passos quase não mudam nada visível, e a forma aparece no final. Repare no preço: foram **100** passagens pela rede para criar. O VAE e a GAN usam **uma**.

| Família | Ponto forte | Ponto fraco |
| --- | --- | --- |
| **VAE** | Estável, com espaço interno útil | Saídas borradas |
| **GAN** | Nítida e rápida ao criar | Treino delicado e colapso de modos |
| **Difusão** | Boa e variada | Lenta ao criar |

Na prática, elas se misturam. Vários geradores de imagem fazem a difusão no **resumo** produzido por um autoencoder, que é muito menor que a imagem. O [texto](/conceitos/geracao-de-texto-em-llms) segue outro caminho: um pedaço por vez.

> [!sim] Olhe cem saídas, e não uma
>
> A melhor imagem mostra o que o modelo **consegue** fazer. As cem mostram o que ele **costuma** fazer.

> [!nao] Treine um gerador de imagens do zero
>
> Para um projeto real, parta de um modelo pronto e com licença adequada, e ajuste.

> [!atencao] O peso da KL é um botão
>
> Com peso alto demais, o VAE arruma tanto o espaço que ignora o exemplo e devolve sempre a média. Com peso baixo, reconstrói bem e sorteia mal. Acompanhe as duas parcelas **separadas**, porque a soma esconde qual delas piorou.
