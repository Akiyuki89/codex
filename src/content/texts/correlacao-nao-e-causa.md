> [!definicao]
>
> Uma [correlação](/conceitos/correlacao-de-pearson) entre $X$ e $Y$ diz que eles **variam juntos**. Ela não diz que mexer em $X$ vai mudar $Y$. Isso é **causalidade**, e exige outro tipo de prova.

> [!analogia] O galo e o sol
>
> O galo canta, o sol nasce. Todo dia, sem falha: correlação perfeita. Se você calar o galo, amanhece do mesmo jeito. Para saber quem causa o quê, não basta **olhar**. É preciso **mexer** em um e ver o que acontece com o outro.

```figura
titulo: Por que duas coisas andam juntas
plano: 0 10 0 6.6
altura: 270
eixos: nenhum
passo: A causa B: fumar e câncer de pulmão.
circulo verde: 2.4 2 1 | A
circulo verde: 7.6 2 1 | B
seta verde: 3.6 2 6.4 2
passo: B causa A: mais bombeiros não fazem o incêndio maior.
circulo ambar: 2.4 2 1 | A
circulo ambar: 7.6 2 1 | B
seta ambar: 6.4 2 3.6 2
passo: C causa os dois: calor, sorvete e afogamentos.
circulo lilas: 2.4 2 1 | A
circulo lilas: 7.6 2 1 | B
circulo ambar: 5 5.2 1 | C
seta ambar: 4.3 4.3 3.1 2.9
seta ambar: 5.7 4.3 6.9 2.9
tracejado neutro: 3.6 2 6.4 2
```

## Os cinco motivos

**1. A causa B.** Fumar causa câncer de pulmão.

**2. B causa A.** Onde há mais bombeiros, o incêndio é maior. Eles não puseram fogo.

**3. C causa os dois.** Sorvete e afogamentos sobem juntos, por causa do **calor**. É a [variável de confusão](/conceitos/variavel-de-confusao).

```conta
Sorvete e afogamentos, em 8 dias inventados
(90, 9) \ (90, 11) \ (110, 9) \ (110, 11) | dias quentes: sorvetes vendidos e resgates no mar
(10, 1) \ (10, 3) \ (30, 1) \ (30, 3) | dias frios
\bar{x} = 60 \qquad \bar{y} = 6 | as médias de todos
r = \frac{1\,280}{\sqrt{13\,600 \cdot 136}} = \frac{1\,280}{1\,360} \approx 0,94 | juntando tudo: correlação forte
10 - 10 - 10 + 10 = 0 | só os dias quentes, com médias 100 e 10: produtos somam zero
r = 0 | com o calor fixo, um não diz nada sobre o outro
```

**4. Seleção.** Entre os atores famosos, talento e beleza parecem opostos. Não são: quem não tinha **nenhum** dos dois não ficou famoso e sumiu dos dados.

```conta
A seleção, com 400 pessoas
100 + 100 + 100 + 100 | os dois dons, só talento, só beleza, nenhum: independentes
\frac{100}{200} = 50\% \quad \text{e} \quad \frac{100}{200} = 50\% | talentosos entre os belos, e entre os não belos: igual
400 - 100 = 300 | ficam famosos os que têm pelo menos um
\frac{100}{200} = 50\% \quad \text{e} \quad \frac{100}{100} = 100\% | as mesmas contas entre os famosos: agora parecem opostos
```

**5. Acaso.** Compare 1000 séries entre si: são quase 500 mil pares. Muitos vão bater por sorte. O consumo de queijo acompanha as mortes por lençol enrolado, com $r = 0{,}95$.

```conta
Quantas coincidências esperar
\frac{1\,000 \cdot 999}{2} = 499\,500 | pares de séries
499\,500 \cdot \frac{1}{1\,000} \approx 500 | se um par em mil combina por sorte, são 500 “descobertas”
```

## Um teste rápido

### 1. A causa vem antes?

se B aconteceu primeiro, A não causou

### 2. Existe um terceiro?

idade, renda e estação do ano são os suspeitos de sempre

### 3. Há um caminho plausível?

como, na prática, A chegaria a B?

### 4. Dose maior, efeito maior?

quem fuma mais adoece mais

### 5. Alguém já mexeu em A?

um [experimento](/conceitos/experimento-controlado) vale mais do que mil correlações

## Por que o experimento resolve

Sorteando quem recebe o remédio, idade, renda e gosto por sorvete se dividem **por igual** entre os grupos, inclusive as coisas em que ninguém pensou. Se no fim há diferença, só sobrou o remédio.

Quando não dá para sortear (ninguém obriga pessoas a fumar), junta-se muita evidência: estudos longos, em vários países, com ajuste das outras variáveis. Foi assim com o cigarro, em décadas de trabalho.

> [!atencao] E o contrário também engana
>
> “Não há correlação, então não há causa.” Um ar-condicionado que mantém a sala em 22 °C gasta mais energia nos dias quentes, e a temperatura da sala **não muda**. Correlação zero, causa total.

> [!nao] Para prever, basta correlacionar
>
> Se quem compra fralda costuma comprar lenço, a loja pode sugerir lenço. Não precisa saber por quê. O problema começa quando se quer **mudar** alguma coisa: distribuir guarda-chuvas não faz chover.

## Treine

Qual o motivo mais provável?

**1.** Crianças com pés maiores leem melhor.

> [!resposta] Ver a resposta
>
> **Causa comum: a idade.** Quem tem 10 anos tem o pé maior **e** lê melhor do que quem tem 6.
>
> Teste: compare só crianças de 8 anos. A correlação some.

**2.** Cidades com mais polícia têm mais crimes.

> [!resposta] Ver a resposta
>
> **Causa invertida** (e o tamanho da cidade).
>
> Para tirar o tamanho, divida pela população: 500 crimes em 1 milhão de pessoas é metade da taxa de 100 crimes em 100 mil ($0{,}5$ contra 1 por mil).

**3.** Quem toma café da manhã tem notas melhores.

> [!resposta] Ver a resposta
>
> Pode ser causa, mas renda e rotina da família explicam boa parte. Só um experimento separa.
