> [!definicao]
>
> A **geometria analítica** estuda figuras usando **números**. Cada ponto vira um par $(x, y)$, e cada figura vira uma **equação** que os pontos dela obedecem.

> [!analogia] O endereço da cidade
>
> Para explicar onde fica uma loja, você pode fazer um desenho em um guardanapo. Ou pode dizer: “rua 3, número 2”. O desenho mostra, mas é impreciso e não dá para somar. O endereço é seco, mas cabe em um telefonema, e com dois endereços um aplicativo **calcula** a distância. A geometria analítica troca o guardanapo pelo endereço.

```figura
titulo: O mesmo círculo, em desenho e em conta
plano: -4 4 -3.6 3.6
altura: igual
passo: Um desenho: um círculo de raio 3.
circulo verde: 0 0 3
passo: Escolha um ponto dele. Ele tem um endereço: (x, y).
circulo verde: 0 0 3
ponto ambar: 2.4 1.8 | (2,4; 1,8) @ 3.05 2.3
passo: O endereço forma um triângulo, e Pitágoras dá x² + y² = 9.
circulo verde: 0 0 3
poligono lilas: 0 0 2.4 0 2.4 1.8
ponto ambar: 2.4 1.8
passo: Todo ponto do círculo obedece à mesma regra. Nenhum outro obedece.
circulo verde: 0 0 3
ponto ambar: 2.4 1.8
ponto ambar: -1.8 2.4
ponto ambar: 0 -3
ponto erro: 1 1 | 1² + 1² = 2, não 9 @ 1 0.55
```

## A tradução

Toda a matéria é um dicionário de duas colunas:

| No desenho | Na conta |
| --- | --- |
| um ponto | um par $(x, y)$ |
| uma figura | uma equação |
| o ponto está na figura | os números **cabem** na equação |
| duas figuras se cruzam | as duas equações valem **juntas** |
| tamanho | uma raiz quadrada |

Leia a terceira linha outra vez. Ela é a mais importante: **estar na figura é fazer a conta dar certo**.

## Um exemplo inteiro

**O ponto $(2, 5)$ está na reta $y = 2x + 1$?**

### 1. Separe os números

$x = 2$ e $y = 5$

### 2. Ponha no lugar

$5 = 2 \cdot 2 + 1$

### 3. Faça a conta

$5 = 5$

### 4. Leia

Deu certo: o ponto **está** na reta

E o ponto $(3, 6)$? A conta seria $6 = 2 \cdot 3 + 1 = 7$. Deu errado, então ele **não está**. Sem desenhar nada.

## De onde vem a equação de uma figura

Uma equação de figura é a **regra do desenho** escrita com $x$ e $y$. Veja como a regra “ficar a 3 passos do centro” vira conta. O centro é $(0, 0)$ e o ponto é $(x, y)$:

```conta
Da frase para a equação
\text{distância até } (0, 0) = 3 | a regra do círculo de raio 3, em palavras
\text{catetos: } x \text{ e } y | para chegar ao ponto, ande $x$ de lado e $y$ para cima: isso forma um ângulo reto
x^2 + y^2 = 3^2 | Pitágoras: a soma dos quadrados dos catetos é o quadrado da distância
x^2 + y^2 = 9 | $3^2 = 9$: esta é a equação do círculo
```

Agora teste os pontos da figura. Quem é do círculo precisa dar **9**:

```conta
O ponto $(2,4;\; 1,8)$ está no círculo?
x = 2,4 \qquad y = 1,8 | separe os dois números
2,4^2 = 5,76 | o quadrado do $x$
1,8^2 = 3,24 | o quadrado do $y$
5,76 + 3,24 = 9 | deu 9: o ponto **está** no círculo
```

## Duas figuras que se cruzam

Onde a reta $y = x + 1$ corta o círculo $x^2 + y^2 = 25$? O ponto do cruzamento está nas **duas** figuras, então as duas equações valem juntas.

```conta
O cruzamento, sem régua
x^2 + (x + 1)^2 = 25 | na reta, $y$ vale $x + 1$: ponha isso no lugar do $y$
x^2 + x^2 + 2x + 1 = 25 | abra o quadrado: $(x + 1)^2 = x^2 + 2x + 1$
2x^2 + 2x - 24 = 0 | junte os $x^2$ e passe o 25 para a esquerda: $1 - 25 = -24$
x^2 + x - 12 = 0 | divida tudo por 2
(x - 3)(x + 4) = 0 | dois números que somam 1 e multiplicam $-12$: são $4$ e $-3$
x = 3 \quad\text{ou}\quad x = -4 | um produto é zero quando um dos fatores é zero
(3, 4) \quad\text{e}\quad (-4, -3) | ache o $y$ de cada um com $y = x + 1$
```

Confira o primeiro: $3^2 + 4^2 = 9 + 16 = 25$. E o segundo: $16 + 9 = 25$. Os dois estão no círculo.

## Por que não confiar só no desenho

O lápis engana. Duas retas que parecem paralelas podem se cruzar daqui a 200 metros. Três pontos que parecem alinhados podem estar um milímetro tortos. A conta não tem esse problema: ou dá zero, ou não dá.

> [!sim] O desenho continua sendo seu amigo
>
> Rabisque **sempre**, mesmo torto. O rabisco diz o que esperar, e a conta dá o valor exato. Se os dois discordarem, há um erro em algum lugar.

## O que vem neste módulo

- **Pontos e vetores:** medir, dividir e apontar.
- **Retas e circunferências:** as duas figuras mais usadas.
- **Cônicas:** o que aparece ao cortar um cone, das antenas às órbitas.
- **Espaço:** o mesmo, com uma terceira coordenada.

## Onde aparece

O mapa do celular, um jogo, o corte de uma máquina e o desenho de uma letra na tela fazem a mesma coisa: guardam **coordenadas** e calculam com elas. A tela não sabe o que é um círculo. Ela sabe quais pontos obedecem a uma conta.

> [!atencao] De onde veio
>
> A ideia apareceu no século XVII, com René Descartes e Pierre de Fermat, cada um por seu caminho. É por isso que se diz plano **cartesiano**: de *Cartesius*, o nome de Descartes em latim.

## Treine

**1.** O ponto $(1, 4)$ está na reta $y = 3x + 1$?

> [!resposta] Ver a resposta
>
> Ponha $x = 1$ na conta: $3 \cdot 1 + 1 = 4$.
>
> O $y$ do ponto é 4, igual ao resultado.
>
> **Sim**, está na reta.

**2.** O ponto $(3, 4)$ está no círculo $x^2 + y^2 = 25$?

> [!resposta] Ver a resposta
>
> Ponha $x = 3$ e $y = 4$:
>
> $$
> 3^2 + 4^2 = 9 + 16 = 25
> $$
>
> Deu o 25 que a equação pede. **Sim.**

**3.** E o ponto $(5, 1)$, no mesmo círculo?

> [!resposta] Ver a resposta
>
> $$
> 5^2 + 1^2 = 25 + 1 = 26
> $$
>
> A equação pede 25, e veio 26. **Não:** está um tiquinho para fora, porque 26 é maior que 25.
