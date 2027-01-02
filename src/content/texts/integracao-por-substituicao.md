> [!definicao]
>
> Na **substituição**, você chama um pedaço da função de $u$. Se a derivada desse pedaço também estiver ali, a integral fica simples:

$$
\int f(\verde{g(x)}) \cdot \lilas{g'(x)\, dx} = \int f(\verde{u})\, \lilas{du}
$$

> [!analogia] O apelido
>
> “A filha mais velha da irmã do meu pai me ligou.” Cansativo. Dê um apelido: “a Bia me ligou”. A frase ficou curta, e ninguém mudou de assunto. No fim, se alguém perguntar quem é a Bia, você desfaz o apelido. $u$ é o apelido de um pedaço comprido.

```figura
titulo: Os retângulos mudam de forma, a área não
plano: -0.4 9.6 -0.6 6.6
altura: 270
marcas: 1 1
passo: ∫ 2x·√x dx, de 1 a 2: estreita e alta.
curva verde: 2*x*x^0.5 0 2.3
area verde: 2*x*x^0.5 1 2
texto verde: 1 5.8 | em x
passo: Com u = x², a mesma área fica mais larga e mais baixa.
curva lilas: x^0.25 0 9.4
area lilas: x^0.25 1 4
texto lilas: 5.6 2.6 | em u
```

## De onde vem

É a [regra da cadeia](/conceitos/regra-da-cadeia) lida de trás para a frente. Chame de $F$ uma antiderivada de $f$.

```conta
A cadeia ao contrário
\big(F(g(x))\big)' = F'(g(x)) \cdot g'(x) | regra da cadeia: deriva por fora e multiplica pela derivada de dentro
\big(F(g(x))\big)' = f(g(x)) \cdot g'(x) | $F$ é antiderivada de $f$, então $F' = f$
\int f(g(x))\, g'(x)\, dx = F(g(x)) + C | integre os dois lados: integrar desfaz a derivada
\int f(u)\, du = F(u) + C | a mesma frase, com o apelido $u = g(x)$ e $du = g'(x)\, dx$
```

## O roteiro

**$\int 2x(x^2 + 1)^5\, dx$.**

### 1. Escolha u

O de dentro: $u = x^2 + 1$

### 2. Derive

$du = 2x\, dx$

### 3. Troque tudo

$\int u^5\, du = \frac{u^6}{6} + C$

### 4. Desfaça

$\frac{(x^2 + 1)^6}{6} + C$

Escrito de uma vez só, com a cor mostrando o que virou o quê:

```conta
A troca, pedaço por pedaço
\int \verde{(x^2 + 1)}^5 \cdot \lilas{2x\, dx} | mude a ordem dos fatores: dá para ver os dois pedaços
= \int \verde{u}^5\, \lilas{du} | o parêntese virou $u$; o $2x\, dx$ virou $du$
= \frac{u^6}{6} + C | regra da potência: some 1 e divida
= \frac{(x^2 + 1)^6}{6} + C | desfaça o apelido
```

```conta
A prova real
\left(\frac{(x^2 + 1)^6}{6}\right)' = \frac{6(x^2 + 1)^5}{6} \cdot 2x | derive por fora e multiplique pela derivada de dentro
= 2x(x^2 + 1)^5 | o 6 cancela: voltou à função do começo
```

Abrir a quinta potência daria uma página. A troca deu uma linha.

## Quando falta um número

**$\int x^2 e^{x^3}\, dx$.** O de dentro é $x^3$. A derivada dele é $3x^2$, mas só há $x^2$: falta o 3.

```conta
Arrumar o número que falta
u = x^3 \qquad du = 3x^2\, dx | o expoente é o pedaço de dentro
x^2\, dx = \frac{du}{3} | divida por 3: isso é exatamente o que temos na integral
\int e^{u} \cdot \frac{du}{3} = \frac{1}{3}\int e^u\, du | o $\frac{1}{3}$ é constante e sai
= \frac{1}{3}e^{u} + C = \frac{1}{3}e^{x^3} + C | a exponencial é a própria integral; volte para $x$
\left(\frac{1}{3}e^{x^3}\right)' = \frac{1}{3}e^{x^3} \cdot 3x^2 = x^2 e^{x^3} | prova real: o 3 da cadeia cancela o $\frac{1}{3}$
```

> [!atencao] Número pode faltar, x não
>
> Constantes entram e saem da integral à vontade. Se faltar um $x$, você **não** pode inventá-lo. $\int e^{x^3}\, dx$ não tem o $x^2$ e não sai por aqui.

## Como escolher o u

| Se há | Tente $u =$ |
| --- | --- |
| parêntese elevado | o de dentro |
| raiz | o de dentro |
| $e^{\text{algo}}$ | o algo |
| $\frac{\text{algo}'}{\text{algo}}$ | o de baixo |
| $\ln x$ e $\frac{1}{x}$ | $\ln x$ |

```conta
Logaritmo com $\frac{1}{x}$ ao lado: $\int \frac{\ln x}{x}\, dx$
u = \ln x \qquad du = \frac{1}{x}\, dx | a derivada do logaritmo está ali, no denominador
\int u\, du = \frac{u^2}{2} + C | regra da potência
= \frac{(\ln x)^2}{2} + C | volte para $x$
\left(\frac{(\ln x)^2}{2}\right)' = \frac{2\ln x}{2} \cdot \frac{1}{x} = \frac{\ln x}{x} | prova real
```

```conta
Derivada sobre a função: $\int \operatorname{tg} x\, dx$
\tg x = \frac{\sen x}{\cos x} | escreva a tangente como fração
u = \cos x \qquad du = -\sen x\, dx | $u$ é o de baixo; a derivada dele aparece em cima, com sinal trocado
\sen x\, dx = -du | passe o menos para o outro lado
\int \frac{-du}{u} = -\ln\lvert u \rvert + C | a integral de $\frac{1}{u}$ é o logaritmo
= -\ln\lvert \cos x \rvert + C | volte para $x$
```

## Quando sobra um x

**$\int x\sqrt{x + 1}\, dx$.** Com $u = x + 1$, fica $du = dx$, e sobra um $x$ do lado de fora. Escreva-o com $u$ também.

```conta
Trocar o $x$ que sobrou
u = x + 1 \;\Rightarrow\; x = u - 1 | isole o $x$ na própria troca
\int (u - 1)\,u^{\frac{1}{2}}\, du | agora só há $u$; a raiz virou expoente $\frac{1}{2}$
= \int \left(u^{\frac{3}{2}} - u^{\frac{1}{2}}\right) du | distribua: $u \cdot u^{\frac{1}{2}} = u^{\frac{3}{2}}$
= \frac{2}{5}u^{\frac{5}{2}} - \frac{2}{3}u^{\frac{3}{2}} + C | some 1 a cada expoente e divida por ele
= \frac{2}{5}(x + 1)^{\frac{5}{2}} - \frac{2}{3}(x + 1)^{\frac{3}{2}} + C | volte para $x$
```

```conta
Com números: de 0 a 3
u(0) = 1 \qquad u(3) = 4 | os limites passam para $u$
\frac{2}{5} \cdot 4^{\frac{5}{2}} - \frac{2}{3} \cdot 4^{\frac{3}{2}} = \frac{64}{5} - \frac{16}{3} | $\sqrt{4} = 2$; $2^5 = 32$ e $2^3 = 8$
\frac{2}{5} - \frac{2}{3} | a ponta de baixo, com $u = 1$
\frac{62}{5} - \frac{14}{3} = \frac{186 - 70}{15} = \frac{116}{15} | subtraia quintos de quintos e terços de terços; dá perto de 7,73
```

## Com limites

Troque os limites **junto**. Aí não é preciso desfazer o apelido.

```conta
Calcular $\int_0^2 x(x^2 + 1)^3\, dx$
u = x^2 + 1 \qquad du = 2x\, dx | o de dentro do parêntese
x\, dx = \frac{du}{2} | falta o 2: divida
x = 0 \Rightarrow u = 1 \qquad x = 2 \Rightarrow u = 5 | os limites mudam de língua junto
\frac{1}{2}\int_1^5 u^3\, du = \frac{1}{2}\left[\frac{u^4}{4}\right]_1^5 | nenhum $x$ sobrou; integre em $u$
= \frac{1}{8}\left(5^4 - 1^4\right) = \frac{625 - 1}{8} | $\frac{1}{2} \cdot \frac{1}{4} = \frac{1}{8}$
= \frac{624}{8} = 78 | pronto, sem voltar para $x$
```

Pelo outro caminho, voltando para $x$: $\left[\frac{(x^2 + 1)^4}{8}\right]_0^2 = \frac{625}{8} - \frac{1}{8} = 78$. O mesmo número.

> [!nao] Misturar limites de x com função de u
>
> $\frac{1}{8}\left[u^4\right]_0^2$ dá 2, errado. Ou troca os limites, ou volta para $x$ antes de usar os antigos.

> [!nao] Esquecer de trocar o dx
>
> $dx$ não é $du$. $\int \cos(5x)\, dx$ com $u = 5x$ pede $dx = \frac{du}{5}$.
>
> $$
> \int \cos u \cdot \frac{du}{5} = \frac{1}{5}\operatorname{sen} u + C = \frac{1}{5}\operatorname{sen}(5x) + C
> $$
>
> É daí que vem o $\frac{1}{5}$.

## Indo mais fundo: o du é uma régua

Por que $du = g'(x)\, dx$? Porque trocar de variável **estica** o eixo. Com $u = x^2$, o pedaço de 1 a 2 em $x$ vira o pedaço de 1 a 4 em $u$: três vezes mais largo. Perto de $x$, o fator é $2x$. O $du$ registra o quanto cada largurinha esticou, para que a área não mude.

É o câmbio de moeda: ao passar de reais para dólares, muda o número da etiqueta **e** o tamanho da unidade. Se você troca só um dos dois, perde dinheiro.

Em duas dimensões, o fator de esticamento é de **área**, e se chama [jacobiano](/conceitos/jacobiano). O famoso $r$ que aparece em $r\, dr\, d\theta$ nas coordenadas polares é exatamente isto: o $du$ do plano.

## Treine

**1.** $\int \cos x \cdot e^{\operatorname{sen} x}\, dx$

> [!resposta] Ver a resposta
>
> O expoente é o de dentro: $u = \operatorname{sen} x$ e $du = \cos x\, dx$. Está tudo ali.
>
> $$
> \int e^u\, du = e^u + C = e^{\operatorname{sen} x} + C
> $$
>
> Derivando: $e^{\operatorname{sen} x} \cdot \cos x$. Voltou.

**2.** $\int \frac{x}{x^2 + 9}\, dx$

> [!resposta] Ver a resposta
>
> O de baixo: $u = x^2 + 9$ e $du = 2x\, dx$. Só há $x\, dx$, então $x\, dx = \frac{du}{2}$.
>
> $$
> \int \frac{1}{u} \cdot \frac{du}{2} = \frac{1}{2}\ln\lvert u \rvert + C
> $$
>
> Como $x^2 + 9$ é sempre positivo, o módulo pode sair: **$\frac{1}{2}\ln(x^2 + 9) + C$**.

**3.** $\int_0^1 3x^2(x^3 + 1)^4\, dx$

> [!resposta] Ver a resposta
>
> $u = x^3 + 1$ e $du = 3x^2\, dx$: o 3 já está lá. Limites: $x = 0$ dá $u = 1$; $x = 1$ dá $u = 2$.
>
> $$
> \int_1^2 u^4\, du = \left[\frac{u^5}{5}\right]_1^2 = \frac{32}{5} - \frac{1}{5}
> $$
>
> Resultado: **$\frac{31}{5}$**, ou 6,2.
