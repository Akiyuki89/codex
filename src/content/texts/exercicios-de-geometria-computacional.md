> [!analogia] O carteiro sem mapa
>
> Um computador não vê o desenho, só listas de números. É como um carteiro que só pode perguntar: “de A para B, o C fica à **esquerda** ou à direita?”. Com essa única pergunta, repetida, dá para saber se ruas se cruzam, se uma casa está dentro do bairro e qual é a cerca mais curta em volta da cidade.

```figura
titulo: O ponto está dentro? Conte os cruzamentos
plano: -1 9 -1 7
altura: igual
controle: a -0.5 5 1 0.5
leitura: raio saindo de ({a}, 3) para a direita
poligono verde: 0 0 6 0 6 2 2 2 2 6 0 6
tracejado ambar: a 3 9 3
ponto lilas: a 3
```

## Fácil

**1.** Indo de $(0, 0)$ para $(2, 1)$, o ponto $(1, 3)$ fica à esquerda ou à direita?

> [!resposta] Ver a resolução
>
> $2 \cdot 3 - 1 \cdot 1 = 5 > 0$: à **esquerda**.

**2.** Um raio saindo do ponto cruza 3 lados do polígono. Dentro ou fora?

> [!resposta] Ver a resolução
>
> Ímpar: **dentro**.

**3.** Em quantos triângulos se corta um polígono de 8 lados?

> [!resposta] Ver a resolução
>
> $8 - 2 = 6$

**4.** Círculos em $(0, 0)$ e $(3, 4)$, os dois de raio 2, se tocam?

> [!resposta] Ver a resolução
>
> Distância 5, raios somam 4: **não**.

**5.** Que reta separa as regiões de $(0, 0)$ e $(4, 0)$ no diagrama de Voronoi?

> [!resposta] Ver a resolução
>
> A mediatriz: $x = 2$.

## Médio

**6.** Os segmentos $(0, 0)$–$(6, 2)$ e $(1, 3)$–$(4, -1)$ se cruzam?

> [!resposta] Ver a resolução
>
> Do primeiro, as pontas do segundo dão $18 - 2 = 16$ e $-6 - 8 = -14$: lados opostos.
>
> Do segundo, as pontas do primeiro dão $-13$ e $17$: lados opostos.
>
> **Sim.**

**7.** Qual é a distância de $(5, 5)$ ao segmento $(0, 0)$–$(8, 4)$?

> [!resposta] Ver a resolução
>
> $t = \frac{5 \cdot 8 + 5 \cdot 4}{80} = 0,75$, que está entre 0 e 1.
>
> Ponto $(6, 3)$. Distância $\sqrt{1 + 4} \approx 2,24$.

**8.** Ache o fecho convexo de $(0, 0)$, $(4, 0)$, $(4, 3)$, $(2, 1)$, $(1, 3)$, $(2, 2)$.

> [!resposta] Ver a resolução
>
> Estique um elástico em volta: ele encosta em $(0, 0)$, $(4, 0)$, $(4, 3)$ e $(1, 3)$.
>
> $(2, 1)$ e $(2, 2)$ ficam **dentro**.

**9.** As caixas $[1, 4] \times [2, 6]$ e $[3, 8] \times [5, 9]$ se sobrepõem? Em que área?

> [!resposta] Ver a resolução
>
> Em $x$: de 3 a 4. Em $y$: de 5 a 6.
>
> **Sim**, em um quadrado de área 1.

**10.** Duas cidades no mesmo meridiano estão a $18°$ de latitude uma da outra. Qual é a distância? Use raio 6.371 km.

> [!resposta] Ver a resolução
>
> $6371 \cdot 18 \cdot \frac{\pi}{180} \approx 2001$ km. Cada grau vale uns 111 km.

## Difícil

**11.** No polígono em L $(0, 0)$, $(6, 0)$, $(6, 2)$, $(2, 2)$, $(2, 6)$, $(0, 6)$, os pontos $(1, 3)$ e $(3, 3)$ estão dentro?

> [!resposta] Ver a resolução
>
> Raio para a direita na altura 3. De $(1, 3)$, cruza só o lado $x = 2$: 1 vez, **dentro**.
>
> De $(3, 3)$, não cruza nada: **fora**. Está no vão do L.

**12.** Dois círculos de raios 7 e 5 estão em $(0, 0)$ e $(6, 8)$. Quanto se sobrepõem? Como separá-los igualmente?

> [!resposta] Ver a resolução
>
> Distância 10, raios somam 12: entraram **2**.
>
> Direção de um ao outro: $(0,6;\ 0,8)$. Cada um recua 1.
>
> Novos centros: $(-0,6;\ -0,8)$ e $(6,6;\ 8,8)$.

**13.** O triângulo $(0, 0)$, $(4, 0)$, $(0, 4)$ tem como vizinho o ponto $(3, 3)$. A diagonal entre $(4, 0)$ e $(0, 4)$ é de Delaunay?

> [!resposta] Ver a resolução
>
> Círculo pelos três: centro $(2, 2)$, raio ao quadrado 8.
>
> $(3, 3)$ está a $1 + 1 = 2 < 8$: **dentro** do círculo.
>
> Não é. Troque pela diagonal $(0, 0)$–$(3, 3)$.

**14.** Três lojas estão em $(1, 1)$, $(7, 1)$ e $(1, 9)$. Onde, dentro do triângulo delas, um cliente está mais mal atendido?

> [!resposta] Ver a resolução
>
> No vértice do Voronoi, à mesma distância das três: $x = 4$ e $y = 5$.
>
> Distância $\sqrt{9 + 16} = 5$.
>
> É o melhor lugar para abrir a quarta loja.

**15.** Qual é a distância, pela superfície, de $(0°, 0°)$ a $(60°\text{ N}, 90°\text{ L})$?

> [!resposta] Ver a resolução
>
> Como vetores do centro da Terra: $(1, 0, 0)$ e $(0;\ 0,5;\ 0,87)$.
>
> Produto escalar: $0$, então o ângulo é $90°$.
>
> Um quarto da volta: cerca de **10.008 km**.

## Muito difícil

**16.** Prove que $\frac{n}{3}$ câmeras (arredondando para baixo) bastam para vigiar qualquer museu de $n$ paredes.

> [!resposta] Ver a resolução
>
> Corte o polígono em triângulos.
>
> Pinte os cantos com 3 cores, de modo que cada triângulo tenha as três: sempre dá, colando um triângulo por vez.
>
> A cor menos usada aparece no máximo $\frac{n}{3}$ vezes. Ponha câmeras nela: todo triângulo tem uma.

**17.** Alguém diz que acha o fecho convexo de $n$ pontos mais rápido do que se consegue ordenar $n$ números. Por que desconfiar?

> [!resposta] Ver a resolução
>
> Ponha cada número $x$ no ponto $(x, x^2)$, em cima da parábola.
>
> Todos ficam no fecho, e dar a volta nele lista os números **em ordem**.
>
> Achar o fecho ordenaria os números. Então não pode ser mais rápido que ordenar.

**18.** Um disco de raio 1 sai de $(0, 0)$ com velocidade $(1, 0)$. Outro, igual, está parado em $(10, 1)$. Em que instante batem?

> [!resposta] Ver a resolução
>
> Batem quando a distância é 2: $(10 - t)^2 + 1 = 4$.
>
> $t = 10 - \sqrt{3} \approx 8,27$.
>
> Testar só quadro a quadro poderia pular a batida; a conta não pula.

**19.** Prove: entre 5 pontos do plano, sem 3 alinhados, sempre há 4 que formam um quadrilátero **convexo**.

> [!resposta] Ver a resolução
>
> Olhe o fecho. Com 4 ou 5 pontos nele, acabou.
>
> Com 3, sobram dois pontos $D$ e $E$ dentro do triângulo. A reta $DE$ deixa dois vértices do mesmo lado.
>
> Esses dois, com $D$ e $E$, formam um quadrilátero convexo.

**20.** Um triângulo tem cantos $(0, 0)$, $(6, 0)$ e $(0, 4)$. Quantos pontos inteiros há dentro dele? Use a fórmula de Pick: $A = I + \frac{B}{2} - 1$.

> [!resposta] Ver a resolução
>
> Área 12. Na borda: 6 em um lado, 4 no outro e, na hipotenusa, $\operatorname{mdc}(6, 4) = 2$. Total $B = 12$.
>
> $12 = I + 6 - 1$: $I = 7$.
>
> A área de um polígono desses se acha só **contando** pontos.

## Errou algum? Volte aqui

- **1:** [Orientação de três pontos](/conceitos/orientacao-de-tres-pontos)
- **6:** [Dois segmentos se cruzam?](/conceitos/dois-segmentos-se-cruzam)
- **7:** [Distância de um ponto a um segmento](/conceitos/distancia-de-ponto-a-segmento)
- **2, 11 e 20:** [Ponto dentro de um polígono](/conceitos/ponto-dentro-de-um-poligono)
- **8, 17 e 19:** [Fecho convexo](/conceitos/fecho-convexo)
- **4, 9, 12 e 18:** [Colisão entre formas](/conceitos/colisao-entre-formas)
- **3 e 16:** [Cortar um polígono em triângulos](/conceitos/triangular-um-poligono)
- **5 e 14:** [Diagrama de Voronoi](/conceitos/diagrama-de-voronoi)
- **13:** [Triangulação de Delaunay](/conceitos/triangulacao-de-delaunay)
- **10 e 15:** [Distância na superfície da Terra](/conceitos/distancia-na-superficie-da-terra)
