> [!definicao]
>
> A sequência de **Fibonacci** é $F_1 = F_2 = 1$ e $F_n = F_{n-1} + F_{n-2}$: 1, 1, 2, 3, 5, 8, 13, 21, 34… A razão entre vizinhos tende à **razão áurea**, $\varphi = \frac{1 + \sqrt5}{2} \approx 1{,}618$.

> [!analogia] Subir a escada
>
> Você sobe degraus de um em um ou de dois em dois. De quantos jeitos chega ao degrau 5? O **último passo** foi de 1 (e você estava no 4) ou de 2 (e estava no 3). Então os jeitos do 5 são os do 4 **mais** os do 3. Sem querer, você inventou Fibonacci.

```figura
titulo: Quadrados que se encaixam
plano: -0.5 13.5 -0.6 8.6
altura: igual
eixos: nenhum
retangulo verde: 0 0 8 8 | 8
retangulo ambar: 8 3 5 5 | 5
retangulo lilas: 10 0 3 3 | 3
retangulo verde: 8 0 2 2 | 2
retangulo ambar: 8 2 1 1 | 1
retangulo lilas: 9 2 1 1 | 1
```

Cada quadrado tem como lado a soma dos dois anteriores. O retângulo todo é 13 por 8, quase “áureo”.

## A razão

| $n$ | $F_n$ | $F_n / F_{n-1}$ |
| --- | --- | --- |
| 5 | 5 | 1,667 |
| 8 | 21 | 1,615 |
| 12 | 144 | 1,618 |

Por que para em 1,618? Se a razão se estabiliza em $r$, divida $F_n = F_{n-1} + F_{n-2}$ por $F_{n-1}$:

$$
r = 1 + \frac{1}{r} \;\Rightarrow\; r^2 = r + 1 \;\Rightarrow\; r = \frac{1 + \sqrt5}{2}
$$

## Uma fórmula direta

$$
F_n = \frac{1}{\sqrt5}\left( \varphi^n - \psi^n \right), \quad \psi = \frac{1 - \sqrt5}{2} \approx -0{,}618
$$

É a **fórmula de Binet**. Cheia de $\sqrt5$, e o resultado é sempre **inteiro**. Como $\psi^n$ é minúsculo, vale o atalho: $F_n$ é o inteiro mais perto de $\frac{\varphi^n}{\sqrt5}$. De onde ela sai está em [recorrências lineares](/conceitos/recorrencias-lineares).

## Identidades que parecem mágica

- $F_1 + F_2 + \cdots + F_n = F_{n+2} - 1$
- $F_1^2 + F_2^2 + \cdots + F_n^2 = F_n \cdot F_{n+1}$ (é o desenho!)
- $F_{n-1}F_{n+1} - F_n^2 = \pm 1$

> [!atencao] Mito e verdade
>
> **Verdade:** as espirais do girassol e da pinha costumam vir em números de Fibonacci, pelo jeito como as sementes se acomodam. **Mito:** que o Partenon, a Mona Lisa ou o rosto bonito foram medidos em 1,618. Com uma régua e boa vontade, acha-se qualquer número em qualquer lugar.

> [!nao] Os coelhos
>
> Em 1202, Leonardo de Pisa, o Fibonacci, propôs: um casal de coelhos gera outro por mês, a partir do segundo mês, e ninguém morre. Quantos casais em um ano? 144. Na Índia, a mesma sequência já contava ritmos de poesia séculos antes.

## Treine

**1.** De quantos jeitos se sobe uma escada de 6 degraus, de 1 em 1 ou 2 em 2?

> [!resposta] Ver a resposta
>
> 1, 2, 3, 5, 8, **13**

**2.** Ache $F_{10}$.

> [!resposta] Ver a resposta
>
> 1, 1, 2, 3, 5, 8, 13, 21, 34, **55**

**3.** De quantos jeitos se cobre um corredor 2 por 5 com dominós?

> [!resposta] Ver a resposta
>
> O último é um em pé ou dois deitados: Fibonacci. **8**.
