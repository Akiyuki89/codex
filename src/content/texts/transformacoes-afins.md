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

O que ela **mantém**: retas continuam retas, paralelas continuam paralelas, e o ponto médio vai para o ponto médio. Áreas são multiplicadas por $|\det A|$: empurrar não altera tamanho.

## Tudo em uma matriz

Acrescente um 1 no fim do ponto, como nas [coordenadas homogêneas](/conceitos/coordenadas-homogeneas):

$$
\begin{pmatrix} a & b & h \\ c & d & k \\ 0 & 0 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \\ 1 \end{pmatrix} = \begin{pmatrix} ax + by + h \\ cx + dy + k \\ 1 \end{pmatrix}
$$

No bloco de cima à esquerda, $A$. Na última coluna, $\vec{b}$. Agora encadear afins é **só multiplicar**.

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

Em matriz: $\begin{pmatrix} 0 & -1 & 4 \\ 1 & 0 & -2 \\ 0 & 0 & 1 \end{pmatrix}$.

> [!nao] Mover e girar não comutam
>
> “Ande 3 e gire” deixa o objeto girado, no lugar 3. “Gire e ande 3” anda na direção nova. Em um jogo, é a diferença entre a Terra **girar em si mesma** e **dar a volta** no Sol.

## Achar uma afim por pontos

No plano são seis números desconhecidos. Cada ponto com seu destino dá duas equações. Logo, **três pontos** não alinhados definem tudo. É como se cola uma textura em um triângulo, e como se alinha uma foto de satélite ao mapa.

**$(0, 0) \to (2, 1)$, $(1, 0) \to (5, 1)$, $(0, 1) \to (2, 3)$.** O primeiro dá $\vec{b} = (2, 1)$. Tirando $\vec{b}$ dos outros: colunas $(3, 0)$ e $(0, 2)$.

$$
T(x, y) = (3x + 2,\; 2y + 1)
$$

## Desfazer

$\vec{y} = A\vec{x} + \vec{b}$. Primeiro tire o empurrão, depois a matriz: $\vec{x} = A^{-1}(\vec{y} - \vec{b})$. É a [meia e o sapato](/conceitos/propriedades-da-transposta-e-da-inversa) outra vez.

## Onde está

- **Na sua tela:** toda página que gira, aumenta ou desloca um elemento usa seis números, exatamente os de uma afim do plano.
- **Celsius para Fahrenheit:** $F = 1,8C + 32$.
- **Redes neurais:** cada camada é $A\vec{x} + \vec{b}$; o $\vec{b}$ se chama viés.
- **Samambaias:** repetindo ao acaso quatro transformações afins, surge o desenho de uma folha de samambaia inteira.

## Treine

**1.** $T(x, y) = (x + 2,\; -y)$: quem é $A$ e quem é $\vec{b}$?

> [!resposta] Ver a resposta
>
> $A = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$, $\vec{b} = (2, 0)$.

**2.** Uma afim tem $\det A = 3$. A área de um terreno de 10 vira quanto?

> [!resposta] Ver a resposta
>
> $30$.

**3.** $F = 1,8C + 32$: que temperatura tem o mesmo número nas duas escalas?

> [!resposta] Ver a resposta
>
> $C = 1,8C + 32$: $C = -40$. É o ponto **fixo** da afim.
