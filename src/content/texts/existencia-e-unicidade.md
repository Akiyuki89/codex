> [!definicao]
>
> **Existência** ($\exists$): há pelo menos um. **Unicidade**: há no máximo um. “**Existe um único**” ($\exists!$) quer dizer os dois juntos.

> [!analogia] A chave do cofre
>
> “Existe uma chave que abre?” Mostre a chave e abra: provado. “Ela é a **única**?” Aí é outra conversa. Você teria de mostrar que qualquer outra chave que abra é, no fundo, uma **cópia** desta.

```figura
titulo: Uma reta, três situações
plano: 0 10 0 5.2
altura: 220
eixos: nenhum
segmento neutro: 0.4 2.4 2.8 2.4
curva verde: 3.2+0.9*(x-1.6)^2 0.5 2.7
texto erro: 1.6 1 | nenhum
segmento neutro: 3.8 2.4 6.2 2.4
curva verde: 2.4+0.9*(x-5)^2 3.7 6.3
ponto verde: 5 2.4
texto verde: 5 1 | um único
segmento neutro: 7.2 2.4 9.6 2.4
curva verde: 1.9+1.6*(x-8.4)^2 7.2 9.6
ponto ambar: 7.84 2.4
ponto ambar: 8.96 2.4
texto ambar: 8.4 1 | dois
```

## Provar que existe

**Mostrando** (prova construtiva). “Existe um número que é soma de dois cubos de dois jeitos.” Aqui está: $1729 = 1^3 + 12^3 = 9^3 + 10^3$. Fim.

**Sem mostrar** (não construtiva). “Entre 367 pessoas, duas fazem aniversário no mesmo dia.” Os [pombos](/conceitos/principio-da-casa-dos-pombos) garantem, e ninguém sabe quem são.

## A mais bonita das não construtivas

**Existem irracionais $a$ e $b$ com $a^b$ racional.**

Olhe $\sqrt{2}^{\sqrt{2}}$.

- Se ele é racional, pronto: $a = b = \sqrt{2}$.
- Se é irracional, use $a = \sqrt{2}^{\sqrt{2}}$ e $b = \sqrt{2}$: $a^b = \sqrt{2}^{\,2} = 2$. Racional!

Um dos dois pares serve, e a prova **não diz qual**.

## Provar que é único

O golpe é sempre o mesmo: **suponha dois** e mostre que são iguais.

**A equação $3x + 5 = 11$ tem uma única solução.**

### Existe

$x = 2$: $6 + 5 = 11$.

### É única

Se $x$ e $y$ resolvem, $3x + 5 = 3y + 5$. Tire 5 e divida por 3: $x = y$. $\blacksquare$

**O zero da soma é único.** Se $0$ e $0'$ fossem dois neutros: $0 = 0 + 0' = 0'$. Uma linha.

> [!atencao] Achar um não é provar que é o único
>
> “$x^2 = 9$. Achei $x = 3$.” E o $-3$? Resolver uma equação é achar **todas** as soluções e ter certeza de que acabou.

> [!sim] Por que isso importa
>
> Se existe **uma só** menor rota, qualquer programa certo dá a mesma resposta. Se há empate, dois programas certos podem responder coisas diferentes, e os dois estão bem.

## Treine

**1.** Prove que existe um primo entre 20 e 25.

> [!resposta] Ver a resposta
>
> O **23**. Mostrar já basta.

**2.** Todo inteiro tem um **único** oposto. Prove a unicidade.

> [!resposta] Ver a resposta
>
> Se $b$ e $c$ são opostos de $a$: $b = b + (a + c) = (b + a) + c = c$.

**3.** “Existe um único número real com $x^2 = 0$.” Verdade?

> [!resposta] Ver a resposta
>
> **Sim**: $x = 0$ serve, e, se $x \ne 0$, então $x^2 > 0$.
