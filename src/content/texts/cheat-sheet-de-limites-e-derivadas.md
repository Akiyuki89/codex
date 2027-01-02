> [!definicao]
>
> Uma página de **consulta** para o módulo todo. Cada bloco leva ao tópico que explica o porquê.

> [!analogia] O mapa do metrô
>
> O mapa não mostra as ruas, as praças nem as pessoas. Mostra só as **estações** e como se ligam. Serve para quem já conhece a cidade e quer se achar rápido. Se uma estação parecer estranha, desça e caminhe por ela.

```figura
titulo: O que as duas derivadas contam em um desenho só
plano: -2.4 2.4 -3.4 3.4
altura: 280
curva neutro: x^3-3*x
passo: f' = 0: topo em −1 e vale em 1.
ponto ambar: -1 2 | topo @ -1 2.8
ponto ambar: 1 -2 | vale @ 1 -2.8
passo: f' > 0 sobe, f' < 0 desce.
curva verde: x^3-3*x -2.2 -1
curva erro: x^3-3*x -1 1
curva verde: x^3-3*x 1 2.2
passo: f'' < 0 boné, f'' > 0 tigela. A troca é a inflexão.
curva lilas: x^3-3*x -2.2 0
curva ambar: x^3-3*x 0 2.2
ponto verde: 0 0 | inflexão @ 0.8 0.5
```

## Propriedades dos limites

Com $\lim f = L$ e $\lim g = M$, números:

| Conta | Limite |
| --- | --- |
| $f \pm g$ | $L \pm M$ |
| $k \cdot f$ | $kL$ |
| $f \cdot g$ | $LM$ |
| $\frac{f}{g}$ | $\frac{L}{M}$, se $M \neq 0$ |
| $f^n$ | $L^n$ |

[Explicação](/conceitos/propriedades-dos-limites)

## O que fazer com cada resultado

| Substituir deu | Faça |
| --- | --- |
| número | acabou |
| $\frac{0}{0}$ | [fatore, conjugue](/conceitos/calcular-limites) ou [L'Hôpital](/conceitos/regra-de-lhopital) |
| $\frac{k}{0}$ | [explode](/conceitos/limites-infinitos): veja o sinal |
| $\frac{k}{\infty}$ | $0$ |
| $\frac{\infty}{\infty}$ | divida pelo mais forte |
| $0 \cdot \infty$, $\infty - \infty$ | vire fração |
| $1^\infty$, $0^0$, $\infty^0$ | logaritmo |

## Limites fundamentais

$$
\lim_{x \to 0} \frac{\operatorname{sen} x}{x} = 1 \qquad \lim_{x \to 0} \frac{1 - \cos x}{x^2} = \frac{1}{2}
$$

$$
\lim_{x \to 0} \frac{e^x - 1}{x} = 1 \qquad \lim_{x \to \infty} \left(1 + \frac{a}{x}\right)^x = e^a
$$

## Continuidade e derivada

- **Contínua** em $a$: $\lim_{x \to a} f(x) = f(a)$
- **Derivada:** $f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$
- **Tangente:** $y - f(a) = f'(a)(x - a)$
- Derivável $\Rightarrow$ contínua. A volta não vale.

## Regras de derivação

| Regra | Fórmula |
| --- | --- |
| soma | $(f \pm g)' = f' \pm g'$ |
| múltiplo | $(kf)' = kf'$ |
| potência | $(x^n)' = nx^{n - 1}$ |
| produto | $(fg)' = f'g + fg'$ |
| quociente | $\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$ |
| cadeia | $f(g)' = f'(g) \cdot g'$ |

## Derivadas para saber de cor

| $f$ | $f'$ |
| --- | --- |
| $e^x$ | $e^x$ |
| $\ln x$ | $\frac{1}{x}$ |
| $\operatorname{sen} x$ | $\cos x$ |
| $\cos x$ | $-\operatorname{sen} x$ |
| $\tg x$ | $\sec^2 x$ |
| $\arcsen x$ | $\frac{1}{\sqrt{1 - x^2}}$ |
| $\arctg x$ | $\frac{1}{1 + x^2}$ |

A [tabela completa](/conceitos/tabela-de-derivadas) tem as demais.

## Teoremas

| Teorema | Pede | Garante |
| --- | --- | --- |
| [Confronto](/conceitos/teorema-do-confronto) | presa entre duas | vai junto |
| [Valor intermediário](/conceitos/teorema-do-valor-intermediario) | contínua | passa por todas as alturas |
| [Weierstrass](/conceitos/teorema-de-weierstrass) | contínua, fechado | tem máximo e mínimo |
| [Fermat](/conceitos/teorema-de-fermat-e-pontos-criticos) | extremo liso no interior | $f' = 0$ |
| [Rolle](/conceitos/teorema-de-rolle) | lisa, pontas iguais | $f'(c) = 0$ |
| [Valor médio](/conceitos/teorema-do-valor-medio) | lisa | $f'(c)$ igual à média |

## Ler os sinais

| Sinal | Quer dizer |
| --- | --- |
| $f' > 0$ | sobe |
| $f' < 0$ | desce |
| $f'$ de $+$ para $-$ | topo |
| $f'$ de $-$ para $+$ | vale |
| $f'' > 0$ | tigela |
| $f'' < 0$ | boné |
| $f''$ troca | inflexão |

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> Quase todo ponto perdido em Cálculo 1 está nesta lista.

- Esquecer a derivada de dentro, na cadeia.
- $(fg)' = f'g'$. **Não.**
- Usar L'Hôpital sem ser $\frac{0}{0}$ nem $\frac{\infty}{\infty}$.
- Trocar os números **antes** de derivar, em taxas relacionadas.
- Esquecer as **pontas** do intervalo.
- “$f' = 0$, então é máximo.” Falta testar.

## Treine

**1.** $\lim_{x \to 0} \frac{\operatorname{sen} 4x}{e^{2x} - 1}$

> [!resposta] Ver a resposta
>
> Dá $\frac{0}{0}$. Ajuste cada pedaço aos limites fundamentais:
>
> $$
> \frac{\operatorname{sen} 4x}{4x} \cdot \frac{2x}{e^{2x} - 1} \cdot \frac{4x}{2x} \to 1 \cdot 1 \cdot 2 = 2
> $$

**2.** Derive $x^2 \ln(3x)$.

> [!resposta] Ver a resposta
>
> Produto, com cadeia no logaritmo: $(\ln 3x)' = \frac{3}{3x} = \frac{1}{x}$.
>
> $$
> 2x \cdot \ln(3x) + x^2 \cdot \frac{1}{x} = 2x\ln(3x) + x
> $$

**3.** $f'(c) = 0$ e $f''(c) = -4$. O que há em $c$?

> [!resposta] Ver a resposta
>
> $f'(c) = 0$: tangente deitada. $f''(c) = -4$, negativa: boné.
>
> Há um **máximo local** em $c$.
