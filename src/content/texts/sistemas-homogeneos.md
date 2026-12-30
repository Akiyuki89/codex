> [!definicao]
>
> Um sistema é **homogêneo** quando o lado direito é todo zero: $A\vec{x} = \vec{0}$. Ele **sempre** tem a solução $\vec{x} = \vec{0}$, chamada **trivial**. A pergunta interessante é se há **outras**.

> [!analogia] O cabo de guerra parado
>
> Várias pessoas puxam uma argola, cada uma para um lado, e ela não se mexe. Um jeito óbvio de isso acontecer: ninguém puxou. É a solução **trivial**, sem graça. O interessante é quando todos puxam **com força** e mesmo assim dá zero, porque as forças se cancelam.

```figura
titulo: As forças se cancelam?
plano: -5 5 -4 4
altura: igual
controle: a 0 2 1 0.5
controle: b 0 2 1 0.5
controle: c 0 2 1 0.5
leitura: soma = ({2*a-3*b+c}; {a+b-2*c})
seta verde: 0 0 2*a a
seta lilas: 0 0 -3*b b
seta neutro: 0 0 c -2*c
seta ambar: 0 0 2*a-3*b+c a+b-2*c
```

Com os três iguais, a seta âmbar some: $1, 1, 1$ é uma solução não trivial. E $2, 2, 2$ também.

## Só dois finais

“Nenhuma solução” é impossível: o zero sempre serve. Sobra saber:

- pivô em todas as letras: **só** a trivial;
- alguma letra livre: **infinitas**.

> [!sim] Mais letras que equações
>
> Sobra letra, com certeza. Logo, todo sistema homogêneo com mais letras que equações tem solução **não trivial**. Esse fato pequeno sustenta metade da teoria.

## Passo a passo

**$x + 2y - z = 0$ e $2x + 5y + z = 0$.**

### 1. Elimine

$L_2 - 2L_1$: $y + 3z = 0$

### 2. Livre

$z = t$

### 3. Suba

$y = -3t$

### 4. E mais

$x = -2y + z = 7t$

As soluções são $t\,(7, -3, 1)$: uma **reta pela origem**.

Não é preciso escrever a coluna de zeros ao escalonar: operações com linhas nunca a mudam.

## Soluções que geram soluções

Se $\vec{u}$ e $\vec{v}$ resolvem, então $\vec{u} + \vec{v}$ e $5\vec{u}$ também:

$$
A(\vec{u} + \vec{v}) = A\vec{u} + A\vec{v} = \vec{0} + \vec{0} = \vec{0}
$$

Em um sistema comum isso **falha**: $\vec{b} + \vec{b} = 2\vec{b}$. Só o zero tem essa graça. Por isso as soluções de um homogêneo formam uma reta, um plano ou algo maior, **sempre passando pela origem**. Esse conjunto é o [núcleo](/conceitos/nucleo-de-uma-matriz) da matriz.

## A ligação com o sistema comum

Resolver $A\vec{x} = \vec{b}$ dá

$$
\vec{x} = \text{uma solução particular} + \text{todas as do homogêneo}
$$

Ache **uma** resposta qualquer. Todas as outras saem somando soluções de $A\vec{x} = \vec{0}$.

```figura
titulo: O mesmo conjunto, empurrado
plano: -5 5 -3.6 4.4
altura: igual
passo: x − 2y = 0: uma reta pela origem.
curva verde: x/2
ponto neutro: 0 0
passo: x − 2y = −4: a mesma reta, deslocada.
curva verde: x/2
curva lilas: x/2+2
seta ambar: 0 0 0 2 | particular @ 1.3 0.9
ponto neutro: 0 0
```

É por isso que as soluções de um sistema formam retas e planos, e nunca uma curva. As [equações diferenciais](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem) lineares usam exatamente a mesma receita: particular mais homogênea.

## Balancear uma reação

**$a\,\mathrm{H_2} + b\,\mathrm{O_2} \to c\,\mathrm{H_2O}$.** Os átomos não somem:

- hidrogênio: $2a - 2c = 0$;
- oxigênio: $2b - c = 0$.

Duas equações, três letras: há solução. $c = t$, $a = t$, $b = \frac{t}{2}$. Com $t = 2$: $2\,\mathrm{H_2} + \mathrm{O_2} \to 2\,\mathrm{H_2O}$. Toda reação química é um sistema homogêneo.

> [!nao] Trivial não quer dizer errada
>
> $(0, 0, 0)$ é solução legítima. Só não informa nada: “misture zero de cada e não acontece nada”.

## Treine

**1.** $x - y = 0$ e $x + y = 0$.

> [!resposta] Ver a resposta
>
> Só a **trivial**.

**2.** $x + y + z = 0$, uma equação só. Quantas livres?

> [!resposta] Ver a resposta
>
> **Duas**: um plano pela origem.

**3.** $(1, 2, 3)$ resolve um homogêneo. Dê mais duas soluções.

> [!resposta] Ver a resposta
>
> $(2, 4, 6)$ e $(-1, -2, -3)$, por exemplo.
