> [!definicao]
>
> Uma **quádrica** é uma superfície de equação do **segundo grau** em $x$, $y$ e $z$. É a prima espacial das [cônicas](/conceitos/reconhecer-uma-conica-pela-equacao). Sem termos misturados, ela se reconhece pelos **sinais**.

> [!analogia] O guia de pássaros
>
> O observador não decora mil pássaros. Ele pergunta: tem bico curvo? Peito vermelho? Rabo longo? Três respostas e a página do guia aparece. Com as quádricas é igual: três perguntas curtas e o nome sai.

```figura
titulo: O álbum de família
plano: -3.4 3.4 -2.9 2.9
altura: igual
eixos: nenhum
passo: Elipsoide: três positivos, igual a 1.
superficie3 verde: 2.2*sen(u)*cos(v) 2.8*sen(u)*sen(v) 1.5*cos(u) 0 pi 0 2*pi
passo: Hiperboloide de uma folha: um negativo.
superficie3 verde: raiz(0.6+v^2)*cos(u) raiz(0.6+v^2)*sen(u) v 0 2*pi -1.9 1.9
passo: Hiperboloide de duas folhas: dois negativos.
superficie3 verde: v*cos(u) v*sen(u) raiz(0.5+v^2) 0 2*pi 0 1.8
superficie3 verde: v*cos(u) v*sen(u) -raiz(0.5+v^2) 0 2*pi 0 1.8
passo: Cone: igual a zero.
superficie3 lilas: v*cos(u) v*sen(u) v 0 2*pi -2 2
passo: Paraboloide elíptico: uma letra sem quadrado, sinais iguais.
superficie3 ambar: v*cos(u) v*sen(u) 0.8*v^2-1.6 0 2*pi 0 2.1
passo: Paraboloide hiperbólico: uma letra sem quadrado, sinais contrários.
superficie ambar: 0.4*x^2-0.4*y^2 -2 2 -2 2
```

## As três perguntas

**1. Alguma letra não aparece?** É um **[cilindro](/conceitos/cilindros-e-cones)**, com o perfil da curva que sobrou.

**2. Alguma letra aparece só sem quadrado?** É um **[paraboloide](/conceitos/paraboloides)**. Sinais iguais: tigela. Contrários: sela.

**3. As três têm quadrado?** Conte os sinais de menos com 1 à direita.

| À direita | Menos | Superfície |
| --- | --- | --- |
| $1$ | 0 | [elipsoide](/conceitos/elipsoide) |
| $1$ | 1 | [hiperboloide](/conceitos/hiperboloides), 1 folha |
| $1$ | 2 | hiperboloide, 2 folhas |
| $0$ | 1 ou 2 | [cone](/conceitos/cilindros-e-cones) |

## Praticar

- $x^2 + 4y^2 + z^2 = 8$: três positivos. **Elipsoide.**
- $x^2 + z^2 = 4y$: o $y$ sem quadrado, sinais iguais. **Tigela**, abrindo no eixo $y$.
- $x^2 = y^2 + 3z^2$: passe tudo: igual a zero. **Cone**, no eixo $x$.
- $y^2 - z = 0$: falta o $x$. **Cilindro** parabólico.
- $4z^2 - x^2 - y^2 = 4$: dois menos. **Duas folhas.**

> [!nao] Arrume antes de contar
>
> O lado direito precisa ser **1** ou **0**. Se for negativo, troque todos os sinais. E junte as letras do mesmo lado: em $z^2 = 1 - x^2 - y^2$ os menos são de mentira, e a figura é uma esfera.

## Fora do lugar

**$x^2 + y^2 - z^2 - 2x + 4z - 4 = 0$.**

### 1. Agrupe

$(x^2 - 2x) + y^2 - (z^2 - 4z) = 4$

### 2. Complete

$(x - 1)^2 + y^2 - (z - 2)^2 = 4 + 1 - 4$

### 3. Leia

$(x - 1)^2 + y^2 - (z - 2)^2 = 1$

### 4. Nome

Uma folha, centro $(1, 0, 2)$

## Quem é o eixo?

É a letra **diferente das outras duas**: a do sinal único, ou a sem quadrado. Nos cilindros, a que falta.

> [!sim] Na dúvida, corte
>
> Ponha $z = 0$, depois $x = 0$, depois $y = 0$. São três cônicas, fáceis de desenhar. Encaixe as três e a superfície aparece. Funciona até quando você esqueceu os nomes.

## Com termos misturados

Se aparecer $xy$, $xz$ ou $yz$, a quádrica está **girada**. No plano, um ângulo resolvia. No espaço, monta-se uma matriz 3 por 3 e procuram-se os [autovalores](/conceitos/autovalores-e-autovetores): são os três coeficientes depois de endireitar, e os sinais deles entram na mesma tabela. É a ligação com as [formas quadráticas](/conceitos/formas-quadraticas).

## Por que só essas?

São poucos os jeitos de combinar três sinais com um número à direita. No plano, isso dava três cônicas. No espaço, dá esta tabela e alguns casos degenerados, como dois planos ou um ponto. **Não há outra** superfície de segundo grau.

## Treine

**1.** $9x^2 + y^2 - z^2 = 0$.

> [!resposta] Ver a resposta
>
> **Cone** elíptico, no eixo $z$.

**2.** $z = y^2 - 2x^2$.

> [!resposta] Ver a resposta
>
> **Sela.**

**3.** $x^2 + y^2 + z^2 = 6x$.

> [!resposta] Ver a resposta
>
> $(x - 3)^2 + y^2 + z^2 = 9$: esfera de centro $(3, 0, 0)$ e raio 3.
