> [!definicao]
>
> Uma **transformação afim** é uma linear seguida de uma **translação**:

$$
T(\vec{x}) = A\vec{x} + \vec{b}
$$

> [!analogia] O táxi
>
> Cobra 5 reais para entrar e 3 por quilômetro. A parte “3 por km” é linear. Os 5 da bandeirada são o **empurrão**: já existem antes de o carro andar. Todo táxi é afim. Se não houvesse bandeirada, seria linear.

```figura
titulo: Girar, esticar e depois empurrar
plano: -4 6 -2.6 4.4
altura: igual
controle: g 0 360 30 10
controle: h -2 4 2 0.5
controle: k -2 2 1 0.5
leitura: girar {g}° e somar ({h}, {k})
poligono neutro: 0 0 1.6 0 1.6 1 0.8 1.7 0 1
poligono verde: h k h+1.6*cos(g*pi/180) k+1.6*sen(g*pi/180) h+1.6*cos(g*pi/180)-sen(g*pi/180) k+1.6*sen(g*pi/180)+cos(g*pi/180) h+0.8*cos(g*pi/180)-1.7*sen(g*pi/180) k+0.8*sen(g*pi/180)+1.7*cos(g*pi/180) h-sen(g*pi/180) k+cos(g*pi/180)
seta ambar: 0 0 h k
```

## Por que não é linear

$T(\vec{0}) = \vec{b}$. Se $\vec{b} \neq \vec{0}$, a origem saiu do lugar. Também $T(2\vec{x}) \neq 2T(\vec{x})$: o empurrão não dobra.

```conta
No táxi: $T(x) = 3x + 5$
T(4) = 12 + 5 = 17 | uma corrida de 4 km
2 \cdot T(4) = 34 | duas corridas de 4 km: duas bandeiradas
T(8) = 24 + 5 = 29 | uma corrida de 8 km: uma bandeirada
34 - 29 = 5 | a diferença é o empurrão
```

O que ela **mantém**: retas continuam retas, paralelas continuam paralelas, e o ponto médio vai para o ponto médio. Áreas são multiplicadas por $|\det A|$: empurrar não altera tamanho.

```conta
O ponto médio
T\!\left(\frac{\vec{p} + \vec{q}}{2}\right) = \frac{A\vec{p} + A\vec{q}}{2} + \vec{b} | a parte linear passa por dentro
\frac{T(\vec{p}) + T(\vec{q})}{2} = \frac{A\vec{p} + \vec{b} + A\vec{q} + \vec{b}}{2} | agora a média das saídas
= \frac{A\vec{p} + A\vec{q}}{2} + \vec{b} | metade de dois $\vec{b}$ é um $\vec{b}$: **igual**
```

No táxi: a média entre 4 km e 8 km é 6 km, e custa $T(6) = 23$. A média dos preços é $\frac{17 + 29}{2} = 23$ ✓.

## Tudo em uma matriz

Acrescente um 1 no fim do ponto, como nas [coordenadas homogêneas](/conceitos/coordenadas-homogeneas):

$$
\begin{pmatrix} a & b & h \\ c & d & k \\ 0 & 0 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \\ 1 \end{pmatrix} = \begin{pmatrix} ax + by + h \\ cx + dy + k \\ 1 \end{pmatrix}
$$

No bloco de cima à esquerda, $A$. Na última coluna, $\vec{b}$. Agora encadear afins é **só multiplicar**.

```conta
Como o 1 faz o empurrão aparecer
a \cdot x + b \cdot y + h \cdot 1 = ax + by + h | linha 1 vezes $(x, y, 1)$: o $h$ entra inteiro
c \cdot x + d \cdot y + k \cdot 1 = cx + dy + k | linha 2
0 \cdot x + 0 \cdot y + 1 \cdot 1 = 1 | linha 3: o 1 continua lá, pronto para a próxima
```

```conta
Encadear duas, sem a matriz grande
T(\vec{x}) = A\vec{x} + \vec{b} | a primeira
S(\vec{y}) = C\vec{y} + \vec{d} | a segunda
S(T(\vec{x})) = C(A\vec{x} + \vec{b}) + \vec{d} | ponha uma dentro da outra
= (CA)\vec{x} + (C\vec{b} + \vec{d}) | distribua: outra afim, com o primeiro empurrão transformado por $C$
```

## Girar em torno de um ponto

**Gire 90° em torno de $(3, 1)$.**

### 1. Leve o ponto à origem

subtraia $(3, 1)$: $(x - 3,\; y - 1)$

### 2. Gire

$(-(y - 1),\; x - 3)$

### 3. Traga de volta

some $(3, 1)$

### 4. Resultado

$(4 - y,\; x - 2)$

Teste com o próprio centro: $(4 - 1,\; 3 - 2) = (3, 1)$. Ficou parado ✓.

---

```conta
As três etapas, com outro ponto
(5, 1) - (3, 1) = (2, 0) | visto do centro: 2 para a direita
(2, 0) \;\to\; (0, 2) | girado de 90°: 2 para cima
(0, 2) + (3, 1) = (3, 3) | de volta
(4 - 1, \; 5 - 2) = (3, 3) | pela fórmula pronta $(4 - y, \; x - 2)$: igual
```

Em matriz: $\begin{pmatrix} 0 & -1 & 4 \\ 1 & 0 & -2 \\ 0 & 0 & 1 \end{pmatrix}$.

> [!nao] Mover e girar não comutam
>
> “Ande 3 e gire” deixa o objeto girado, no lugar 3. “Gire e ande 3” anda na direção nova. Em um jogo, é a diferença entre a Terra **girar em si mesma** e **dar a volta** no Sol.

## Achar uma afim por pontos

No plano são seis números desconhecidos. Cada ponto com seu destino dá duas equações. Logo, **três pontos** não alinhados definem tudo. É como se cola uma textura em um triângulo, e como se alinha uma foto de satélite ao mapa.

**$(0, 0) \to (2, 1)$, $(1, 0) \to (5, 1)$, $(0, 1) \to (2, 3)$.** O primeiro dá $\vec{b} = (2, 1)$. Tirando $\vec{b}$ dos outros: colunas $(3, 0)$ e $(0, 2)$.

```conta
Cada ponto entrega um pedaço
T(0, 0) = A\vec{0} + \vec{b} = (2, 1) | a origem mostra o empurrão
T(1, 0) = (\text{coluna } 1) + \vec{b} = (5, 1) | a seta $(1, 0)$ mostra a coluna 1, mais o empurrão
(5, 1) - (2, 1) = (3, 0) | tire o empurrão: coluna 1
(2, 3) - (2, 1) = (0, 2) | o mesmo com a outra: coluna 2
```

$$
T(x, y) = (3x + 2,\; 2y + 1)
$$

## Desfazer

$\vec{y} = A\vec{x} + \vec{b}$. Primeiro tire o empurrão, depois a matriz: $\vec{x} = A^{-1}(\vec{y} - \vec{b})$. É a [meia e o sapato](/conceitos/propriedades-da-transposta-e-da-inversa) outra vez.

```conta
Desfazer $T(x, y) = (3x + 2, \; 2y + 1)$
T(4, 5) = (14, 11) | a ida
(14, 11) - (2, 1) = (12, 10) | tire o empurrão
\left(\frac{12}{3}, \; \frac{10}{2}\right) = (4, 5) | desfaça a escala 3, 2: voltou
```

## Onde está

- **Na sua tela:** toda página que gira, aumenta ou desloca um elemento usa seis números, exatamente os de uma afim do plano.
- **Celsius para Fahrenheit:** $F = 1,8C + 32$.
- **Redes neurais:** cada camada é $A\vec{x} + \vec{b}$; o $\vec{b}$ se chama viés.
- **Samambaias:** repetindo ao acaso quatro transformações afins, surge o desenho de uma folha de samambaia inteira.

## Treine

**1.** $T(x, y) = (x + 2,\; -y)$: quem é $A$ e quem é $\vec{b}$?

> [!resposta] Ver a resposta
>
> O que sobra com $x = y = 0$ é o empurrão: $\vec{b} = (2, 0)$.
>
> O resto, $(x, -y)$, é a parte linear:
>
> $$
> A = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}
> $$
>
> Espelha no eixo $x$ e anda 2 para a direita.

**2.** Uma afim tem $\det A = 3$. A área de um terreno de 10 vira quanto?

> [!resposta] Ver a resposta
>
> O empurrão não muda área, e a matriz multiplica por $|\det A| = 3$.
>
> $10 \cdot 3 = 30$.

**3.** $F = 1,8C + 32$: que temperatura tem o mesmo número nas duas escalas?

> [!resposta] Ver a resposta
>
> O mesmo número nas duas: $C = 1,8C + 32$.
>
> $C - 1,8C = 32$, ou seja, $-0,8C = 32$.
>
> $C = \frac{32}{-0,8} = -40$. Confira: $1,8 \cdot (-40) + 32 = -72 + 32 = -40$ ✓.
>
> É o ponto **fixo** da afim.
