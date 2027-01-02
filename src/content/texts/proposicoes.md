> [!definicao]
>
> Uma **proposição** é uma frase que afirma algo e que é **verdadeira** (V) ou **falsa** (F): uma das duas, nunca as duas, nunca nenhuma. O V ou o F é o **valor lógico** dela.

> [!analogia] O interruptor
>
> Um interruptor está ligado ou desligado. Não existe meio ligado, nem os dois ao mesmo tempo. Uma proposição é um interruptor feito de palavras: “hoje é segunda” está ligada ou desligada. A frase “que calor!” não tem interruptor nenhum.

```figura
titulo: Passa ou não passa no teste
plano: 0 10 0 5.4
altura: 240
eixos: nenhum
retangulo verde: 0.3 0.4 4.4 4 | 
texto verde: 2.5 4.9 | proposição
texto neutro: 2.5 3.6 | 2 + 2 = 4 (V)
texto neutro: 2.5 2.4 | 7 é par (F)
texto neutro: 2.5 1.2 | o Sol é frio (F)
retangulo erro: 5.3 0.4 4.4 4 | 
texto erro: 7.5 4.9 | não é
texto neutro: 7.5 3.6 | que horas são?
texto neutro: 7.5 2.4 | feche a porta!
texto neutro: 7.5 1.2 | x + 1 = 5
```

## O teste

Pergunte: “dá para responder **verdade** ou **mentira**?”

- “Brasília é a capital do Brasil.” Verdade. É proposição.
- “5 é maior que 8.” Mentira. **Também** é proposição.
- “Você quer café?” Não dá para dizer “verdade”. Não é.
- “$x > 3$.” Depende de quem é $x$. Ainda não é: é um [predicado](/conceitos/predicados).

> [!nao] Falsa não é o mesmo que inválida
>
> Muita gente risca “7 é par” da lista porque é falsa. Ela é uma ótima proposição: tem resposta, e a resposta é F.

## Você não precisa saber a resposta

“Existe vida fora da Terra” é proposição. Ninguém sabe se é V ou F, mas **é** uma das duas. A lógica pede que a resposta exista, não que você a conheça.

Às vezes dá para descobrir o valor com uma conta. **“91 é primo.”** Parece V. Vamos testar:

```conta
Achar o valor de “91 é primo”
91 = 2 \cdot 45 + 1 | por 2 não dá: sobra 1
91 = 3 \cdot 30 + 1 | por 3 também sobra 1
91 = 5 \cdot 18 + 1 | por 5, sobra 1
91 = 7 \cdot 13 | por 7 dá **exato**: 91 tem outros divisores
\text{“91 é primo”} = \text{F} | é proposição, e é falsa
```

## Letras no lugar das frases

Para não repetir frases longas, damos nomes: $P$, $Q$, $R$.

$P$: “está chovendo”. $\quad Q$: “levei guarda-chuva”.

Com poucas letras e alguns [conectivos](/conceitos/conectivos-e-ou-nao), montamos frases de qualquer tamanho.

> [!atencao] Frases que se mordem
>
> “Esta frase é falsa.” Se for verdadeira, é falsa. Se for falsa, é verdadeira. Não cabe em V nem em F, então **não** é proposição. É o paradoxo do mentiroso.

```conta
Por que ela não cabe em V nem em F
\text{suponha V} | então o que ela diz é verdade
\Rightarrow \text{ela é F} | e ela diz “sou falsa”
\text{suponha F} | então o que ela diz é mentira
\Rightarrow \text{ela é V} | e a mentira é “sou falsa”: logo, é verdadeira
\text{nem V, nem F} | as duas escolhas se desmentem: não é proposição
```

## Treine

**1.** “Todo gato mia.” É proposição?

> [!resposta] Ver a resposta
>
> **Sim**: afirma algo, que é verdade ou mentira.

**2.** “Tomara que chova.” É?

> [!resposta] Ver a resposta
>
> **Não**: é um desejo.
>
> O teste: dá para responder “verdade” ou “mentira”? Não dá.

**3.** “O número $10^{100} + 1$ é primo.” Você não sabe a resposta. É proposição?

> [!resposta] Ver a resposta
>
> **Sim**. Ela tem um valor, mesmo que a gente não saiba qual: ou o número é primo, ou não é.
>
> Não saber a resposta é diferente de não haver resposta.
