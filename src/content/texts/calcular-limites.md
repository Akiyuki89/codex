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

**$\lim_{x \to 2} \frac{x^2 - x - 2}{x - 2}$.** Substituir dá $\frac{0}{0}$. Se zera em 2, então $(x - 2)$ é fator:

$$
\frac{x^2 - x - 2}{x - 2} = \frac{\cancel{(x - 2)}(x + 1)}{\cancel{x - 2}} = x + 1 \;\to\; 3
$$

> [!sim] O número avisa qual é o fator
>
> Se o polinômio dá 0 em $x = a$, ele **sempre** tem o fator $(x - a)$. Não adivinhe: [divida](/conceitos/divisao-de-polinomios) por $(x - a)$ e o outro fator aparece.

**Um de grau 3:** $\lim_{x \to 1} \frac{x^3 - 1}{x^2 - 1}$.

$$
\frac{(x - 1)(x^2 + x + 1)}{(x - 1)(x + 1)} = \frac{x^2 + x + 1}{x + 1} \;\to\; \frac{3}{2}
$$

## Ferramenta 2: conjugado

O **conjugado** de $\sqrt{a} - b$ é $\sqrt{a} + b$. Multiplicando os dois, a raiz some, porque $(m - n)(m + n) = m^2 - n^2$.

**$\lim_{x \to 5} \frac{\sqrt{x + 4} - 3}{x - 5}$.** Multiplique em cima e embaixo por $\sqrt{x + 4} + 3$:

$$
\frac{(x + 4) - 9}{(x - 5)(\sqrt{x + 4} + 3)} = \frac{\cancel{x - 5}}{\cancel{(x - 5)}(\sqrt{x + 4} + 3)}
$$

Sobra $\frac{1}{\sqrt{x + 4} + 3}$, que vai para $\frac{1}{3 + 3} = \frac{1}{6}$.

> [!atencao] Não abra o de baixo
>
> Deixe $(x - 5)(\sqrt{x + 4} + 3)$ fatorado. Se multiplicar tudo, você esconde de novo o fator que acabou de achar.

## Ferramenta 3: juntar frações

**$\lim_{x \to 3} \frac{\frac{1}{x} - \frac{1}{3}}{x - 3}$.** Junte as de cima:

$$
\frac{1}{x} - \frac{1}{3} = \frac{3 - x}{3x} = \frac{-(x - 3)}{3x}
$$

Dividindo por $x - 3$, sobra $\frac{-1}{3x}$, que vai para $-\frac{1}{9}$.

## Ferramenta 4: abrir o quadrado

**$\lim_{h \to 0} \frac{(4 + h)^2 - 16}{h}$.** Aqui o melhor é **expandir**:

$$
\frac{16 + 8h + h^2 - 16}{h} = \frac{\cancel{h}(8 + h)}{\cancel{h}} = 8 + h \;\to\; 8
$$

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

**$\lim_{x \to 8} \frac{\sqrt[3]{x} - 2}{x - 8}$.** Chame $m = \sqrt[3]{x}$. Então $x = m^3$, e, quando $x \to 8$, $m \to 2$:

$$
\lim_{m \to 2} \frac{m - 2}{m^3 - 8} = \lim_{m \to 2} \frac{1}{m^2 + 2m + 4} = \frac{1}{12}
$$

A **troca de variável** transformou raízes em polinômios. Lembre-se de trocar também o número para onde a variável vai.

## Treine

**1.** $\lim_{x \to -3} \frac{x^2 + 5x + 6}{x + 3}$

> [!resposta] Ver a resposta
>
> $\frac{(x + 3)(x + 2)}{x + 3} = x + 2 \to -1$.

**2.** $\lim_{x \to 0} \frac{\sqrt{9 + x} - 3}{x}$

> [!resposta] Ver a resposta
>
> Conjugado: $\frac{x}{x(\sqrt{9 + x} + 3)} \to \frac{1}{6}$.

**3.** $\lim_{x \to 4} \frac{x^2 - 16}{x + 1}$

> [!resposta] Ver a resposta
>
> Substitua: $\frac{0}{5} = 0$. Zero em cima, sozinho, não é indeterminação.
