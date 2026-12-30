> [!definicao]
>
> **Esboçar** é desenhar a **forma** certa da curva a partir de poucos pontos escolhidos com inteligência: onde ela cruza os eixos, vira, entorta e para onde vai no longo prazo.

> [!analogia] O retrato falado
>
> O desenhista da polícia não copia a foto. Ele faz perguntas: rosto redondo? Nariz grande? Usa barba? Com sete respostas, o retrato fica **reconhecível**. Calcular cinquenta pontos ao acaso seria medir cinquenta fios de cabelo.

```figura
titulo: O retrato de x/(x² + 1), pergunta por pergunta
plano: -5 5 -0.8 0.8
altura: 260
marcas: 1 0.5
passo: Cruza os eixos só na origem.
ponto ambar: 0 0
passo: Longe, encosta no eixo dos dois lados.
ponto ambar: 0 0
seta lilas: 3 0.3 4.8 0.21
seta lilas: -3 -0.3 -4.8 -0.21
passo: Vira em −1 e em 1: vale e topo.
ponto ambar: 0 0
seta lilas: 3 0.3 4.8 0.21
seta lilas: -3 -0.3 -4.8 -0.21
ponto verde: 1 0.5 | topo @ 1 0.65
ponto verde: -1 -0.5 | vale @ -1 -0.65
passo: Entorta em −1,73, em 0 e em 1,73. Agora ligue.
curva verde: x/(x^2+1)
ponto ambar: 0 0
ponto verde: 1 0.5 | topo @ 1 0.65
ponto verde: -1 -0.5 | vale @ -1 -0.65
ponto lilas: raiz(3) raiz(3)/4
ponto lilas: -raiz(3) -raiz(3)/4
```

## O roteiro

| Passo | Pergunta | Ferramenta |
| --- | --- | --- |
| 1 | onde existe? | domínio |
| 2 | onde corta os eixos? | $x = 0$ e $f = 0$ |
| 3 | tem espelho? | [par ou ímpar](/conceitos/funcoes-pares-e-impares) |
| 4 | para onde vai? | limites e assíntotas |
| 5 | onde sobe e desce? | $f'$ |
| 6 | como entorta? | $f''$ |
| 7 | como fica? | marcar e ligar |

## Um exemplo completo

**$f(x) = \frac{x}{x^2 + 1}$.**

**1. Domínio:** embaixo nunca zera. Todos os reais.

**2. Eixos:** só em $(0, 0)$.

**3. Simetria:** $f(-x) = -f(x)$. É ímpar: basta estudar $x \ge 0$ e girar.

**4. Longe:** grau maior embaixo, vai para 0. Assíntota $y = 0$.

**5. Primeira derivada:**

$$
f'(x) = \frac{1 - x^2}{(x^2 + 1)^2}
$$

O de baixo é positivo. O sinal é o de $1 - x^2$: positiva entre $-1$ e $1$. Vale em $\left(-1, -\frac{1}{2}\right)$ e topo em $\left(1, \frac{1}{2}\right)$.

**6. Segunda derivada:**

$$
f''(x) = \frac{2x(x^2 - 3)}{(x^2 + 1)^3}
$$

Zeros em $0$ e $\pm\sqrt{3}$. Entre $0$ e $\sqrt{3}$, negativa: boné. Depois, tigela.

**7. Desenhe.** A curva sai do zero, sobe até $\frac{1}{2}$, vira, muda de forma em $1,73$ e desce colando no eixo.

## A tabela que resume tudo

| $x$ | $0$ a $1$ | $1$ a $1,73$ | depois |
| --- | --- | --- | --- |
| $f'$ | $+$ | $-$ | $-$ |
| $f''$ | $-$ | $-$ | $+$ |
| forma | sobe, boné | desce, boné | desce, tigela |

> [!sim] Cada par de sinais é um arco
>
> Só há **quatro** pedaços de curva possíveis. Todo gráfico liso é uma emenda deles.

## Um com assíntota vertical

**$f(x) = \frac{x^2}{x - 1}$.** Domínio: $x \neq 1$. Parede em $x = 1$. No longo prazo, a divisão dá $x + 1 + \frac{1}{x - 1}$: assíntota inclinada $y = x + 1$. $f' = \frac{x(x - 2)}{(x - 1)^2}$: topo em $(0, 0)$ e vale em $(2, 4)$.

```figura
titulo: As assíntotas primeiro, a curva depois
plano: -5 7 -7 11
altura: 290
tracejado lilas: 1 -7 1 11
tracejado lilas: -5 -4 7 8
curva verde: x^2/(x-1) -5 0.9
curva verde: x^2/(x-1) 1.1 7
ponto ambar: 0 0 | topo @ -0.9 0.9
ponto ambar: 2 4 | vale @ 2.6 2.9
```

> [!nao] Ligar os pontos com retas
>
> Só há quina onde a derivada não existe. Em topos lisos, a curva passa **deitada**.

> [!atencao] Confira no fim
>
> Conte: cada topo e cada vale precisa aparecer na lista de pontos críticos. Se o desenho tem uma virada que não está na lista, há um erro, no desenho ou na conta.

## Indo mais fundo: por que não confiar só no computador

Um programa calcula centenas de pontos e os liga. Ele não sabe o que é importante. Pode ligar os dois lados de uma parede com uma linha em pé que não existe. Pode pular um pico estreito entre dois pontos calculados. Pode mostrar uma janela em que tudo parece reto.

Desenhe $x^3 - 0,01x$ de $-10$ a $10$. Parece $x^3$ puro. Mas há um topo e um vale minúsculos perto de $\pm 0,058$. A derivada $3x^2 - 0,01$ os denuncia na hora. O computador **mostra**. O Cálculo diz **para onde olhar**.

## Treine

**1.** Faça o roteiro de $f(x) = x^3 - 3x$ e diga os pontos principais.

> [!resposta] Ver a resposta
>
> Ímpar. Corta em $0$ e $\pm\sqrt{3}$. Topo $(-1, 2)$, vale $(1, -2)$, inflexão na origem.

**2.** Quais as assíntotas de $\frac{2x^2}{x^2 - 9}$?

> [!resposta] Ver a resposta
>
> Verticais em $\pm 3$, horizontal $y = 2$.

**3.** $f' > 0$ e $f'' < 0$ em um intervalo. Que arco é?

> [!resposta] Ver a resposta
>
> Sobe perdendo força: a metade esquerda de um morro.
