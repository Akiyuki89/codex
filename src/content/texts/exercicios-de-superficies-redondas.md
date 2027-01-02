> [!analogia] O torno do oleiro
>
> Encoste o dedo no barro girando e nasce um **vaso**: um perfil que deu a volta. Lata, funil, bola e rosquinha saem assim. Então, para medir quase qualquer coisa redonda, basta conhecer o **perfil** e a distância dele até o eixo.

```figura
titulo: Um plano corta a esfera de raio 2,5
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
controle: h -2.4 2.4 1.5 0.1
leitura: corte na altura {h}, círculo de raio {raiz(6.25-h^2)}
superficie3 neutro: 2.5*sen(u)*cos(v) 2.5*sen(u)*sen(v) 2.5*cos(u) 0 pi 0 2*pi
curva3 ambar: raiz(6.25-h^2)*cos(t) raiz(6.25-h^2)*sen(t) h 0 2*pi
```

## Um exercício feito do começo ao fim

Na equação aberta de uma esfera, o centro e o raio estão escondidos. **Complete o quadrado** em cada letra e eles aparecem. Depois, um corte deitado é trocar o $z$ por um número.

Ache o centro e o raio de $x^2 + y^2 + z^2 - 4x + 2y - 6z = 2$, e diga o que o plano $z = 5$ corta nela.

```conta
O centro e o raio
x^2 - 4x = (x - 2)^2 - 4 | metade do $-4$ é $-2$; tire o $4$ que sobra
y^2 + 2y = (y + 1)^2 - 1 | metade do $2$ é $1$
z^2 - 6z = (z - 3)^2 - 9 | metade do $-6$ é $-3$
2 + 4 + 1 + 9 = 16 | o que foi tirado passa somando para o outro lado
(x - 2)^2 + (y + 1)^2 + (z - 3)^2 = 16 | a forma que se lê
C = (2, -1, 3), \quad r = 4 | sinais trocados no centro, e a raiz de 16
```

```conta
O corte em z = 5
(x - 2)^2 + (y + 1)^2 + (5 - 3)^2 = 16 | troque o $z$ por 5
(x - 2)^2 + (y + 1)^2 = 12 | $16 - 4$
\text{raio} = \sqrt{12} \approx 3,46 | é um círculo, com centro $(2, -1)$ nessa altura
```

Confira a esfera com o ponto mais alto dela, $(2, -1, 7)$, na equação aberta: $4 + 1 + 49 - 8 - 2 - 42 = 2$. E o corte por Pitágoras: 2 acima do centro, com raio 4, sobra $\sqrt{16 - 4}$.

## Fácil

**1.** Diga o centro e o raio de $(x - 1)^2 + (y + 4)^2 + z^2 = 36$.

> [!resposta] Ver a resolução
>
> A equação de uma esfera mostra o centro e o raio:
>
> $$
> (x - a)^2 + (y - b)^2 + (z - c)^2 = r^2
> $$
>
> Compare parte por parte. $x - 1$ dá $a = 1$. $y + 4$ é $y - (-4)$, e dá $b = -4$. $z$ sozinho é $z - 0$, e dá $c = 0$.
>
> O lado direito é o raio **ao quadrado**: $r = \sqrt{36} = 6$.
>
> Centro **$(1, -4, 0)$** e raio **6**.

**2.** O que é $x^2 + y^2 = 25$ no espaço?

> [!resposta] Ver a resolução
>
> No plano, $x^2 + y^2 = 25$ é uma circunferência de raio $\sqrt{25} = 5$.
>
> No espaço, o $z$ não aparece. Então ele pode ser qualquer número: a mesma circunferência se repete em toda altura.
>
> Empilhadas, elas formam um **cilindro** de raio 5 em torno do eixo $z$, sem fim para cima e para baixo.
>
> Confira: $(3, 4, 0)$ e $(3, 4, 100)$ cumprem a equação, porque $9 + 16 = 25$.

**3.** $(1, 2, 2)$ está dentro, fora ou em cima da esfera de raio 3 na origem?

> [!resposta] Ver a resolução
>
> Compare a distância até o centro com o raio. Ao quadrado, para evitar a raiz:
>
> $$
> 1^2 + 2^2 + 2^2 = 9 \qquad r^2 = 3^2 = 9
> $$
>
> São iguais: o ponto está **em cima** da esfera.
>
> Se desse menos de 9, estaria dentro. Mais de 9, fora.

**4.** Que figura aparece ao girar a reta $x = 2$ em torno do eixo $z$?

> [!resposta] Ver a resolução
>
> A reta $x = 2$, no plano do $x$ e do $z$, fica em pé, a 2 do eixo $z$ em toda altura.
>
> Ao girar, cada ponto dela faz uma circunferência de raio 2. Todas têm o mesmo tamanho.
>
> É um **cilindro** de raio 2, com equação $x^2 + y^2 = 4$.

**5.** Quantos lados e quantas bordas tem uma fita de Möbius?

> [!resposta] Ver a resolução
>
> Pegue uma tira de papel, torça uma ponta meia-volta e cole na outra.
>
> **Lados.** Passe o lápis pelo meio sem levantar. Ele volta ao começo depois de riscar os dois lados do papel. Viraram **um** só.
>
> **Bordas.** Siga a beirada com o dedo. A borda de cima continua na de baixo, por causa da torção, e volta ao começo. Também é **uma**.

## Médio

**6.** Ache o centro e o raio de $x^2 + y^2 + z^2 - 2x + 6y - 4z = 11$.

> [!resposta] Ver a resolução
>
> Complete o quadrado em cada letra. A metade do número que acompanha a letra vai para dentro do parêntese:
>
> $$
> x^2 - 2x = (x - 1)^2 - 1
> $$
>
> $$
> y^2 + 6y = (y + 3)^2 - 9
> $$
>
> $$
> z^2 - 4z = (z - 2)^2 - 4
> $$
>
> Passe o que sobrou para o outro lado:
>
> $$
> (x - 1)^2 + (y + 3)^2 + (z - 2)^2 = 11 + 1 + 9 + 4 = 25
> $$
>
> Centro **$(1, -3, 2)$** e raio **5**.
>
> Confira com o ponto $(6, -3, 2)$, a 5 do centro: $36 + 9 + 4 - 12 - 18 - 8 = 11$.

**7.** O plano $z = 3$ corta a esfera $x^2 + y^2 + z^2 = 25$ em quê?

> [!resposta] Ver a resolução
>
> Todo ponto do corte tem $z = 3$. Troque na equação:
>
> $$
> x^2 + y^2 + 9 = 25
> $$
>
> $$
> x^2 + y^2 = 16
> $$
>
> É um **círculo** de raio $\sqrt{16} = 4$, na altura 3.
>
> Confira por Pitágoras: raio da esfera 5, altura 3, raio do corte 4. É o triângulo 3, 4, 5.

**8.** Um cone tem raio 3 e altura 4. Ache o volume e a área lateral.

> [!resposta] Ver a resolução
>
> **Volume.** O cone é um terço do cilindro com a mesma base e a mesma altura:
>
> $$
> \frac{\pi r^2 h}{3} = \frac{\pi \cdot 9 \cdot 4}{3} = 12\pi \approx 37,7
> $$
>
> **Lado inclinado.** O raio, a altura e ele formam um triângulo retângulo:
>
> $$
> \sqrt{3^2 + 4^2} = \sqrt{25} = 5
> $$
>
> **Área lateral** é $\pi$ vezes o raio vezes o lado inclinado, e não vezes a altura:
>
> $$
> \pi \cdot 3 \cdot 5 = 15\pi \approx 47,1
> $$

**9.** Uma boia tem $R = 5$ e $r = 2$ (toro). Qual é o volume?

> [!resposta] Ver a resolução
>
> O toro é um círculo de raio $r$ que dá uma volta em torno do eixo. O volume é a área desse círculo vezes o caminho que o **centro** dele anda.
>
> **A área:** $\pi \cdot 2^2 = 4\pi$.
>
> **O caminho:** $2\pi \cdot 5 = 10\pi$.
>
> $$
> 4\pi \cdot 10\pi = 40\pi^2 \approx 395
> $$
>
> Confira esticando a boia na cabeça: vira um cilindro de raio 2 e comprimento $10\pi \approx 31,4$. Volume: $12,57 \cdot 31,4 \approx 395$.

**10.** Gire a reta $z = 2x$ em torno do eixo $z$. Qual é a equação?

> [!resposta] Ver a resolução
>
> No perfil, o $x$ é a distância até o eixo $z$. Depois de girar, essa distância passa a ser $\sqrt{x^2 + y^2}$.
>
> Como ela nunca é negativa, e a reta tem também o lado do $x$ negativo, eleve ao quadrado antes:
>
> $$
> z = 2x \quad \Rightarrow \quad z^2 = 4x^2
> $$
>
> Agora troque $x^2$ por $x^2 + y^2$:
>
> $$
> z^2 = 4(x^2 + y^2)
> $$
>
> É um **cone** duplo, com a ponta na origem.
>
> Confira: na altura $z = 2$, $x^2 + y^2 = 1$. O raio é 1, e a reta tem $x = 1$ quando $z = 2$.

## Difícil

**11.** Ache o plano tangente a $x^2 + y^2 + z^2 = 169$ em $(3, 4, 12)$.

> [!resposta] Ver a resolução
>
> O plano tangente encosta em um ponto só e fica perpendicular ao raio que chega nele. Então o próprio raio é a **normal**:
>
> $$
> \vec{n} = (3, 4, 12) - (0, 0, 0) = (3, 4, 12)
> $$
>
> $$
> 3x + 4y + 12z = d
> $$
>
> O $d$ sai do ponto $(3, 4, 12)$:
>
> $$
> 9 + 16 + 144 = 169
> $$
>
> $$
> 3x + 4y + 12z = 169
> $$
>
> Confira: a distância do centro a esse plano é $\frac{169}{\sqrt{169}} = 13$, igual ao raio.

**12.** Ache a esfera por $(0, 0, 0)$, $(2, 0, 0)$, $(0, 4, 0)$ e $(0, 0, 6)$.

> [!resposta] Ver a resolução
>
> Toda esfera tem a forma $x^2 + y^2 + z^2 + ax + by + cz + d = 0$. Cada ponto dá uma equação.
>
> **$(0, 0, 0)$:** sobra $d = 0$.
>
> **$(2, 0, 0)$:** $4 + 2a = 0$, então $a = -2$.
>
> **$(0, 4, 0)$:** $16 + 4b = 0$, então $b = -4$.
>
> **$(0, 0, 6)$:** $36 + 6c = 0$, então $c = -6$.
>
> $$
> x^2 + y^2 + z^2 - 2x - 4y - 6z = 0
> $$
>
> Complete os quadrados:
>
> $$
> (x - 1)^2 + (y - 2)^2 + (z - 3)^2 = 1 + 4 + 9 = 14
> $$
>
> Centro **$(1, 2, 3)$** e raio **$\sqrt{14} \approx 3,74$**.
>
> Confira a distância do centro a $(2, 0, 0)$: $\sqrt{1 + 4 + 9} = \sqrt{14}$.

**13.** Onde $x^2 + y^2 + z^2 = 25$ e $x^2 + y^2 + (z - 6)^2 = 13$ se encontram?

> [!resposta] Ver a resolução
>
> Um ponto comum cumpre as duas equações. Subtraia a segunda da primeira: o $x$ e o $y$ somem.
>
> $$
> z^2 - (z - 6)^2 = 25 - 13
> $$
>
> Abra o quadrado: $(z - 6)^2 = z^2 - 12z + 36$.
>
> $$
> 12z - 36 = 12 \quad \Rightarrow \quad z = 4
> $$
>
> Todo ponto comum está nessa altura. Volte na primeira:
>
> $$
> x^2 + y^2 = 25 - 16 = 9
> $$
>
> É um **círculo** de raio 3, na altura 4.
>
> Confira na segunda: $9 + (4 - 6)^2 = 13$.

**14.** Recorte um cone de raio 3 e lado inclinado 5 e abra em uma folha. Que ângulo tem o setor?

> [!resposta] Ver a resolução
>
> Aberto, o cone vira um setor: uma fatia de um círculo cujo raio é o lado inclinado, 5.
>
> **O arco do setor** é a borda do cone:
>
> $$
> 2\pi \cdot 3 = 6\pi
> $$
>
> **O círculo inteiro** de raio 5 teria:
>
> $$
> 2\pi \cdot 5 = 10\pi
> $$
>
> A fatia é a razão entre os dois:
>
> $$
> \frac{6\pi}{10\pi} = \frac{3}{5} \qquad \frac{3}{5} \cdot 360° = 216°
> $$
>
> O setor tem **$216°$**.
>
> Confira pela área: $\frac{3}{5} \cdot 25\pi = 15\pi$, e a área lateral do cone é $\pi \cdot 3 \cdot 5 = 15\pi$.

**15.** Ache a maior esfera que cabe em um cone de raio 3 e altura 4. Que fração do volume ela ocupa?

> [!resposta] Ver a resolução
>
> Corte tudo ao meio, pela ponta. O cone vira um triângulo, e a esfera, o círculo que toca os três lados dele.
>
> **O triângulo:** base 6, altura 4 e dois lados de $\sqrt{9 + 16} = 5$.
>
> **O raio** do círculo de dentro é a área dividida pela metade do perímetro:
>
> $$
> r = \frac{6 \cdot 4 : 2}{(6 + 5 + 5) : 2} = \frac{12}{8} = 1,5
> $$
>
> **O volume da esfera:**
>
> $$
> \frac{4}{3}\pi \cdot 1,5^3 = \frac{4}{3}\pi \cdot 3,375 = 4,5\pi
> $$
>
> **O do cone:** $\frac{\pi \cdot 9 \cdot 4}{3} = 12\pi$.
>
> $$
> \frac{4,5\pi}{12\pi} = \frac{3}{8}
> $$
>
> Ela ocupa **$\frac{3}{8}$**, ou 37,5%.
>
> Confira o raio: o centro está a $4 - 1,5 = 2,5$ da ponta. O seno do meio ângulo da ponta é $\frac{3}{5}$, e $2,5 \cdot \frac{3}{5} = 1,5$.

## Muito difícil

**16.** Uma montanha é um cone com raio 1 km na base e lado inclinado de 6 km. Saindo de um ponto da base, qual é a trilha mais curta que dá a volta e retorna ao mesmo ponto?

> [!resposta] Ver a resolução
>
> Na superfície curva é difícil ver o caminho mais curto. **Abra o cone**: no papel, o mais curto é uma reta.
>
> **O setor.** A borda da montanha mede $2\pi \cdot 1$. O círculo de raio 6 mediria $2\pi \cdot 6$. A fatia é $\frac{1}{6}$ da volta:
>
> $$
> \frac{360°}{6} = 60°
> $$
>
> **O ponto de partida** fica no corte, e por isso aparece duas vezes: nas duas pontas do arco. Cada uma está a 6 km do topo.
>
> **A reta entre elas** fecha um triângulo com dois lados de 6 e $60°$ no meio. Ele é equilátero:
>
> $$
> \text{trilha} = 6 \text{ km}
> $$
>
> Andar pela base daria $2\pi \approx 6,28$ km.
>
> **Ela sobe?** O meio da reta está a $6\cos 30° \approx 5,2$ km do topo, mais perto que os 6 da partida. A trilha sobe uns 0,8 km pela encosta e depois desce.

**17.** Fatie uma laranja em rodelas da mesma grossura. Mostre que todas têm a **mesma quantidade de casca**.

> [!resposta] Ver a resolução
>
> Pegue uma rodela fininha, de grossura $dz$, na altura $z$. A casca dela é uma fita: comprimento vezes largura.
>
> **O comprimento** é a volta do círculo naquela altura:
>
> $$
> 2\pi r, \quad \text{com } r = \sqrt{R^2 - z^2}
> $$
>
> **A largura** não é $dz$, porque a casca é inclinada. O raio muda com a altura, e a derivada é $r' = -\frac{z}{r}$. Por Pitágoras:
>
> $$
> \sqrt{1 + \frac{z^2}{r^2}}\, dz = \sqrt{\frac{r^2 + z^2}{r^2}}\, dz = \frac{R}{r}\, dz
> $$
>
> No último passo, $r^2 + z^2 = R^2$.
>
> **A área da fita:**
>
> $$
> 2\pi r \cdot \frac{R}{r}\, dz = 2\pi R\, dz
> $$
>
> O $r$ cancelou. Não importa a altura: **só a grossura conta**. Perto da ponta a fita é mais curta, mas mais larga, e as duas coisas se compensam.
>
> Confira somando a laranja inteira, de grossura $2R$: $2\pi R \cdot 2R = 4\pi R^2$, a área da esfera.

**18.** Uma corda abraça a Terra pelo equador. Ponha 1 metro a mais e levante-a por igual. Passa um gato por baixo? E em volta de uma bola de gude?

> [!resposta] Ver a resolução
>
> Chame o raio de $R$ e a folga de $h$. A corda nova é uma circunferência de raio $R + h$, com 1 metro a mais:
>
> $$
> 2\pi(R + h) = 2\pi R + 1
> $$
>
> Abra o lado esquerdo:
>
> $$
> 2\pi R + 2\pi h = 2\pi R + 1
> $$
>
> O $2\pi R$ está nos dois lados e some:
>
> $$
> h = \frac{1}{2\pi} \approx 0,16 \text{ m}
> $$
>
> O raio **não aparece** na resposta. São 16 cm na Terra e 16 cm na bola de gude.
>
> O gato **passa**, nos dois casos.

**19.** A esfera $x^2 + y^2 + z^2 = 4$ e o cilindro $(x - 1)^2 + y^2 = 1$ se cruzam em uma curva em forma de 8. Escreva-a com um parâmetro.

> [!resposta] Ver a resolução
>
> **No cilindro.** Visto de cima, é um círculo de raio 1 com centro em $(1, 0)$. Um ponto dele:
>
> $$
> x = 1 + \cos t \qquad y = \sen t
> $$
>
> **Na esfera**, $z^2 = 4 - x^2 - y^2$. Calcule a soma dos quadrados:
>
> $$
> (1 + \cos t)^2 + \sen^2 t = 1 + 2\cos t + 1 = 2 + 2\cos t
> $$
>
> $$
> z^2 = 4 - 2 - 2\cos t = 2(1 - \cos t)
> $$
>
> **A raiz.** Pela fórmula do meio ângulo, $1 - \cos t = 2\sen^2\frac{t}{2}$:
>
> $$
> z^2 = 4\sen^2\frac{t}{2} \quad \Rightarrow \quad z = 2\sen\frac{t}{2}
> $$
>
> $$
> \left(1 + \cos t,\ \sen t,\ 2\sen\frac{t}{2}\right)
> $$
>
> **Até onde vai o $t$?** O $\sen\frac{t}{2}$ só se repete depois de $4\pi$. Na primeira volta o $z$ é positivo, na segunda é negativo: são as duas partes do 8.
>
> Confira em $t = \pi$: o ponto é $(0, 0, 2)$, o topo da esfera. É a **curva de Viviani**.

**20.** Três bolas de raio 1 estão no chão, encostadas, e uma quarta fica em cima, no vão. Qual é a altura da pilha?

> [!resposta] Ver a resolução
>
> Bolas de raio 1 encostadas têm os centros a 2 uma da outra. Os quatro centros formam um **tetraedro regular** de aresta 2.
>
> **A base** é um triângulo equilátero de lado 2, com altura $\sqrt{3}$. O meio dele fica a $\frac{2}{3}$ da altura, contando de um canto:
>
> $$
> \frac{2}{3}\sqrt{3} = \frac{2}{\sqrt{3}}
> $$
>
> **A altura do tetraedro.** O centro de cima está bem acima desse meio. Por Pitágoras, com a aresta 2:
>
> $$
> \sqrt{4 - \frac{4}{3}} = \sqrt{\frac{8}{3}} \approx 1,63
> $$
>
> **A pilha** vai do chão ao topo. Some um raio embaixo e um em cima:
>
> $$
> 1 + 1,63 + 1 \approx 3,63
> $$
>
> Confira: se a quarta bola ficasse bem em cima de outra, a altura seria 4. No vão ela desce um pouco, e 3,63 é menor que 4.

## Errou algum? Volte aqui

- **1, 3, 6, 7, 11 e 17:** [Esfera](/conceitos/esfera)
- **2, 8, 14, 16 e 18:** [Cilindros e cones](/conceitos/cilindros-e-cones)
- **4, 10 e 15:** [Superfícies de revolução](/conceitos/superficies-de-revolucao)
- **12 e 20:** [Esfera por quatro pontos](/conceitos/esfera-por-quatro-pontos)
- **9:** [Toro](/conceitos/toro)
- **13 e 19:** [Interseção de superfícies](/conceitos/intersecao-de-superficies)
- **5:** [Superfícies de um lado só](/conceitos/superficies-de-um-lado-so)
