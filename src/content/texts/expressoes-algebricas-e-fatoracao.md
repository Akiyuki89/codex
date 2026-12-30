> [!definicao]
>
> Uma **expressão algébrica** é uma conta em que alguns números foram trocados por **letras**. **Fatorar** é reescrever uma soma como uma **multiplicação**.

> [!analogia] A caixa sem etiqueta
>
> Você tem 3 caixas iguais e fechadas, mais 5 balas soltas. Não sabe quantas balas há em cada caixa, então chama de $x$. O total é $3x + 5$. Dá para somar caixa com caixa e bala com bala. Caixa com bala, só depois de abrir.

```figura
titulo: O quadrado da soma tem quatro pedaços
plano: -1 7 -0.8 5.8
altura: igual
eixos: nenhum
passo: Um quadrado de lado a + b.
poligono verde: 0.5 0.5 5.5 0.5 5.5 5.5 0.5 5.5 | (a + b)² @ 3 3
texto verde: 3 0 | a + b
passo: Corte cada lado em um pedaço a e um pedaço b.
poligono verde: 0.5 0.5 5.5 0.5 5.5 5.5 0.5 5.5
segmento neutro: 3.7 0.5 3.7 5.5
segmento neutro: 0.5 3.7 5.5 3.7
texto neutro: 2.1 0 | a
texto neutro: 4.6 0 | b
texto neutro: 0 2.1 | a
texto neutro: 0 4.6 | b
passo: Aparecem quatro partes: a², b² e DUAS iguais a ab.
retangulo verde: 0.5 0.5 3.2 3.2 | a²
retangulo lilas: 3.7 3.7 1.8 1.8 | b²
retangulo ambar: 3.7 0.5 1.8 3.2 | ab
retangulo ambar: 0.5 3.7 3.2 1.8 | ab
passo: Somando: a² + 2ab + b². Os dois ab são o que todo mundo esquece.
retangulo verde: 0.5 0.5 3.2 3.2 | a²
retangulo lilas: 3.7 3.7 1.8 1.8 | b²
retangulo ambar: 3.7 0.5 1.8 3.2 | ab
retangulo ambar: 0.5 3.7 3.2 1.8 | ab
texto ambar: 3 0 | a² + 2ab + b²
```

## Vocabulário rápido

$$
\underbrace{\verde{4}\,x^{\lilas{2}}}_{\text{termo}} \;+\; \underbrace{\verde{3}\,x}_{\text{termo}} \;-\; \underbrace{7}_{\text{termo}}
$$

- **Termo:** cada parte separada por $+$ ou $-$.
- **Coeficiente:** o número na frente da letra, como o $\verde{4}$.
- **Variável:** a letra, que pode valer qualquer número.

Quando não há número na frente, ele é 1: $x = 1x$. E $4x$ quer dizer $4 \cdot x$; o sinal de vezes some.

## Juntar termos semelhantes

Só se somam termos com a **mesma letra e o mesmo expoente**:

$$
5x^2 + 3x - 2x^2 + 4x = \verde{(5 - 2)}x^2 + \lilas{(3 + 4)}x = 3x^2 + 7x
$$

E pare aí. $3x^2 + 7x$ **não vira** $10x^3$ nem $10x$. São caixas de tamanhos diferentes.

## Abrir parênteses

Quem está fora multiplica **cada um** que está dentro. É a propriedade **distributiva**:

$$
\verde{3}(x + 4) = \verde{3} \cdot x + \verde{3} \cdot 4 = 3x + 12
$$

Com dois parênteses, cada um do primeiro visita cada um do segundo:

$$
(x + 2)(x + 5) = x^2 + 5x + 2x + 10 = x^2 + 7x + 10
$$

> [!atencao] O menos na frente troca tudo
>
> $-(x - 3) = -x + 3$. O sinal de menos é um $-1$ multiplicando, e ele chega a **todos** os termos.

## Produtos notáveis

Três multiplicações aparecem tanto que vale reconhecer de longe:

| Nome | Fórmula |
| --- | --- |
| quadrado da soma | $(a + b)^2 = a^2 + 2ab + b^2$ |
| quadrado da diferença | $(a - b)^2 = a^2 - 2ab + b^2$ |
| soma pela diferença | $(a + b)(a - b) = a^2 - b^2$ |

Na última, os termos do meio, $-ab$ e $+ab$, se anulam. Ela serve até para conta de cabeça:

$$
103 \cdot 97 = (100 + 3)(100 - 3) = 10000 - 9 = 9991
$$

## Fatorar: o caminho de volta

Tente nesta ordem.

### 1. Fator comum

O que se repete em todos os termos vai para fora:

$6x^2 + 9x = \verde{3x} \cdot 2x + \verde{3x} \cdot 3 = \verde{3x}(2x + 3)$

### 2. Diferença de quadrados

Dois quadrados com um menos no meio:

$x^2 - 49 = x^2 - 7^2 = (x + 7)(x - 7)$

### 3. Trinômio quadrado perfeito

As pontas são quadrados, e o meio é o dobro do produto das raízes:

$x^2 + 10x + 25 = (x + 5)^2$, porque $2 \cdot x \cdot 5 = 10x$.

### 4. Soma e produto

Procure dois números que **somados** dão o do meio e **multiplicados** dão o último:

$x^2 + 7x + 12$: são 3 e 4. Então $(x + 3)(x + 4)$.

> [!sim] Confira sempre
>
> Abra os parênteses do resultado. Se voltar ao que era, está certo. Outro teste rápido: troque $x$ por um número qualquer nos dois lados.

## Para que serve fatorar

Para **cortar**. Uma fração só simplifica quando em cima e embaixo há **multiplicações**:

$$
\frac{x^2 - 9}{x + 3} = \frac{\cancel{(x + 3)}(x - 3)}{\cancel{(x + 3)}} = x - 3 \qquad (x \neq -3)
$$

> [!nao] Cortar pedaço de soma
>
> Em $\frac{x + 6}{6}$, os “6” **não** se cortam. Teste com $x = 6$: o certo é $\frac{12}{6} = 2$, e não $6$. Só se corta o que multiplica **tudo**.

A condição $x \neq -3$ continua valendo depois do corte: na fração original, esse valor daria zero embaixo.

## Indo mais fundo: agrupar e completar quadrado

**Agrupamento**, quando são quatro termos sem nada comum a todos:

$$
x^3 + 2x^2 + 5x + 10 = x^2\verde{(x + 2)} + 5\verde{(x + 2)} = \verde{(x + 2)}(x^2 + 5)
$$

**Completar quadrado**, quando falta um pedaço para fechar o quadrado perfeito. Some e tire o mesmo número:

$$
x^2 + 6x + 2 = \underbrace{x^2 + 6x + \lilas{9}}_{(x + 3)^2} - \lilas{9} + 2 = (x + 3)^2 - 7
$$

O $\lilas{9}$ é a metade do 6, ao quadrado. Essa técnica é a mãe da fórmula de Bhaskara, na [equação do 2º grau](/conceitos/equacoes-do-segundo-grau).

**Soma e diferença de cubos:**

$$
a^3 + b^3 = (a + b)(a^2 - ab + b^2) \qquad a^3 - b^3 = (a - b)(a^2 + ab + b^2)
$$

## Treine

**1.** Abra e simplifique $(x + 3)^2 - (x - 3)^2$.

> [!resposta] Ver a resposta
>
> $(x^2 + 6x + 9) - (x^2 - 6x + 9) = 12x$. O menos trocou todos os sinais do segundo parêntese.

**2.** Fatore $2x^2 - 50$.

> [!resposta] Ver a resposta
>
> Primeiro o fator comum, depois a diferença de quadrados: $2(x^2 - 25) = 2(x + 5)(x - 5)$.

**3.** Simplifique $\dfrac{x^2 - 5x + 6}{x - 2}$.

> [!resposta] Ver a resposta
>
> Dois números que somam $-5$ e multiplicam 6: são $-2$ e $-3$.
>
> $$
> \frac{(x - 2)(x - 3)}{x - 2} = x - 3 \qquad (x \neq 2)
> $$
