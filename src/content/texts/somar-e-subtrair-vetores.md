> [!definicao]
>
> Para **somar** vetores, some as componentes uma a uma. Para **subtrair**, subtraia:

$$
(a, b) + (c, d) = (a + c,\; b + d) \qquad (a, b) - (c, d) = (a - c,\; b - d)
$$

> [!analogia] O barco e a correnteza
>
> O barco rema para a outra margem. O rio, sem pedir licença, empurra para baixo. O barco não escolhe um dos dois: faz **os dois ao mesmo tempo** e chega em diagonal. O caminho que ele percorre de verdade é a soma dos dois empurrões.

```figura
titulo: Encaixe a cauda de um na ponta do outro
plano: -0.6 7.4 -0.6 5.4
altura: igual
passo: O primeiro vetor: u = (4, 1).
seta verde: 0 0 4 1 | u @ 3 1.2
passo: Comece o segundo na ponta do primeiro: v = (2, 3).
seta verde: 0 0 4 1 | u @ 3 1.2
seta lilas: 4 1 6 4 | v @ 5.5 2.4
passo: A soma vai do começo ao fim: (6, 4).
seta verde: 0 0 4 1 | u @ 3 1.2
seta lilas: 4 1 6 4 | v @ 5.5 2.4
seta ambar: 0 0 6 4 | u + v @ 2.6 2.4
passo: Na outra ordem, chega ao mesmo lugar: é um paralelogramo.
seta verde: 0 0 4 1 | u @ 3 1.2
seta lilas: 4 1 6 4 | v @ 5.5 2.4
seta lilas: 0 0 2 3
seta verde: 2 3 6 4
seta ambar: 0 0 6 4
```

## Passo a passo

**$\vec{u} = (5, -2)$ e $\vec{v} = (-3, 6)$.**

### 1. Some os x

$5 + (-3) = 2$

### 2. Some os y

$-2 + 6 = 4$

### 3. A soma

$\vec{u} + \vec{v} = (2, 4)$

### 4. A diferença

$\vec{u} - \vec{v} = (8, -8)$

## Dois desenhos, uma conta

- **Ponta com cauda:** encaixe um depois do outro. Bom para muitos vetores: siga a fila até o fim.
- **Paralelogramo:** ponha os dois saindo do mesmo lugar e complete a figura. A soma é a diagonal. Bom para forças puxando o mesmo objeto.

O resultado se chama vetor **resultante**: uma seta só, que faz sozinha o serviço de todas.

## Subtrair no desenho

A diferença é a seta que **falta** para ir de um até o outro.

```figura
titulo: u − v vai da ponta de v até a ponta de u
plano: -0.6 6.8 -0.6 5
altura: igual
seta verde: 0 0 5 2 | u @ 3 0.75
seta lilas: 0 0 2 4 | v @ 0.6 2.4
seta ambar: 2 4 5 2 | u − v @ 4.2 3.6
```

Como lembrar o sentido? Pergunte: “$\vec{v}$ mais o quê dá $\vec{u}$?”. Se a resposta se soma a $\vec{v}$, ela **começa** na ponta de $\vec{v}$.

É daí que sai a fórmula do [vetor entre dois pontos](/conceitos/componentes-de-um-vetor): $\overrightarrow{AB} = B - A$.

> [!nao] As duas diagonais
>
> No paralelogramo de $\vec{u}$ e $\vec{v}$, uma diagonal é a **soma** e a outra é a **diferença**. A soma é a que sai do canto de onde os dois partem.

## O tamanho da soma

Some primeiro, meça depois:

$$
\lVert \vec{u} + \vec{v} \rVert \neq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert
$$

Com $\vec{u} = (4, 0)$ e $\vec{v} = (0, 3)$, a soma é $(4, 3)$, de tamanho 5, e não 7. Só dá 7 se os dois apontarem para o mesmo lado. E dá 1 se forem opostos. O tamanho da soma fica sempre **entre 1 e 7**.

## Um problema de verdade

**Um avião voa a 800 km/h para o leste. O vento sopra a 60 km/h para o norte. Qual é a velocidade em relação ao chão?**

$$
(800, 0) + (0, 60) = (800, 60)
$$

O tamanho é $\sqrt{800^2 + 60^2} \approx 802$ km/h, e o desvio é $\arctan\frac{60}{800} \approx 4,3°$ para o norte. Parece pouco. Em uma hora, são **60 km** fora da rota. Por isso o piloto aponta o nariz um pouco contra o vento.

> [!sim] Vários de uma vez
>
> Forças $(3, 0)$, $(-1, 4)$ e $(-2, -4)$: a soma é $(0, 0)$. Encaixadas em fila, elas voltam ao começo. O objeto **não sai do lugar**: está em equilíbrio.

## Treine

**1.** $(2, 7) + (-5, 1)$.

> [!resposta] Ver a resposta
>
> $(-3, 8)$.

**2.** $(4, -1) - (6, -3)$.

> [!resposta] Ver a resposta
>
> $(-2, 2)$.

**3.** Dois cavalos puxam com $(30, 10)$ e $(20, -10)$. Qual é a resultante?

> [!resposta] Ver a resposta
>
> $(50, 0)$: os desvios para os lados se cancelam e o carro vai reto.
