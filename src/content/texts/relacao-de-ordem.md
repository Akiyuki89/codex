> [!definicao]
>
> Uma **relação de ordem** é **reflexiva, antissimétrica e transitiva**. Se quaisquer dois elementos podem ser comparados, a ordem é **total**. Se não, é **parcial**.

> [!analogia] Vestir-se de manhã
>
> Meia antes do sapato, cueca antes da calça. Isso é ordem. Mas e a meia e a camisa? **Tanto faz**: nenhuma vem antes. É uma ordem **parcial**. A fila do banco é total: de quaisquer duas pessoas, uma está na frente.

```figura
titulo: Fila e quase fila
plano: 0 10 0 6
altura: 260
eixos: nenhum
passo: Total: 1 ≤ 2 ≤ 3 ≤ 4. Uma fila só.
seta verde: 1.9 3 3.25 3
seta verde: 4.3 3 5.65 3
seta verde: 6.7 3 8.05 3
disco neutro: 1.4 3 0.5 | 1
disco neutro: 3.8 3 0.5 | 2
disco neutro: 6.2 3 0.5 | 3
disco neutro: 8.6 3 0.5 | 4
passo: Parcial, com “divide”: 2 e 3 não se comparam.
seta verde: 4.66 1.26 3.38 2.6
seta verde: 5.34 1.26 6.62 2.6
seta verde: 3.34 3.36 4.62 4.7
seta verde: 6.66 3.36 5.38 4.7
disco neutro: 5 0.9 0.5 | 1
disco ambar: 3 3 0.5 | 2
disco ambar: 7 3 0.5 | 3
disco neutro: 5 5.1 0.5 | 6
```

## As duas ordens do desenho

- $\le$ nos números: **total**.
- “divide” em $\{1, 2, 3, 6\}$: 1 divide todos, todos dividem 6. Mas 2 não divide 3, nem 3 divide 2. **Parcial**.

Outra parcial famosa: $\subseteq$. $\{a\}$ e $\{b\}$ não se comparam.

```conta
Por que $\subseteq$ é uma ordem
A \subseteq A | reflexiva: todo conjunto cabe em si mesmo
A \subseteq B \text{ e } B \subseteq A \Rightarrow A = B | antissimétrica: é a dupla inclusão
A \subseteq B \text{ e } B \subseteq C \Rightarrow A \subseteq C | transitiva: o elemento de $A$ está em $B$, logo em $C$
\{a\} \not\subseteq \{b\} \text{ e } \{b\} \not\subseteq \{a\} | nenhum cabe no outro: é **parcial**
```

## Máximo e maximal

Em $\{2, 3, 4, 6\}$ com “divide”:

- 4 é **maximal**: não divide mais ninguém daqui.
- 6 também é maximal.
- **Não há máximo**: ninguém é múltiplo de todos.

```conta
Testar cada um, com $\{2, 3, 4, 6\}$
2 \mid 4, \quad 2 \mid 6 | o 2 tem gente acima: não é maximal
3 \mid 6 | o 3 também tem
4 \nmid 6, \quad 6 \nmid 4 | acima do 4 não há ninguém; acima do 6, também não
4 \text{ e } 6 \text{ são maximais} | e nenhum dos dois é o máximo, porque um não alcança o outro
```

O **máximo** está acima de todos. O **maximal** só não tem ninguém acima dele. Em ordens totais, dá no mesmo. Nas parciais, pode haver vários maximais e nenhum máximo.

> [!atencao] “Melhor” muitas vezes é parcial
>
> Celular A: mais barato. Celular B: bateria melhor. Quem é melhor? Nenhum **domina** o outro. Rankings fingem que a ordem é total, dando pesos inventados.

## Ordens fáceis de fabricar

- **Do dicionário:** compare a primeira letra; se empatar, a segunda; e assim por diante. É total. Datas no formato ano, mês e dia ficam em ordem certa quando ordenadas como texto, por esse motivo.
- **Em pares:** $(a, b) \le (c, d)$ quando $a \le c$ **e** $b \le d$. É parcial.

Compare os pares $(2, 9)$ e $(3, 1)$ dos dois jeitos. No dicionário, decide o primeiro número: $2 < 3$, então $(2, 9)$ vem antes. Na ordem dos pares, $2 \le 3$ mas $9 > 1$: **não se comparam**.

> [!sim] De parcial para fila
>
> Toda ordem parcial finita pode ser **esticada** em uma fila que respeita todas as exigências. Achar essa fila é a [ordenação topológica](/conceitos/ordenacao-topologica).

> [!nao] Estrita
>
> “Menor que” ($<$) e “estritamente contido” são ordens **estritas**: sem o “ou igual”. Trocam a reflexiva por “ninguém se liga a si mesmo”.

## Treine

**1.** “É antepassado de ou é a própria pessoa” é ordem total ou parcial?

> [!resposta] Ver a resposta
>
> **Parcial**: você e seu primo não se comparam.

**2.** Em $\{1, 2, 4, 8\}$, “divide” é total?

> [!resposta] Ver a resposta
>
> $2 = 1 \cdot 2$, $4 = 2 \cdot 2$, $8 = 4 \cdot 2$: cada um divide o próximo e, pela transitiva, todos os seguintes.
>
> **Sim**: $1 \mid 2 \mid 4 \mid 8$.

**3.** “Tem altura menor ou igual a” entre pessoas é ordem?

> [!resposta] Ver a resposta
>
> **Não**: duas pessoas de mesma altura não são a mesma pessoa. Falha a antissimétrica.
