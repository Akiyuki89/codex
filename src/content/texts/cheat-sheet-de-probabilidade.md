> [!definicao]
>
> Tudo o que o módulo de **probabilidade** ensinou, em ordem de uso.

> [!analogia] Tradutor de enunciado
>
> Problema de probabilidade é um texto em português com uma conta escondida. Quase sempre, uma **palavrinha** entrega qual é: ou, e, pelo menos, sabendo que. Procure por ela antes de fazer qualquer conta.

```figura
titulo: As quatro regiões de dois eventos
plano: -4 4 -2.7 3
altura: igual
eixos: nenhum
passo: Só A: P(A) − P(A e B).
retangulo neutro: -3.7 -2.2 7.4 4.6
disco verde: -1 0 1.7
circulo neutro: 1 0 1.7
texto verde: -1.7 0 | só A
passo: Os dois: P(A) · P(B dado A).
retangulo neutro: -3.7 -2.2 7.4 4.6
circulo neutro: -1 0 1.7
circulo neutro: 1 0 1.7
texto ambar: 0 0 | A e B
passo: A ou B: some e tire o miolo.
retangulo neutro: -3.7 -2.2 7.4 4.6
disco verde: -1 0 1.7
disco verde: 1 0 1.7
texto verde: 0 0 | A ou B
passo: Nenhum: 1 menos a união.
retangulo lilas: -3.7 -2.2 7.4 4.6
circulo neutro: -1 0 1.7
circulo neutro: 1 0 1.7
texto lilas: 2.8 -1.8 | nenhum
```

## Da palavra para a conta

| O enunciado diz | Conta |
| --- | --- |
| não | $1 - P(A)$ |
| [ou](/conceitos/probabilidade-da-uniao) | $P(A) + P(B) - P(A \cap B)$ |
| [e](/conceitos/arvore-de-probabilidades) | $P(A)\,P(B \mid A)$ |
| e, [independentes](/conceitos/eventos-independentes) | $P(A)\,P(B)$ |
| [sabendo que B](/conceitos/probabilidade-condicional) | $\frac{P(A \cap B)}{P(B)}$ |
| [pelo menos um](/conceitos/probabilidade-de-pelo-menos-um) | $1 - (1-p)^n$ |

## As duas grandes

**[Probabilidade total](/conceitos/probabilidade-total):**

$$
P(A) = \sum_i P(B_i)\,P(A \mid B_i)
$$

**[Bayes](/conceitos/teorema-de-bayes):**

$$
P(B \mid A) = \frac{P(A \mid B)\,P(B)}{P(A)}
$$

Em [odds](/conceitos/chance-e-odds): depois = antes × força do sinal.

## Qual ferramenta?

| Situação | Vá de |
| --- | --- |
| casos iguais, poucos | [liste](/conceitos/espaco-amostral-e-eventos) |
| sortear grupo | [combinações](/conceitos/probabilidade-com-combinatoria) |
| em etapas | [árvore](/conceitos/arvore-de-probabilidades) |
| tempo, área | [geométrica](/conceitos/probabilidade-geometrica) |
| inverter causa e sinal | [Bayes](/conceitos/teorema-de-bayes) |

## Números para guardar

| Fato | Valor |
| --- | --- |
| Aniversário repetido, 23 pessoas | 50,7% |
| Trocar de porta | $\frac{2}{3}$ |
| 1 em $n$, tentado $n$ vezes | 63% |
| Pelo menos um 6 em 4 dados | 51,8% |

> [!atencao] As cinco confusões
>
> $P(A \mid B)$ com $P(B \mid A)$. [Independente com exclusivo](/conceitos/independentes-ou-exclusivos). Somar chances de repetições. Esquecer a [taxa-base](/conceitos/teste-positivo-e-falso-positivo). Esperar que o acaso [compense](/conceitos/falacia-do-apostador).

> [!sim] A prova dos nove
>
> Está entre 0 e 1? Os casos somam 1? Com números extremos (0% ou 100%), a fórmula ainda faz sentido?

## Treine

**1.** $P(A) = 0{,}5$, $P(B) = 0{,}6$, $P(A \cap B) = 0{,}3$. São independentes?

> [!resposta] Ver a resposta
>
> São: $0{,}5 \cdot 0{,}6 = 0{,}3$.

**2.** Três tiros com 40% de acerto cada. Chance de acertar algum?

> [!resposta] Ver a resposta
>
> $1 - 0{,}6^3 = 78{,}4\%$.

**3.** 5% têm uma falha. O detector pega 90% delas e erra em 10% dos bons. Apitou: qual a chance de ser falha?

> [!resposta] Ver a resposta
>
> $\frac{0{,}045}{0{,}045 + 0{,}095} \approx 32{,}1\%$.
