> [!definicao]
>
> Um **corte** separa os vértices em dois lados, com $s$ em um e $t$ no outro. Sua **capacidade** é a soma das setas que vão **do lado de $s$ para o de $t$**. **Teorema (Ford e Fulkerson, 1956):** o **fluxo máximo** é igual à capacidade do **corte mínimo**.

> [!analogia] O pedágio do rio
>
> Um rio divide o país. Tudo que vai do norte ao sul passa pelas pontes. Se elas aguentam 100 caminhões por hora, não adianta ter estradas para 500 de cada lado: passam 100, no máximo. O rio que tem as **piores** pontes manda em tudo. Achar o corte mínimo é achar esse rio.

```figura
titulo: Onde está o gargalo?
plano: -0.75 6.35 -0.55 4.95
altura: igual
eixos: nenhum
passo: Cortar logo na saída: 4 + 3 = 7.
seta erro: 0.34 2.44 2.42 3.93
seta erro: 0.34 1.96 2.42 0.47
seta neutro: 2.8 3.78 2.8 0.66
seta neutro: 3.14 3.96 5.22 2.47
seta neutro: 3.14 0.44 5.22 1.93
texto erro: 1.2 3.48 | 4
texto erro: 1.6 1.48 | 3
texto neutro: 3.14 2.2 | 2
texto neutro: 4.4 3.48 | 3
texto neutro: 4 1.48 | 5
disco verde: 0 2.2 0.42 | s
disco ambar: 2.8 4.2 0.42 | a
disco ambar: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
passo: Lado {s, a}: saem 3 + 2 + 3 = 8.
seta neutro: 0.34 2.44 2.42 3.93
seta erro: 0.34 1.96 2.42 0.47
seta erro: 2.8 3.78 2.8 0.66
seta erro: 3.14 3.96 5.22 2.47
seta neutro: 3.14 0.44 5.22 1.93
texto neutro: 1.2 3.48 | 4
texto erro: 1.6 1.48 | 3
texto erro: 3.14 2.2 | 2
texto erro: 4.4 3.48 | 3
texto neutro: 4 1.48 | 5
disco verde: 0 2.2 0.42 | s
disco verde: 2.8 4.2 0.42 | a
disco ambar: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
passo: Lado {s, b}: saem 4 + 5 = 9.
seta erro: 0.34 2.44 2.42 3.93
seta neutro: 0.34 1.96 2.42 0.47
seta neutro: 2.8 3.78 2.8 0.66
seta neutro: 3.14 3.96 5.22 2.47
seta erro: 3.14 0.44 5.22 1.93
texto erro: 1.2 3.48 | 4
texto neutro: 1.6 1.48 | 3
texto neutro: 3.14 2.2 | 2
texto neutro: 4.4 3.48 | 3
texto erro: 4 1.48 | 5
disco verde: 0 2.2 0.42 | s
disco ambar: 2.8 4.2 0.42 | a
disco verde: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
passo: Só t do outro lado: 3 + 5 = 8.
seta neutro: 0.34 2.44 2.42 3.93
seta neutro: 0.34 1.96 2.42 0.47
seta neutro: 2.8 3.78 2.8 0.66
seta erro: 3.14 3.96 5.22 2.47
seta erro: 3.14 0.44 5.22 1.93
texto neutro: 1.2 3.48 | 4
texto neutro: 1.6 1.48 | 3
texto neutro: 3.14 2.2 | 2
texto erro: 4.4 3.48 | 3
texto erro: 4 1.48 | 5
disco verde: 0 2.2 0.42 | s
disco verde: 2.8 4.2 0.42 | a
disco verde: 2.8 0.2 0.42 | b
disco ambar: 5.6 2.2 0.42 | t
```

```conta
Os quatro cortes, seta por seta
\{s\}: \; 4 + 3 = 7 | saem $s \to a$ e $s \to b$
\{s, a\}: \; 3 + 2 + 3 = 8 | saem $s \to b$, $a \to b$ e $a \to t$
\{s, b\}: \; 4 + 5 = 9 | saem $s \to a$ e $b \to t$; a seta $a \to b$ **entra**
\{s, a, b\}: \; 3 + 5 = 8 | saem $a \to t$ e $b \to t$
\min(7, 8, 9, 8) = 7 | são $2^2 = 4$ cortes: $a$ e $b$ escolhem o lado
```

O menor é **7**, o mesmo do [fluxo máximo](/conceitos/fluxo-maximo) desta rede.

> [!atencao] Só as setas que vão
>
> No lado $\{s, b\}$, a seta $a \to b$ **entra**, e não conta. Só pesa o que sai do lado da fonte.

## Metade fácil

Todo o fluxo tem de atravessar **qualquer** corte. Então fluxo $\le$ corte, sempre.

```conta
O fluxo de 7 atravessando o corte $\{s, b\}$
4 + 4 = 8 | o que sai do lado de $s$: por $s \to a$ e por $b \to t$
1 | o que volta: por $a \to b$
8 - 1 = 7 | sai menos volta: o **fluxo inteiro**
7 \le 4 + 5 = 9 | e cada seta leva no máximo a capacidade dela
```

Se você acha um fluxo de 7 e um corte de 7, os dois são os melhores possíveis. Um **prova** o outro.

## Metade bonita

Quando o método trava, pinte de verde quem ainda é alcançado a partir de $s$ por canos **com folga**. O $t$ não é (senão haveria mais um caminho). As setas que saem do verde estão **cheias**, e as que voltam estão **vazias**. Então o fluxo é igual à capacidade desse corte. $\blacksquare$

```conta
Pintando a nossa rede
s \to a: \; 4 \text{ de } 4 | cheio: a tinta não passa
s \to b: \; 3 \text{ de } 3 | cheio: a tinta não passa
\text{verde} = \{s\} | só a fonte ficou pintada
4 + 3 = 7 | as setas que saem do verde são o **corte mínimo**
```

E de graça você ganhou o gargalo: são essas setas.

## Para que serve

- **Reformar:** só adianta alargar canos do corte mínimo. O resto é dinheiro fora.
- **Proteger:** quantas ligações um defeito precisa derrubar para isolar a cidade? Com capacidade 1 em tudo, é o corte mínimo.
- **Recortar fotos:** pontos da imagem são vértices, e ligações fortes unem pontos parecidos. O corte mínimo separa a pessoa do fundo por onde custa menos.

> [!sim] Uma dupla que se repete
>
> “O maior de um lado é igual ao menor do outro” aparece em König, em Hall, em Menger e na [programação linear](/conceitos/programacao-linear). São a mesma ideia, a **dualidade**, com roupas diferentes.

> [!atencao] Pode haver mais de um
>
> Se há dois cortes mínimos, alargar só um deles **não** aumenta o fluxo. O outro continua segurando.

> [!nao] Do mapa ferroviário
>
> O problema nasceu em um estudo militar dos anos 1950 sobre a rede de trens do leste europeu: quanto ela conseguia levar, e onde parava.

## Treine

**1.** Uma rede tem corte de 12. O fluxo pode ser 15?

> [!resposta] Ver a resposta
>
> Fluxo $\le$ corte, sempre: no máximo 12.
>
> $15 > 12$: **não**.

**2.** Achei um fluxo 9 e um corte 11. O que se conclui?

> [!resposta] Ver a resposta
>
> O fluxo de 9 existe: máximo $\ge 9$. Tudo passa pelo corte de 11: máximo $\le 11$.
>
> **Entre 9 e 11**.

**3.** Dois canos em série, 5 e 8. Fluxo máximo e corte mínimo?

> [!resposta] Ver a resposta
>
> Há um caminho só, e passa a menor folga: $\min(5, 8) =$ **5**.
>
> Cortar o primeiro custa 5, e o segundo, 8: o mínimo é **o cano de 5**.
