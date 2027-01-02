> [!definicao]
>
> Na **estatística bayesiana**, o que não se conhece recebe uma **distribuição de probabilidade**, que é atualizada pelos dados com o [teorema de Bayes](/conceitos/teorema-de-bayes):

$$
P(\theta \mid \text{dados}) = \frac{P(\text{dados} \mid \theta)\,P(\theta)}{P(\text{dados})}
$$

> [!analogia] O médico experiente
>
> Você chega com tosse. O médico já parte de uma ideia: em julho, tosse é quase sempre gripe. Depois ouve o pulmão, vê a febre, e a ideia **muda um pouco** a cada pista. Ele não esquece o que sabia antes de você entrar, nem ignora o exame. Mistura os dois, na proporção da força de cada um.

```figura
titulo: A opinião se move com os dados
plano: -0.05 1.05 -0.5 11.5
altura: 280
eixos: x
marcas: 0.25 0
controle: n 0 60 10 5
leitura: depois de {n} lançamentos com 70% de caras: palpite {100*(5+0.7*n)/(10+n)}%
curva neutro: gama(10)/(gama(5)*gama(5))*x^4*(1-x)^4 0 1
curva verde: gama(10+n)/(gama(5+0.7*n)*gama(5+0.3*n))*x^(4+0.7*n)*(1-x)^(4+0.3*n) 0 1
segmento ambar: 0.7 0 0.7 0.7
texto neutro: 0.2 3.2 | antes
```

## Duas maneiras de ver

| | Frequentista | Bayesiana |
| --- | --- | --- |
| parâmetro | fixo | tem distribuição |
| probabilidade | frequência | grau de certeza |
| usa o que já se sabe | fora da conta | na conta |
| resposta | [valor-p](/conceitos/valor-p), IC | distribuição |

As duas costumam concordar quando há muitos dados. Usam as mesmas regras de probabilidade, e brigam pelo **significado**.

## Passo a passo: uma moeda na mão

**Uma gaveta tem 9 moedas honestas e 1 com duas caras. Tiro uma, lanço 3 vezes, e saem 3 caras. É a falsa?**

### 1. Antes

falsa: $10\%$. Honesta: $90\%$

### 2. Chance dos dados em cada caso

falsa: $1$. Honesta: $\frac{1}{8}$

### 3. Multiplique

falsa: $0{,}1$. Honesta: $0{,}9 \cdot 0{,}125 = 0{,}1125$

### 4. Divida pela soma

$\frac{0{,}1}{0{,}2125} \approx 47\%$

## De onde vem a fórmula

```conta
Da condicional a Bayes
P(\theta \mid x) = \frac{P(\theta \text{ e } x)}{P(x)} | definição de condicional, com $x$ no lugar de “dados”
P(\theta \text{ e } x) = P(x \mid \theta)\,P(\theta) | a regra do produto, pelo outro lado
P(\theta \mid x) = \frac{P(x \mid \theta)\,P(\theta)}{P(x)} | ponha uma na outra
P(x) = \sum_{\theta} P(x \mid \theta)\,P(\theta) | embaixo, a soma de todos os casos possíveis
```

```conta
As moedas, com os números
0,1 \cdot 1 = 0,1 | falsa: sempre dá cara
0,9 \cdot \left(\tfrac{1}{2}\right)^3 = 0,9 \cdot 0,125 = 0,1125 | honesta: três caras seguidas
0,1 + 0,1125 = 0,2125 | a chance total de ver três caras
\frac{0,1}{0,2125} \approx 0,47 | a fatia da falsa
```

```conta
Mais uma cara: dois caminhos, a mesma resposta
\frac{0,1 \cdot 1}{0,1 + 0,9 \cdot \frac{1}{16}} = \frac{0,1}{0,15625} = 0,64 | as quatro caras de uma vez
\frac{0,4706 \cdot 1}{0,4706 + 0,5294 \cdot \frac{1}{2}} = \frac{0,4706}{0,7353} \approx 0,64 | partindo dos 47%, só com a cara nova
```

Mais uma cara: sobe para 64%. E uma única **coroa** derruba para zero.

## O que ela permite dizer

- “Há **92% de chance** de o botão novo ser melhor.”
- “A taxa está entre 3% e 5% com 95% de probabilidade.”

São as frases que todo mundo **quer** dizer. Com valor-p e [intervalo de confiança](/conceitos/intervalo-de-confianca), elas são proibidas.

## O preço

É preciso declarar o que se acreditava **antes**. Os críticos dizem: subjetivo. Os bayesianos respondem: todo mundo tem um ponto de partida, e aqui ele está **escrito**, para qualquer um contestar.

> [!atencao] Certeza absoluta não muda nunca
>
> Se a sua opinião inicial for exatamente 0% ou 100%, nenhum dado do mundo a move: zero vezes qualquer coisa é zero. Deixe sempre uma fresta.

> [!sim] Atualizar aos poucos ou de uma vez
>
> Usar 10 dados hoje e 20 amanhã dá exatamente o mesmo que usar os 30 juntos. A opinião de hoje à noite é o ponto de partida de amanhã cedo.

> [!nao] Por que demorou a pegar
>
> A conta do denominador quase nunca tem fórmula. Só com computadores e [sorteios por cadeias de Markov](/conceitos/cadeias-de-markov) (MCMC), a partir dos anos 1990, dá para calcular em problemas reais.

## Treine

**1.** Duas urnas iguais por fora: A com 80% de bolas verdes, e B com 20%. Tiro uma verde. Chance de ser a A?

> [!resposta] Ver a resposta
>
> Cada urna tem $0{,}5$ antes.
>
> A: $0{,}5 \cdot 0{,}8 = 0{,}4$. B: $0{,}5 \cdot 0{,}2 = 0{,}1$.
>
> $$
> \frac{0{,}4}{0{,}4 + 0{,}1} = 80\%
> $$

**2.** Devolvo e tiro outra verde. E agora?

> [!resposta] Ver a resposta
>
> Agora o ponto de partida é 80% e 20%.
>
> A: $0{,}8 \cdot 0{,}8 = 0{,}64$. B: $0{,}2 \cdot 0{,}2 = 0{,}04$.
>
> $$
> \frac{0{,}64}{0{,}64 + 0{,}04} \approx 94\%
> $$

**3.** Duas pessoas com opiniões iniciais opostas veem um milhão de dados iguais. O que acontece?

> [!resposta] Ver a resposta
>
> Acabam praticamente de acordo (se nenhuma começou em 0% ou 100%).
