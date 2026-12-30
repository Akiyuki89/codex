> [!definicao]
>
> **Provar com coordenadas** é pôr a figura em um par de eixos, dar **letras** aos pontos, e mostrar por conta que a afirmação vale sempre.

> [!analogia] Tirar a foto do ângulo certo
>
> O prédio é o mesmo. De um lado, a foto sai torta e cheia de fios. Do outro, retinha. Você não muda o prédio: muda **onde fica**. Escolher os eixos é escolher de onde fotografar.

```figura
titulo: Junte os meios dos lados
plano: -0.8 8 -1.4 6.4
altura: igual
controle: a 0.5 6 1.5 0.5
controle: b 2 5.5 5 0.5
leitura: mova um canto: a figura verde continua com os lados opostos paralelos
poligono neutro: 0 0 6 -1 7.5 4 a b
poligono verde: 3 -0.5 6.75 1.5 (7.5+a)/2 (4+b)/2 a/2 b/2
ponto ambar: a b
```

## O método

### 1. Escolha os eixos

um canto na origem, um lado no eixo $x$

### 2. Dê letras

e use a figura para economizar

### 3. Traduza

“meio”, “perpendicular”, “igual” viram contas

### 4. Calcule

até a afirmação aparecer

## Primeiro: a mediana do triângulo retângulo

**A mediana até a hipotenusa mede metade dela.**

O ângulo reto na origem, catetos nos eixos: $A(2a, 0)$, $B(0, 2b)$. O meio é $M(a, b)$.

$$
OM = \sqrt{a^2 + b^2} \qquad AB = \sqrt{4a^2 + 4b^2} = 2\sqrt{a^2 + b^2}
$$

Metade, sempre. Acabou.

> [!sim] Escreva $2a$, não $a$
>
> Se vai tirar meios, comece com o dobro, e as frações somem. É o tipo de esperteza que se aprende na segunda vez.

## Segundo: o quadrilátero de Varignon

**Os meios dos lados de qualquer quadrilátero formam um paralelogramo.** (É a figura.)

Cantos $2A, 2B, 2C, 2D$, como vetores. Meios: $A + B$, $B + C$, $C + D$, $D + A$.

Dois lados opostos: $(B + C) - (A + B) = C - A$, e $(C + D) - (D + A) = C - A$. **Iguais**: mesma direção e mesmo tamanho. É paralelogramo.

Nem usamos que os pontos estão em um plano. Vale para um quadrilátero **torto no espaço**.

## Terceiro: a lei do paralelogramo

**A soma dos quadrados das diagonais é a soma dos quadrados dos quatro lados.** Um canto na origem, vizinhos em $\vec{u}$ e $\vec{v}$. As diagonais são $\vec{u} + \vec{v}$ e $\vec{u} - \vec{v}$:

$$
|\vec{u} + \vec{v}|^2 + |\vec{u} - \vec{v}|^2 = 2|\vec{u}|^2 + 2|\vec{v}|^2
$$

Os termos $2\vec{u} \cdot \vec{v}$ se cancelam.

> [!nao] Exemplo não é prova
>
> Mostrar que vale para $(3, 4)$ diz que vale para $(3, 4)$. A letra é o que faz valer para **todos**.

> [!nao] Não escolha um caso especial sem querer
>
> Pôr o triângulo em $(0, 0)$, $(2a, 0)$, $(a, b)$ parece geral, e é só o **isósceles**. O terceiro canto tem de ter letra própria nas duas casas.

## Coordenadas ou régua?

| Coordenadas | Geometria pura |
| --- | --- |
| sempre dá para começar | exige uma ideia |
| a conta pode ser longa | a prova é curta |
| garante a resposta | mostra o **porquê** |

Descartes inventou o método em 1637 justamente para trocar inspiração por rotina. Hoje, programas de computador provam teoremas de geometria assim, resolvendo os sistemas que aparecem.

## Treine

**1.** Prove que as diagonais de um retângulo são iguais.

> [!resposta] Ver a resposta
>
> $(0,0)$, $(a, 0)$, $(a, b)$, $(0, b)$: as duas medem $\sqrt{a^2 + b^2}$.

**2.** Prove que o segmento entre os meios de dois lados é metade do terceiro.

> [!resposta] Ver a resposta
>
> $(0,0)$, $(2a, 0)$, $(2b, 2c)$: meios $(b, c)$ e $(a + b, c)$. Distância $a$, horizontal ✓.

**3.** Que eixos usar para um losango?

> [!resposta] Ver a resposta
>
> As **diagonais**: cantos $(\pm a, 0)$ e $(0, \pm b)$.
