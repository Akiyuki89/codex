> [!definicao]
>
> Calcular um limite é seguir um **roteiro**. Substitua. Se der um número, pronto. Se der $\frac{0}{0}$, há um fator escondido em cima e embaixo: **transforme** a expressão até ele aparecer e corte.

> [!analogia] A embalagem com lacre
>
> O número está dentro da caixa, mas há um lacre: o $0$ sobre $0$. Não adianta balançar a caixa. Você precisa da ferramenta certa para **aquele** lacre: para polinômio, fatorar; para raiz, o conjugado; para frações empilhadas, juntar. Tirado o lacre, é só olhar.

```figura
titulo: Cortar o fator só tapa o buraco
plano: -1 5 -1 8
altura: 270
passo: (x² − x − 2)/(x − 2) tem um buraco em x = 2.
curva verde: x+1
aberto ambar: 2 3
passo: Depois de cortar, sobra x + 1: a mesma reta, sem o buraco.
curva verde: x+1
ponto ambar: 2 3
passo: Em volta de 2, as duas são iguais. Então o limite é o mesmo: 3.
curva verde: x+1
ponto ambar: 2 3
tracejado lilas: 0 3 2 3
tracejado lilas: 2 0 2 3
```

## O roteiro

### 1. Substitua

Deu número? Acabou.

### 2. Deu 0 sobre 0?

Fatore, racionalize ou junte.

### 3. Corte

O fator que zera some de cima e de baixo.

### 4. Substitua de novo

Agora dá um número.

E se der $\frac{\text{número}}{0}$, com o de cima diferente de zero? Não há o que cortar: a função **explode**. Vá para [limites infinitos](/conceitos/limites-infinitos).

## Ferramenta 1: fatorar

**$\lim_{x \to 2} \frac{x^2 - x - 2}{x - 2}$.** Substituir dá $\frac{0}{0}$.

```conta
Fatorar, cortar, substituir
2^2 - 2 - 2 = 0 \qquad 2 - 2 = 0 | deu $\frac{0}{0}$: se zera em 2, $(x - 2)$ é fator
x^2 - x - 2 = (x - 2)(x + 1) | dois números com produto $-2$ e soma $-1$: são $-2$ e 1
\frac{\cancel{(x - 2)}(x + 1)}{\cancel{x - 2}} = x + 1 | $x$ não é 2, então $x - 2$ não é zero: corte
\lim_{x \to 2} (x + 1) = 3 | agora substitua
```

Teste em $x = 2,01$: $\frac{4,0401 - 2,01 - 2}{0,01} = \frac{0,0301}{0,01} = 3,01$.

> [!sim] O número avisa qual é o fator
>
> Se o polinômio dá 0 em $x = a$, ele **sempre** tem o fator $(x - a)$. Não adivinhe: [divida](/conceitos/divisao-de-polinomios) por $(x - a)$ e o outro fator aparece.

**Um de grau 3:** $\lim_{x \to 1} \frac{x^3 - 1}{x^2 - 1}$.

```conta
Dois polinômios que zeram em 1
x^3 - 1 = (x - 1)(x^2 + x + 1) | diferença de cubos; abra e confira: os termos do meio cancelam
x^2 - 1 = (x - 1)(x + 1) | diferença de quadrados
\frac{\cancel{(x - 1)}(x^2 + x + 1)}{\cancel{(x - 1)}(x + 1)} = \frac{x^2 + x + 1}{x + 1} | corte o fator comum
\to \frac{1 + 1 + 1}{1 + 1} = \frac{3}{2} | substitua $x$ por 1
```

## Ferramenta 2: conjugado

O **conjugado** de $\sqrt{a} - b$ é $\sqrt{a} + b$. Multiplicando os dois, a raiz some, porque $(m - n)(m + n) = m^2 - n^2$.

**$\lim_{x \to 5} \frac{\sqrt{x + 4} - 3}{x - 5}$.** Substituir dá $\frac{3 - 3}{0} = \frac{0}{0}$.

```conta
Multiplicar pelo conjugado
\frac{\sqrt{x + 4} - 3}{x - 5} \cdot \frac{\sqrt{x + 4} + 3}{\sqrt{x + 4} + 3} | a segunda fração vale 1: nada muda
= \frac{(\sqrt{x + 4})^2 - 3^2}{(x - 5)(\sqrt{x + 4} + 3)} | em cima, $(m - n)(m + n) = m^2 - n^2$
= \frac{x + 4 - 9}{(x - 5)(\sqrt{x + 4} + 3)} | o quadrado tira a raiz
= \frac{\cancel{x - 5}}{\cancel{(x - 5)}(\sqrt{x + 4} + 3)} | $4 - 9 = -5$: apareceu o fator escondido
\to \frac{1}{\sqrt{9} + 3} = \frac{1}{6} | corte e substitua $x$ por 5
```

> [!atencao] Não abra o de baixo
>
> Deixe $(x - 5)(\sqrt{x + 4} + 3)$ fatorado. Se multiplicar tudo, você esconde de novo o fator que acabou de achar.

## Ferramenta 3: juntar frações

**$\lim_{x \to 3} \frac{\frac{1}{x} - \frac{1}{3}}{x - 3}$.**

```conta
Uma fração só
\frac{1}{x} - \frac{1}{3} = \frac{3}{3x} - \frac{x}{3x} = \frac{3 - x}{3x} | mesmo denominador, $3x$
\frac{3 - x}{3x} \div (x - 3) = \frac{3 - x}{3x(x - 3)} | dividir por $x - 3$ é pô-lo embaixo
= \frac{-\cancel{(x - 3)}}{3x\cancel{(x - 3)}} = \frac{-1}{3x} | $3 - x$ é o oposto de $x - 3$: corte e fica o menos
\to \frac{-1}{3 \cdot 3} = -\frac{1}{9} | substitua $x$ por 3
```

## Ferramenta 4: abrir o quadrado

**$\lim_{h \to 0} \frac{(4 + h)^2 - 16}{h}$.** Aqui o melhor é **expandir**:

```conta
Abrir, cancelar, cortar
(4 + h)^2 = 16 + 8h + h^2 | quadrado do primeiro, o dobro do produto, quadrado do segundo
\frac{16 + 8h + h^2 - 16}{h} = \frac{8h + h^2}{h} | o 16 cancela: sobra só quem tem $h$
= \frac{\cancel{h}(8 + h)}{\cancel{h}} = 8 + h | $h$ em evidência; corte
\to 8 | substitua $h$ por 0
```

Guarde essa cara. Todo limite que define uma **derivada** tem este formato.

## Qual ferramenta

| O que você vê | O que fazer |
| --- | --- |
| polinômios | fatorar |
| raiz menos algo | conjugado |
| fração em cima de fração | juntar |
| $(a + h)^2$ | expandir |
| seno com $x \to 0$ | [limite fundamental](/conceitos/limites-fundamentais) |
| módulo, partes | [separar os lados](/conceitos/limites-laterais) |

> [!nao] Perder o “lim” no caminho
>
> Enquanto houver $x$, escreva $\lim$. Só tire quando **substituir**. $\lim_{x \to 2} (x + 1) = 3$ está certo. $x + 1 = 3$ é outra frase, e é falsa para quase todo $x$.

> [!nao] “Deu 0/0, então é 0”
>
> Nem “é 1”, nem “não existe”. Os exemplos acima deram $3$, $\frac{3}{2}$, $\frac{1}{6}$, $-\frac{1}{9}$ e $8$. Todos começaram em $\frac{0}{0}$.

## Indo mais fundo: raiz cúbica

Para $\sqrt[3]{x} - 2$, o conjugado comum não funciona. Use a diferença de cubos:

$$
m^3 - n^3 = (m - n)(m^2 + mn + n^2)
$$

**$\lim_{x \to 8} \frac{\sqrt[3]{x} - 2}{x - 8}$.**

```conta
Trocar a variável
m = \sqrt[3]{x} \Rightarrow x = m^3 | dê um nome à raiz
x \to 8 \Rightarrow m \to 2 | o destino também muda: $\sqrt[3]{8} = 2$
\frac{m - 2}{m^3 - 8} = \frac{\cancel{m - 2}}{\cancel{(m - 2)}(m^2 + 2m + 4)} | diferença de cubos, com $n = 2$
\to \frac{1}{4 + 4 + 4} = \frac{1}{12} | substitua $m$ por 2
```

A **troca de variável** transformou raízes em polinômios. Lembre-se de trocar também o número para onde a variável vai.

## Treine

**1.** $\lim_{x \to -3} \frac{x^2 + 5x + 6}{x + 3}$

> [!resposta] Ver a resposta
>
> Substituir dá $\frac{9 - 15 + 6}{0} = \frac{0}{0}$. Fatore: produto 6 e soma 5 são 2 e 3.
>
> $$
> \frac{(x + 3)(x + 2)}{x + 3} = x + 2 \to -3 + 2 = -1
> $$

**2.** $\lim_{x \to 0} \frac{\sqrt{9 + x} - 3}{x}$

> [!resposta] Ver a resposta
>
> Dá $\frac{0}{0}$, e há raiz: conjugado, $\sqrt{9 + x} + 3$.
>
> $$
> \frac{(9 + x) - 9}{x(\sqrt{9 + x} + 3)} = \frac{x}{x(\sqrt{9 + x} + 3)} = \frac{1}{\sqrt{9 + x} + 3}
> $$
>
> Com $x \to 0$: $\frac{1}{3 + 3}$ = **$\frac{1}{6}$**.

**3.** $\lim_{x \to 4} \frac{x^2 - 16}{x + 1}$

> [!resposta] Ver a resposta
>
> Substitua: em cima $16 - 16 = 0$; embaixo $4 + 1 = 5$.
>
> $\frac{0}{5}$ = **0**. Zero em cima, sozinho, não é indeterminação.
