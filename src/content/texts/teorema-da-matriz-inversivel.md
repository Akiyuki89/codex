> [!definicao]
>
> Para uma matriz **quadrada** $A$, de tamanho $n$, estas frases são **equivalentes**: ou todas são verdadeiras, ou todas são falsas.

> [!analogia] Os sintomas de saúde
>
> Temperatura normal, bom apetite, sono bom, disposição. Em um corpo são, vêm **juntos**. Se um falhar, os outros também vão mal. Você não precisa examinar doze coisas: mede a que for mais fácil. A matriz inversível é a que está sã.

```figura
titulo: Sã ou doente
plano: -3.4 5.4 -2.4 4
altura: igual
controle: d -1 3 2 0.5
leitura: colunas (2, 1) e (1, {d})   determinante = {2*d-1}
poligono verde: 0 0 2 1 3 1+d 1 d
seta ambar: 0 0 2 1
seta lilas: 0 0 1 d
```

Só em $d = 0,5$ as setas se alinham e a matriz adoece. Aí falha tudo de uma vez: área, inversa, solução única.

## A lista

**Sobre a própria matriz**

1. $A$ tem inversa.
2. $\det A \neq 0$.
3. A forma reduzida de $A$ é a identidade.
4. $A$ tem $n$ pivôs. O [posto](/conceitos/posto-de-uma-matriz) é $n$.

**Sobre sistemas**

5. $A\vec{x} = \vec{b}$ tem **uma** solução para **todo** $\vec{b}$.
6. $A\vec{x} = \vec{0}$ só tem a solução nula.

**Sobre as colunas**

7. São [independentes](/conceitos/dependencia-linear): nenhuma é mistura das outras.
8. [Geram](/conceitos/conjunto-gerador) o espaço todo.
9. Formam uma [base](/conceitos/base-de-um-espaco-vetorial).

**Sobre a transformação**

10. Pontos diferentes vão para lugares diferentes.
11. Todo lugar é alcançado.
12. Zero **não** é [autovalor](/conceitos/autovalores-e-autovetores).

E valem as mesmas para as **linhas**, porque $\det A^T = \det A$.

## Por que andam juntas

Siga uma volta:

- Tem inversa? Então $\vec{x} = A^{-1}\vec{b}$: uma solução sempre.
- Uma solução para todo $\vec{b}$? Vale para $\vec{0}$: só a nula.
- Só a nula? Não há letra livre: $n$ pivôs.
- $n$ pivôs em $n$ colunas? A reduzida é a identidade.
- Reduzida é a identidade? As jogadas que levam até ela [montam a inversa](/conceitos/matrizes-elementares).

A volta fechou. De qualquer frase se chega a qualquer outra.

## Usar

**$A$ é $3 \times 3$ e a terceira coluna é a soma das duas primeiras. O sistema $A\vec{x} = \vec{0}$ tem solução não nula?**

### 1. Que frase falhou?

As colunas não são independentes

### 2. Então falham todas

Inclusive a de número 6

### 3. Resposta

**Sim**, há outras

E dá para apontar uma: $(1, 1, -1)$. Coluna 1, mais coluna 2, menos coluna 3: zero.

> [!sim] Escolha a mais barata
>
> $2 \times 2$: determinante. Grande: conte pivôs. Teoria: independência das colunas. Computador: posto.

> [!nao] Só para quadradas
>
> Uma $3 \times 2$ pode ter colunas independentes e **não** resolver todo $\vec{b}$. As frases se separam. Antes de usar o teorema, confira se há tantas linhas quanto colunas.

## O outro lado

Trocando cada frase pela negação, tem-se a lista da matriz **singular**: $\det = 0$, alguma coluna sobrando, $A\vec{x} = \vec{0}$ com infinitas soluções, e $A\vec{x} = \vec{b}$ com nenhuma ou infinitas, **nunca** uma.

## Quase singular

No papel, o determinante é zero ou não é. No computador, há matrizes que **quase** são singulares: as colunas são quase paralelas. Um errinho em $\vec{b}$ vira um erro enorme em $\vec{x}$. O nome dessa doença em grau leve é [mau condicionamento](/conceitos/numero-de-condicao).

## Treine

**1.** $A\vec{x} = (1, 2, 3)$ tem infinitas soluções, com $A$ quadrada. Quanto é $\det A$?

> [!resposta] Ver a resposta
>
> $0$.

**2.** $\det A = 0,001$. Tem inversa?

> [!resposta] Ver a resposta
>
> **Sim**: não é zero.

**3.** $A$ e $B$ quadradas e $AB$ inversível. $A$ é inversível?

> [!resposta] Ver a resposta
>
> **Sim**: $\det A \cdot \det B \neq 0$ obriga os dois a não serem zero.
