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

**4. Seleção.** Entre os atores famosos, talento e beleza parecem opostos. Não são: quem não tinha **nenhum** dos dois não ficou famoso e sumiu dos dados.

**5. Acaso.** Compare 1000 séries entre si: são quase 500 mil pares. Muitos vão bater por sorte. O consumo de queijo acompanha as mortes por lençol enrolado, com $r = 0{,}95$.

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
> Causa comum: a idade.

**2.** Cidades com mais polícia têm mais crimes.

> [!resposta] Ver a resposta
>
> Causa invertida (e o tamanho da cidade).

**3.** Quem toma café da manhã tem notas melhores.

> [!resposta] Ver a resposta
>
> Pode ser causa, mas renda e rotina da família explicam boa parte. Só um experimento separa.
