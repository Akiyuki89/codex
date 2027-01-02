> [!definicao]
>
> O **toro** é a superfície gerada por um círculo de raio $r$ que gira em torno de um eixo a uma distância $R > r$ do centro dele:

$$
\left(\sqrt{x^2 + y^2} - R\right)^2 + z^2 = r^2
$$

> [!analogia] O bambolê
>
> Um bambolê é um cano fechado em roda. São **dois** raios: o da roda toda, medido até o meio do cano ($R$), e o do cano ($r$). Boia, câmara de ar, aliança, anel de cebola: mudam os dois números, a figura é a mesma.

```figura
titulo: Dois ângulos, um ponto
plano: -3.6 3.6 -2.2 2.6
altura: igual
eixos: nenhum
vista: 30 32
controle: g 0 360 40 5
controle: h 0 360 60 5
leitura: {g}° em volta do furo, {h}° em volta do cano
superficie3 neutro: (2+0.8*cos(v))*cos(u) (2+0.8*cos(v))*sen(u) 0.8*sen(v) 0 6.2832 0 6.2832
curva3 verde: 2.82*cos(t) 2.82*sen(t) 0 0 6.2832
curva3 lilas: (2+0.82*cos(t))*cos(g*pi/180) (2+0.82*cos(t))*sen(g*pi/180) 0.82*sen(t) 0 6.2832
ponto3 ambar: (2+0.82*cos(h*pi/180))*cos(g*pi/180) (2+0.82*cos(h*pi/180))*sen(g*pi/180) 0.82*sen(h*pi/180)
```

## De onde vem a equação

### 1. Distância ao eixo

$\rho = \sqrt{x^2 + y^2}$

### 2. No corte

um círculo de centro $(R, 0)$: $(\rho - R)^2 + z^2 = r^2$

### 3. Troque ρ

é a equação

Em paramétricas: $x = (R + r\cos v)\cos u$, $y = (R + r\cos v)\operatorname{sen}u$, $z = r\operatorname{sen}v$. Dois ângulos: um em volta do furo, outro em volta do cano.

```conta
Conferir as paramétricas
x^2 + y^2 = (R + r\cos v)^2(\cos^2 u + \operatorname{sen}^2 u) | o fator se repete nos dois
\sqrt{x^2 + y^2} = R + r\cos v | o parêntese do $u$ vale 1
\sqrt{x^2 + y^2} - R = r\cos v | passe o $R$
(r\cos v)^2 + (r\operatorname{sen}v)^2 = r^2 | some o $z^2$: é a equação do toro
```

## Área e volume

$$
A = 2\pi R \cdot 2\pi r = 4\pi^2Rr \qquad V = 2\pi R \cdot \pi r^2 = 2\pi^2Rr^2
$$

O volume também sai cortando a rosquinha em fatias **deitadas**. Cada fatia é um anel:

```conta
O volume por anéis
m = \sqrt{r^2 - z^2} | metade da largura da massa na altura $z$
\text{fora} = R + m \qquad \text{dentro} = R - m | os dois raios do anel
\pi(R + m)^2 - \pi(R - m)^2 = 4\pi R\,m | os quadrados somem, sobram os do meio
V = 4\pi R\int_{-r}^{r}\sqrt{r^2 - z^2}\,dz | some as fatias
\int_{-r}^{r}\sqrt{r^2 - z^2}\,dz = \frac{\pi r^2}{2} | é a área de meio círculo
V = 4\pi R \cdot \frac{\pi r^2}{2} = 2\pi^2Rr^2 | a mesma fórmula
```

Leia: o círculo da massa (borda $2\pi r$, área $\pi r^2$) vezes o **caminho do centro** ($2\pi R$). Como se você cortasse a rosquinha e a esticasse em um cilindro.

**Rosquinha com $R = 4$ cm e $r = 1,5$ cm:**

```conta
Massa e cobertura
V = 2\pi^2 \cdot 4 \cdot 1,5^2 | ponha os dois raios
V = 2\pi^2 \cdot 9 = 18\pi^2 | $4 \cdot 2,25 = 9$
V \approx 178 \text{ cm}^3 | com $\pi^2 \approx 9,87$
A = 4\pi^2 \cdot 4 \cdot 1,5 = 24\pi^2 | a área, para saber quanto açúcar
A \approx 237 \text{ cm}^2 | a casca inteira
```

> [!nao] Por que esticar dá certo?
>
> A parte de fora encolheria e a de dentro esticaria, e as duas diferenças se **cancelam** exatamente. É o **teorema de Pappus**: girar uma figura dá volume igual à área dela vezes o caminho do **centro de massa**. Vale para qualquer forma que não cruze o eixo.

> [!nao] R não é o raio de fora
>
> De fora, a rosquinha mede $R + r$. O furo, $R - r$. Com régua, meça os dois e tire a média: $R$.

```conta
Medir com a régua
R + r = 5,5 | do centro até a borda de fora
R - r = 2,5 | do centro até a borda do furo
2R = 8 \;\Rightarrow\; R = 4 | some as duas: o $r$ some
2r = 3 \;\Rightarrow\; r = 1,5 | subtraia: o $R$ some
```

## Cortes surpreendentes

- **Horizontal:** dois círculos, um dentro do outro.
- **Pelo eixo:** dois círculos separados.
- **Paralelo ao eixo, encostando no furo:** um oito. Com $R = 2r$, é a [lemniscata](/conceitos/lemniscata).
- **Inclinado, encostando em cima e embaixo:** dois círculos **entrelaçados**, de raio $R$. São os círculos de Villarceau.

```conta
O corte horizontal, com $R = 4$ e $r = 1,5$
z = 0,9 | corte um pouco acima do meio
\left(\sqrt{x^2 + y^2} - 4\right)^2 = 2,25 - 0,81 = 1,44 | passe o $z^2$
\sqrt{x^2 + y^2} - 4 = \pm 1,2 | tire a raiz: dois sinais
\sqrt{x^2 + y^2} = 5,2 \;\text{ ou }\; 2,8 | dois círculos, um dentro do outro
```

## Reta ou furo

Se $R = r$, o furo fecha em um ponto. Se $R < r$, a superfície se atravessa, como uma maçã.

> [!sim] O mundo do Pac-Man
>
> Sair pela direita e entrar pela esquerda, sair por cima e entrar por baixo: esse mapa é um **toro**. Cole dois lados opostos de uma folha: cilindro. Cole as duas bocas: rosquinha. Muitos jogos antigos se passam em uma.

> [!atencao] Xícara e rosquinha
>
> Para quem estuda topologia, a xícara de asa e a rosquinha são iguais: um furo. Nenhuma das duas vira esfera sem rasgar. A [conta de Euler](/conceitos/poliedros-por-coordenadas) detecta: no toro ela dá **0**, na esfera, 2.

## Treine

**1.** Área do toro de $R = 3$ e $r = 1$.

> [!resposta] Ver a resposta
>
> $A = 4\pi^2 \cdot 3 \cdot 1 = 12\pi^2$.
>
> $\approx 12 \cdot 9,87 \approx 118$.

**2.** $(5, 0, 0)$ está no toro de $R = 4$, $r = 1$?

> [!resposta] Ver a resposta
>
> $\sqrt{25 + 0} = 5$.
>
> $(5 - 4)^2 + 0^2 = 1$, e $r^2 = 1$: **sim**. É a borda de fora.

**3.** Um quadrado de lado 2 gira com o centro a 5 do eixo. Volume?

> [!resposta] Ver a resposta
>
> Por Pappus. Área do quadrado: $2 \cdot 2 = 4$.
>
> Caminho do centro: $2\pi \cdot 5 = 10\pi$.
>
> $V = 4 \cdot 10\pi = 40\pi$.
