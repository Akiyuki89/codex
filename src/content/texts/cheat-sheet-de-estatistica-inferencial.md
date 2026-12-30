> [!definicao]
>
> Quase toda a **estatística inferencial** cabe em duas linhas:

$$
\text{intervalo} = \text{estimativa} \pm \text{crítico} \cdot EP
$$

$$
\text{teste} = \frac{\text{estimativa} - \text{valor de } H_0}{EP}
$$

> [!analogia] A mesma chave para todas as portas
>
> Média, proporção, diferença, inclinação da reta: muda a maçaneta, e a chave é uma só. Quanto você achou, dividido por **quanto isso costuma balançar**. Se decorou a chave, só precisa consultar o erro padrão de cada porta.

```figura
titulo: Intervalo e teste são a mesma régua
plano: -4.4 6.4 -1.6 2.6
altura: 220
eixos: x
marcas: 1 0
controle: e -2 4 2.4 0.1
leitura: estimativa {e}, erro padrão 1: de {e-1.96} a {e+1.96}
segmento lilas: 0 -0.5 0 1.9
texto lilas: 0 2.3 | H₀
segmento verde: e-1.96 0.9 e+1.96 0.9
segmento verde: e-1.96 0.6 e-1.96 1.2
segmento verde: e+1.96 0.6 e+1.96 1.2
ponto ambar: e 0.9
```

Se o zero está **fora** do traço verde, o teste rejeita a 5%. Dentro, não rejeita.

## Os erros padrão

| Estimativa | Erro padrão |
| --- | --- |
| média | $\frac{s}{\sqrt{n}}$ |
| proporção | $\sqrt{\frac{p(1-p)}{n}}$ |
| diferença de médias | $\sqrt{\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}}$ |
| diferença pareada | $\frac{s_d}{\sqrt{n}}$ |

## Os críticos

| Confiança | Normal | t, 9 graus |
| --- | --- | --- |
| 90% | 1,645 | 1,83 |
| 95% | 1,96 | 2,26 |
| 99% | 2,576 | 3,25 |

## Os outros testes

$$
\chi^2 = \sum\frac{(O-E)^2}{E} \qquad F = \frac{\text{entre}}{\text{dentro}}
$$

Graus: $k - 1$ na aderência, $(l-1)(c-1)$ na tabela, e $(k-1, n-k)$ na [ANOVA](/conceitos/anova).

## Quantos dados

| Para | $n$ |
| --- | --- |
| margem $E$ na média | $\left(\frac{1{,}96\,\sigma}{E}\right)^2$ |
| margem $E$ na proporção | $\frac{0{,}96}{E^2}$ |
| comparar, 80% de poder | $\frac{16}{d^2}$ por grupo |

## O vocabulário

- **$\alpha$:** alarme falso, [tipo I](/conceitos/erros-tipo-1-e-tipo-2). **$\beta$:** deixar passar, tipo II. **Poder:** $1 - \beta$.
- **[Valor-p](/conceitos/valor-p):** chance de dados tão estranhos, **se** $H_0$ vale.
- **[$d$](/conceitos/tamanho-do-efeito):** diferença em desvios padrão.

> [!atencao] Frases proibidas
>
> “Provamos que não há diferença.” “Há 95% de chance de a média estar aqui.” “$p = 0{,}03$: 3% de chance de ser acaso.” “É significativo, logo é importante.”

> [!sim] O modelo de frase
>
> “O método novo economiza 6 minutos (IC 95%: 2 a 10; $n = 80$).” Efeito, incerteza e tamanho da amostra. O valor-p pode ir no fim.

## Treine

**1.** Estimativa 8, erro padrão 2. Intervalo e teste contra zero?

> [!resposta] Ver a resposta
>
> De 4,1 a 11,9; $z = 4$, rejeita.

**2.** Estimativa 3, intervalo de $-1$ a 7. Rejeita zero?

> [!resposta] Ver a resposta
>
> Não: o zero está dentro.

**3.** Qual o erro padrão desse caso?

> [!resposta] Ver a resposta
>
> $\frac{4}{1{,}96} \approx 2{,}04$.
