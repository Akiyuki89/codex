> [!definicao]
>
> **Para todo** ($\forall$): $\forall x\, P(x)$ é verdadeira se $P$ vale para **cada** $x$ do universo. **Existe** ($\exists$): $\exists x\, P(x)$ é verdadeira se $P$ vale para **pelo menos um**.

> [!analogia] A caixa de ovos
>
> “**Todos** os ovos estão bons”: para ter certeza, você olha os doze. Para desmentir, basta **um** podre. “**Existe** um ovo podre”: para provar, basta achar um. Para desmentir, tem de olhar os doze. Um é o espelho do outro.

```figura
titulo: O que cada um exige
plano: 0 10 0 5
altura: 220
eixos: nenhum
passo: Para todo: precisa dos seis.
disco verde: 1.2 2.6 0.6 | V
disco verde: 2.7 2.6 0.6 | V
disco verde: 4.2 2.6 0.6 | V
disco verde: 5.7 2.6 0.6 | V
disco verde: 7.2 2.6 0.6 | V
disco verde: 8.7 2.6 0.6 | V
texto verde: 5 4.2 | “todos”: V
passo: Um só estraga o “para todo”.
disco verde: 1.2 2.6 0.6 | V
disco verde: 2.7 2.6 0.6 | V
disco verde: 4.2 2.6 0.6 | V
disco erro: 5.7 2.6 0.6 | F
disco verde: 7.2 2.6 0.6 | V
disco verde: 8.7 2.6 0.6 | V
texto erro: 5 4.2 | “todos”: F
passo: Um só basta para o “existe”.
disco neutro: 1.2 2.6 0.6 | F
disco neutro: 2.7 2.6 0.6 | F
disco verde: 4.2 2.6 0.6 | V
disco neutro: 5.7 2.6 0.6 | F
disco neutro: 7.2 2.6 0.6 | F
disco neutro: 8.7 2.6 0.6 | F
texto verde: 5 4.2 | “existe”: V
```

## Um “e” gigante e um “ou” gigante

Com $x$ em $\{1, 2, 3\}$:

$$
\forall x\, P(x) \;\equiv\; P(1) \land P(2) \land P(3)
$$

$$
\exists x\, P(x) \;\equiv\; P(1) \lor P(2) \lor P(3)
$$

```conta
Com $P(x)$: “$x^2 \le 4$”
P(1):\; 1 \le 4 \text{ é V} | $1^2 = 1$
P(2):\; 4 \le 4 \text{ é V} | $2^2 = 4$
P(3):\; 9 \le 4 \text{ é F} | $3^2 = 9$
\forall x\, P(x) = V \land V \land F = F | um só falhou: o “para todo” cai
\exists x\, P(x) = V \lor V \lor F = V | um só bastava: o “existe” vale
```

O que você sabe de “e” e “ou” continua valendo, só que com uma fila inteira.

## Provar e derrubar

| Frase | Para provar | Para derrubar |
| --- | --- | --- |
| Todo | raciocínio para um qualquer | **um** contraexemplo |
| Existe | **um** exemplo | raciocínio para todos |

- “Todo número ao quadrado é positivo.” Derrubada por $0^2 = 0$.
- “Existe um primo par.” Provada pelo 2.

E uma do tipo “todo” que é verdadeira: **“a soma de dois pares é par”**. Testar $2 + 4$ e $6 + 8$ não prova nada. É preciso raciocinar com dois pares **quaisquer**:

```conta
Provar para todos de uma vez
a = 2m, \quad b = 2n | dois pares quaisquer: cada um é o dobro de um inteiro
a + b = 2m + 2n | some
= 2(m + n) | ponha o 2 em evidência
a + b \text{ é par} | é o dobro de um inteiro, seja qual for o par escolhido
```

## Restringir quem conta

“Todo **cachorro** late.” O universo são os bichos:

$$
\forall x\, \big(\text{cachorro}(x) \to \text{late}(x)\big)
$$

“Algum cachorro late.”

$$
\exists x\, \big(\text{cachorro}(x) \land \text{late}(x)\big)
$$

> [!atencao] Todo vai com seta, existe vai com “e”
>
> Se você escrever $\forall x\,(\text{cachorro}(x) \land \text{late}(x))$, disse que **tudo no mundo** é cachorro e late, até a sua geladeira.

## O caso vazio

“Todos os meus carros são azuis.” Eu não tenho carro. A frase é **verdadeira**: não há nenhum carro meu que a desminta. Já “existe um carro meu azul” é falsa.

> [!sim] Exatamente um
>
> $\exists!$ quer dizer “existe **um só**”. Veja [existência e unicidade](/conceitos/existencia-e-unicidade).

## Treine

**1.** $\forall x \in \mathbb{Z}$, $x + 0 = x$. V ou F?

> [!resposta] Ver a resposta
>
> Somar zero nunca muda um número, seja ele qual for: **V**.

**2.** $\exists x \in \mathbb{Z}$ com $2x = 7$. V ou F?

> [!resposta] Ver a resposta
>
> $2x = 7$ dá $x = 3,5$, e 3,5 não é inteiro.
>
> **F**. Se $x$ fosse real, seria V.

**3.** Escreva com símbolos: “todo aluno tem matrícula”.

> [!resposta] Ver a resposta
>
> “Todo” vai com seta: $\forall x\,(\text{aluno}(x) \to \text{temMatrícula}(x))$.
>
> Com “e” no lugar da seta, a frase diria que tudo no mundo é aluno e tem matrícula.
