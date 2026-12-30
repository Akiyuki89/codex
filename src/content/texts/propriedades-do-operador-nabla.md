> [!definicao]
>
> O **nabla** é um “vetor” feito de derivadas. Ele está esperando algo para derivar:

$$
\nabla = \left(\frac{\partial}{\partial x},\; \frac{\partial}{\partial y},\; \frac{\partial}{\partial z}\right)
$$

> [!analogia] O cabo com três encaixes
>
> Um cabo de ferramenta aceita três pontas. Com a chave, aperta. Com a broca, fura. Com a lixa, alisa. O nabla é o cabo. Encoste em uma função, e é o **gradiente**. Use com o ponto, e é o **divergente**. Com o xis, o **rotacional**.

```figura
titulo: O mesmo nabla, três ferramentas
plano: -3.4 3.4 -1.9 1.9
altura: igual
eixos: nenhum
passo: Gradiente: entra número, sai seta.
texto neutro: -2.2 0 | f
seta verde: -1.8 0 1.4 0 | ∇f @ -0.2 0.5
seta ambar: 1.8 -0.4 2.7 0.5
passo: Divergente: entra seta, sai número.
seta ambar: -2.8 -0.4 -1.9 0.5
seta verde: -1.6 0 1.4 0 | ∇ · F @ -0.1 0.5
texto neutro: 2.2 0 | 3
passo: Rotacional: entra seta, sai seta.
seta ambar: -2.8 -0.4 -1.9 0.5
seta verde: -1.6 0 1.4 0 | ∇ × F @ -0.1 0.5
seta lilas: 2.2 -0.6 2.2 0.7
```

| Operação | Entra | Sai |
| --- | --- | --- |
| [$\nabla f$](/conceitos/gradiente-de-uma-funcao) | número | vetor |
| [$\nabla \cdot \vec{F}$](/conceitos/divergente) | vetor | número |
| [$\nabla \times \vec{F}$](/conceitos/rotacional) | vetor | vetor |

> [!sim] Confira pelo tipo
>
> “Gradiente do divergente” faz sentido: número entra, vetor sai. “Divergente do divergente” não: o divergente quer um **vetor**. Esse teste pega metade dos erros.

## As duas identidades que são zero

$$
\nabla \times (\nabla f) = \vec{0} \qquad\qquad \nabla \cdot (\nabla \times \vec{F}) = 0
$$

- **Um morro não tem redemoinho.** Seguir a maior subida nunca leva em círculos.
- **Um giro puro não tem fonte.** O que gira entra e sai na mesma medida.

As duas saem da [ordem das derivadas não importar](/conceitos/derivadas-parciais-de-segunda-ordem). Para a segunda, some:

$$
(R_{yx} - Q_{zx}) + (P_{zy} - R_{xy}) + (Q_{xz} - P_{yz}) = 0
$$

Cada termo aparece duas vezes, com sinais trocados.

## O laplaciano

É o divergente do gradiente:

$$
\nabla^2 f = \nabla \cdot \nabla f = f_{xx} + f_{yy} + f_{zz}
$$

**Quanto o ponto difere da média dos vizinhos.** É a tradução que vale guardar.

```figura
titulo: Compare o centro com os quatro vizinhos
plano: -2.2 2.2 -1.8 1.8
altura: igual
eixos: nenhum
passo: Vizinhos somam 28; o centro, quatro vezes, 20. Laplaciano: +8.
retangulo verde: -0.5 -0.5 1 1 | 5
retangulo neutro: -0.5 0.5 1 1 | 7
retangulo neutro: -0.5 -1.5 1 1 | 8
retangulo neutro: 0.5 -0.5 1 1 | 6
retangulo neutro: -1.5 -0.5 1 1 | 7
passo: Vizinhos somam 20, e quatro vezes o centro também. Laplaciano: 0.
retangulo lilas: -0.5 -0.5 1 1 | 5
retangulo neutro: -0.5 0.5 1 1 | 4
retangulo neutro: -0.5 -1.5 1 1 | 6
retangulo neutro: 0.5 -0.5 1 1 | 3
retangulo neutro: -1.5 -0.5 1 1 | 7
passo: O centro está acima dos vizinhos. Laplaciano: −12.
retangulo ambar: -0.5 -0.5 1 1 | 9
retangulo neutro: -0.5 0.5 1 1 | 6
retangulo neutro: -0.5 -1.5 1 1 | 6
retangulo neutro: 0.5 -0.5 1 1 | 7
retangulo neutro: -1.5 -0.5 1 1 | 5
```

| $\nabla^2 f$ | O ponto está | O calor ali |
| --- | --- | --- |
| $> 0$ | mais frio que em volta | vai subir |
| $< 0$ | mais quente que em volta | vai cair |
| $= 0$ | na média | fica |

Por isso ele aparece nas [equações do calor e da onda](/conceitos/equacoes-diferenciais-parciais).

**$f = x^2 + 3y^2$:** $\nabla^2 f = 2 + 6 = 8$. **$f = x^2 - y^2$:** $2 - 2 = 0$. Uma função com laplaciano zero se chama **harmônica**.

## Regras do produto

| De | Fórmula |
| --- | --- |
| $\nabla(fg)$ | $f\nabla g + g\nabla f$ |
| $\nabla \cdot (f\vec{F})$ | $f\,\nabla \cdot \vec{F} + \nabla f \cdot \vec{F}$ |
| $\nabla \times (f\vec{F})$ | $f\,\nabla \times \vec{F} + \nabla f \times \vec{F}$ |

É a [regra do produto](/conceitos/regra-do-produto) de sempre: derive um, mantenha o outro, some.

## Linearidade

Soma sai, constante sai, nos três: $\nabla \cdot (a\vec{F} + b\vec{G}) = a\nabla \cdot \vec{F} + b\nabla \cdot \vec{G}$.

> [!nao] Trocar a ordem
>
> $\nabla \cdot \vec{F}$ é um número. $\vec{F} \cdot \nabla$ é outra coisa: um operador ainda **com fome**, esperando uma função.

> [!nao] Constante com função
>
> $\nabla \cdot (f\vec{F}) = f\,\nabla \cdot \vec{F}$ só vale se $f$ é constante. Senão, falta o segundo termo.

## Indo mais fundo: como o computador acha contornos

Uma foto em tons de cinza é uma função: em cada ponto, um brilho. Em uma parede lisa, cada ponto é igual à média dos vizinhos, e o laplaciano é **zero**. Na borda de um objeto, o brilho salta, e ele dispara. Então calcule, em cada pixel, “soma dos quatro vizinhos menos quatro vezes o centro” e desenhe o resultado: aparecem os **contornos** da foto, como em um desenho a lápis.

O mesmo cálculo diz se uma foto está **tremida**. Sem bordas nítidas, o laplaciano varia pouco em toda parte. E, subtraindo um pouco do laplaciano da própria foto, as bordas ficam mais fortes: é um jeito de fazer o botão de “nitidez” do editor de fotos. A conta com cinco números da figura acima é feita milhões de vezes, em um piscar de olhos.

## Treine

**1.** Laplaciano de $x^3 y$.

> [!resposta] Ver a resposta
>
> $6xy + 0 = 6xy$.

**2.** Faz sentido $\nabla \times (\nabla \cdot \vec{F})$?

> [!resposta] Ver a resposta
>
> Não. O divergente é um número, e o rotacional precisa de um vetor.

**3.** $\ln(x^2 + y^2)$ é harmônica, fora da origem?

> [!resposta] Ver a resposta
>
> Sim: $f_{xx} = \frac{2y^2 - 2x^2}{r^4}$ e $f_{yy}$ é o oposto.
