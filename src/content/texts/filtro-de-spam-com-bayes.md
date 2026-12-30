> [!definicao]
>
> O filtro **Naive Bayes** compara as [odds](/conceitos/chance-e-odds) de spam multiplicando a razão de cada palavra, como se fossem independentes:

$$
\frac{P(\text{spam} \mid \text{palavras})}{P(\text{bom} \mid \text{palavras})} = \frac{P(\text{spam})}{P(\text{bom})} \cdot \prod_i \frac{P(w_i \mid \text{spam})}{P(w_i \mid \text{bom})}
$$

> [!analogia] O porteiro do prédio
>
> Ele não conhece cada visitante, mas repara: de terno, um ponto. Com prancheta na mão, dois pontos para “vendedor”. Chamou a moradora pelo **nome**, três pontos para “amigo”. Nenhuma pista decide sozinha. A soma decide, e ele quase sempre acerta.

```figura
titulo: Cada palavra empurra para um lado
plano: -5.4 6.4 -0.9 6.6
altura: 290
eixos: nenhum
passo: Começa em empate: metade dos e-mails é spam.
segmento neutro: 0 -0.4 0 6.2
texto verde: -3.2 6 | bom
texto erro: 3.4 6 | spam
ponto ambar: 0 5
passo: “Grátis”: 8 vezes mais comum em spam. Empurra 3.
segmento neutro: 0 -0.4 0 6.2
texto verde: -3.2 6 | bom
texto erro: 3.4 6 | spam
seta erro: 0 5 3 5
texto erro: 4.4 5 | grátis
ponto ambar: 3 4
passo: “Reunião”: 4 vezes mais comum em e-mail bom. Volta 2.
segmento neutro: 0 -0.4 0 6.2
texto verde: -3.2 6 | bom
texto erro: 3.4 6 | spam
seta erro: 0 5 3 5
texto erro: 4.4 5 | grátis
seta verde: 3 3.6 1 3.6
texto verde: 4.6 3.6 | reunião
ponto ambar: 1 2.6
passo: “Clique”: 16 vezes mais comum em spam. Termina em 5: spam.
segmento neutro: 0 -0.4 0 6.2
texto verde: -3.2 6 | bom
texto erro: 3.4 6 | spam
seta erro: 0 5 3 5
texto erro: 4.4 5 | grátis
seta verde: 3 3.6 1 3.6
texto verde: 4.6 3.6 | reunião
seta erro: 1 2.2 5 2.2
texto erro: 2.8 1.6 | clique
ponto ambar: 5 0.8
```

Os empurrões da figura são logaritmos na base 2: $\log_2 8 = 3$, $\log_2\frac{1}{4} = -2$ e $\log_2 16 = 4$.

## Passo a passo

**Metade dos e-mails é spam. O novo diz “grátis reunião”.**

| Palavra | em spam | em bons | razão |
| --- | --- | --- | --- |
| grátis | 40% | 5% | 8 |
| reunião | 2% | 8% | 0,25 |

### 1. Odds iniciais

$1$

### 2. Multiplique pelas razões

$1 \cdot 8 \cdot 0{,}25 = 2$

### 3. Volte para chance

$\frac{2}{3} \approx 67\%$ de ser spam

### 4. Decida

só vai para o lixo acima de 95%: fica na caixa de entrada

## A parte ingênua

Supõe-se que “grátis” e “clique” aparecem **independentes** dentro do spam. Mentira: costumam vir juntas. A mesma pista é contada duas vezes, e a chance sai exagerada: 99,99% onde o certo seria 95%.

Mesmo assim funciona bem para **classificar**, porque o que importa é o lado, e não o número exato.

## O problema do zero

A palavra “abacaxi” nunca apareceu em um spam. $P = 0$, e o produto inteiro vira **zero**, mesmo com trinta palavras suspeitas. O remédio: some 1 a cada contagem, como na [regra de Laplace](/conceitos/atualizar-uma-taxa-com-a-beta).

$$
P(w \mid \text{spam}) = \frac{\text{vezes que apareceu} + 1}{\text{total} + \text{tamanho do vocabulário}}
$$

## Por que somar logaritmos

Multiplicar 300 números pequenos dá um valor que o computador arredonda para zero. Com [logaritmos](/conceitos/propriedades-dos-logaritmos), são 300 somas:

$$
\text{pontos} = \ln\frac{P(\text{spam})}{P(\text{bom})} + \sum_i\ln\frac{P(w_i \mid \text{spam})}{P(w_i \mid \text{bom})}
$$

Positivo, spam. Negativo, bom.

> [!atencao] Os dois erros não custam igual
>
> Um spam na caixa de entrada irrita. Um contrato na pasta de lixo dá prejuízo. Por isso o limite é alto. São os [erros tipo I e tipo II](/conceitos/erros-tipo-1-e-tipo-2), com preço.

> [!nao] O outro lado também aprende
>
> Quem manda spam escreve “gr4tis” e enche o rodapé com palavras inocentes. O filtro precisa ser treinado sempre com e-mails recentes.

> [!sim] Serve para mais coisa
>
> Classificar notícias por assunto, avaliações em positivas e negativas, chamados de suporte por setor. É rápido, precisa de poucos dados e é um ótimo primeiro modelo. O lado do computador está em [Naive Bayes](/conceitos/naive-bayes).

## Treine

**1.** Odds iniciais 0,25, com razões 10 e 4. Chance de spam?

> [!resposta] Ver a resposta
>
> Odds 10: $\frac{10}{11} \approx 91\%$.

**2.** Uma palavra é igualmente comum nos dois. Quanto empurra?

> [!resposta] Ver a resposta
>
> Nada: razão 1, logaritmo 0.

**3.** “Oferta” apareceu 0 vez em 1000 palavras de e-mails bons, com vocabulário de 1000. Com a correção?

> [!resposta] Ver a resposta
>
> $\frac{1}{2000}$.
