> [!definicao]
>
> Uma **relação de equivalência** é **reflexiva, simétrica e transitiva**. É a igualdade com os olhos semicerrados: diz que dois objetos são iguais **para o que interessa**.

> [!analogia] Separar a roupa suja
>
> Para a máquina de lavar, a camisa azul e a calça azul são “a mesma coisa”: roupa escura. Para vestir, claro que não. Ao separar, você decidiu que só a **cor** importa. Toda equivalência é isso: escolher uma pergunta e juntar quem dá a mesma resposta.

```figura
titulo: Mesmo resto na divisão por 3
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
passo: De 0 a 8, tudo misturado.
retangulo verde: 0.5 2.2 1 1.2
texto verde: 1 2.8 | 0
retangulo ambar: 1.5 2.2 1 1.2
texto ambar: 2 2.8 | 1
retangulo lilas: 2.5 2.2 1 1.2
texto lilas: 3 2.8 | 2
retangulo verde: 3.5 2.2 1 1.2
texto verde: 4 2.8 | 3
retangulo ambar: 4.5 2.2 1 1.2
texto ambar: 5 2.8 | 4
retangulo lilas: 5.5 2.2 1 1.2
texto lilas: 6 2.8 | 5
retangulo verde: 6.5 2.2 1 1.2
texto verde: 7 2.8 | 6
retangulo ambar: 7.5 2.2 1 1.2
texto ambar: 8 2.8 | 7
retangulo lilas: 8.5 2.2 1 1.2
texto lilas: 9 2.8 | 8
passo: Juntando os equivalentes: três montes.
retangulo verde: 2.4 4 1.2 1.2
texto verde: 3 4.6 | 0
retangulo verde: 3.6 4 1.2 1.2
texto verde: 4.2 4.6 | 3
retangulo verde: 4.8 4 1.2 1.2
texto verde: 5.4 4.6 | 6
retangulo ambar: 2.4 2.4 1.2 1.2
texto ambar: 3 3 | 1
retangulo ambar: 3.6 2.4 1.2 1.2
texto ambar: 4.2 3 | 4
retangulo ambar: 4.8 2.4 1.2 1.2
texto ambar: 5.4 3 | 7
retangulo lilas: 2.4 0.8 1.2 1.2
texto lilas: 3 1.4 | 2
retangulo lilas: 3.6 0.8 1.2 1.2
texto lilas: 4.2 1.4 | 5
retangulo lilas: 4.8 0.8 1.2 1.2
texto lilas: 5.4 1.4 | 8
texto verde: 7.8 4.6 | resto 0
texto ambar: 7.8 3 | resto 1
texto lilas: 7.8 1.4 | resto 2
```

## Exemplos

- “Nasceu no mesmo mês que.”
- “Tem o mesmo resto por 3 que”, escrito $a \equiv b \pmod 3$.
- “É a mesma fração que”: $\frac{1}{2}$ e $\frac{3}{6}$.
- “Dá para ir de um ao outro andando pelo mapa.”

## Provar uma

**$a \sim b$ quando $a - b$ é múltiplo de 3.**

### Reflexiva

$a - a = 0$, que é múltiplo de 3.

### Simétrica

Se $a - b = 3k$, então $b - a = 3(-k)$.

### Transitiva

Se $a - b = 3k$ e $b - c = 3m$, some: $a - c = 3(k + m)$. $\blacksquare$

## As que quase são

| Relação | Falha em |
| --- | --- |
| $a \le b$ | simétrica |
| “mora perto de” | transitiva |
| “é parecido com” | transitiva |
| “é parente de sangue de” | transitiva |

O seu primo por parte de mãe e o seu primo por parte de pai são seus parentes, e não um do outro.

> [!atencao] Parecido é escorregadio
>
> O azul se parece com o azul-esverdeado, que se parece com o verde-azulado, que se parece com o verde. De “parecido” em “parecido”, o azul vira verde. Por isso agrupar por semelhança é difícil, e agrupar por **igualdade de alguma medida** é fácil.

> [!sim] De onde vêm todas
>
> Escolha qualquer função $f$ e diga: $a \sim b$ quando $f(a) = f(b)$. Sai uma equivalência, sempre. E toda equivalência nasce assim.

## Treine

**1.** “Tem o mesmo número de letras que” é equivalência entre palavras?

> [!resposta] Ver a resposta
>
> **Sim**: $f$ é o tamanho.

**2.** $a \sim b$ quando $|a - b| \le 1$. É equivalência?

> [!resposta] Ver a resposta
>
> **Não**: $1 \sim 2$ e $2 \sim 3$, mas $1 \not\sim 3$.

**3.** “São retas paralelas ou iguais.” É equivalência?

> [!resposta] Ver a resposta
>
> **Sim**: todas com a mesma direção.
