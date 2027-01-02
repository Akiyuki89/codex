> [!definicao]
>
> Uma página para **reconhecer** e **achar a fórmula** rápido. Cada nome leva ao artigo completo.

> [!analogia] O álbum de figurinhas
>
> Aqui não se aprende a curva: aqui se lembra dela. Se alguma figurinha parecer estranha, vá à página dela.

## As que rolam

```figura
titulo: Cicloide, cardioide, astroide
plano: -0.6 16 -2.6 2.8
altura: igual
eixos: nenhum
parametrica verde: 0.8*(t-sen(t)) 0.8*(1-cos(t))-0.8 0 6.2832
parametrica lilas: 7.4+(1+cos(t))*cos(t)*1.15 (1+cos(t))*sen(t)*1.15 0 6.2832
parametrica ambar: 13.2+2*cos(t)^3 2*sen(t)^3 0 6.2832
```

| Curva | Origem |
| --- | --- |
| [cicloide](/conceitos/cicloide) | roda no chão |
| [epicicloide](/conceitos/epicicloides-e-hipocicloides) | roda por fora de outra |
| hipocicloide | roda por dentro |
| [astroide](/conceitos/astroide) | por dentro, razão 4 |
| [evolvente](/conceitos/evolvente) | fio que se desenrola |

- Cicloide: $x = r(t - \operatorname{sen}t)$, $y = r(1 - \cos t)$
- Astroide: $x^{2/3} + y^{2/3} = a^{2/3}$
- Evolvente: $x = r(\cos t + t\operatorname{sen}t)$, $y = r(\operatorname{sen}t - t\cos t)$

## As polares

| Curva | $r$ |
| --- | --- |
| [espiral](/conceitos/espirais) de Arquimedes | $a\theta$ |
| espiral logarítmica | $ae^{b\theta}$ |
| [rosácea](/conceitos/rosaceas) | $a\cos k\theta$ |
| [cardioide](/conceitos/cardioide-e-limacons) | $a(1 + \cos\theta)$ |
| limaçon | $b + a\cos\theta$ |
| [lemniscata](/conceitos/lemniscata) | $r^2 = a^2\cos 2\theta$ |

Rosácea: $k$ ímpar, $k$ pétalas; $k$ par, $2k$.

## As da natureza

- [Catenária](/conceitos/catenaria): $y = a\cosh\frac{x}{a}$. Corrente pendurada.
- [Lissajous](/conceitos/curvas-de-lissajous): $x = A\operatorname{sen}(mt + \delta)$, $y = B\operatorname{sen}nt$. Dois ritmos.
- [Hélice](/conceitos/helice): $(r\cos t,\; r\operatorname{sen}t,\; ct)$. Rampa enrolada.
- [Fractais](/conceitos/fractais): cópias menores do todo, com dimensão $\frac{\ln \text{cópias}}{\ln \text{redução}}$.

## Medidas para ter à mão

| Curva | Comprimento | Área |
| --- | --- | --- |
| cicloide, um arco | $8r$ | $3\pi r^2$ |
| cardioide | $8a$ | $\frac{3}{2}\pi a^2$ |
| astroide | $6a$ | $\frac{3}{8}\pi a^2$ |
| lemniscata | $5,244a$ | $a^2$ |
| hélice, uma volta | $\sqrt{(2\pi r)^2 + h^2}$ | |

## Que curva é esta?

| Se você viu… | É |
| --- | --- |
| arcos iguais em fila, com bicos no chão | cicloide |
| um coração com **um** bico | cardioide |
| quatro pontas afundadas | astroide |
| um oito com laços iguais | lemniscata |
| voltas à mesma distância | Arquimedes |
| voltas cada vez mais largas | logarítmica |
| fio entre dois postes | catenária |
| laços presos em um retângulo | Lissajous |

> [!nao] Parecidas que enganam
>
> Catenária e parábola. Evolvente e espiral de Arquimedes. Lemniscata e o oito de Lissajous. Hélice e espiral. Em cada par, a **origem** separa: pergunte o que gerou a curva.

## Treine

**1.** Que curva é $r = 5\cos 2\theta$?

> [!resposta] Ver a resposta
>
> A forma $a\cos k\theta$ é uma rosácea, com $a = 5$ e $k = 2$.
>
> $k$ é par: $2k = 4$.
>
> Rosácea de **4** pétalas.

**2.** E $x = 3\cos^3 t$, $y = 3\operatorname{sen}^3 t$? Perímetro?

> [!resposta] Ver a resposta
>
> É a forma $a\cos^3 t$, $a\operatorname{sen}^3 t$: astroide, com $a = 3$.
>
> Perímetro $6a = 6 \cdot 3 = 18$.

**3.** Um ponto na borda de uma roda de 1 m de raio, uma volta. Quanto anda?

> [!resposta] Ver a resposta
>
> Um ponto da borda traça uma cicloide.
>
> Um arco mede $8r = 8 \cdot 1 = 8$ m.
