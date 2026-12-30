> [!definicao]
>
> Em um grupo de $n$ pessoas, a chance de **pelo menos duas** fazerem aniversário no mesmo dia (365 dias iguais) é

$$
P = 1 - \frac{365}{365} \cdot \frac{364}{365} \cdot \frac{363}{365} \cdots \frac{365 - n + 1}{365}
$$

> [!analogia] A festa com 23 convidados
>
> Você pensa: “alguém fazer aniversário no **meu** dia? Difícil”. E é mesmo. Mas a pergunta é outra: **duas pessoas quaisquer**. Cada convidado se compara com todos os outros. São $\binom{23}{2} = 253$ conversas de “você também?”. Com 253 tentativas de algo que tem chance 1 em 365, a coincidência deixa de ser rara.

```figura
titulo: A chance dispara com poucas pessoas
plano: -4 74 -0.1 1.1
altura: 260
marcas: 10 0.5
controle: n 2 70 23 1
leitura: com {n} pessoas: {100*(1-exp(-soma(-ln(1-k/365),0,n-1)))}%
pontos verde: 1-exp(-soma(-ln(1-k/365),0,k-1)) 1 70
segmento neutro: 0 0.5 70 0.5
ponto ambar: n 1-exp(-soma(-ln(1-k/365),0,n-1))
```

| Pessoas | Chance de repetir |
| --- | --- |
| 10 | 11,7% |
| 23 | 50,7% |
| 30 | 70,6% |
| 50 | 97,0% |
| 70 | 99,9% |

## Passo a passo, com 3 pessoas

### 1. O contrário

todas em dias diferentes

### 2. A segunda foge da primeira

$\frac{364}{365}$

### 3. A terceira foge das duas

$\frac{363}{365}$

### 4. Tire de 1

$1 - \frac{364 \cdot 363}{365^2} \approx 0{,}8\%$

Com 23 pessoas a conta é a mesma, com mais fatores.

## O atalho

Para $n$ pequeno perto de $N$ opções:

$$
P \approx 1 - e^{-n^2/(2N)}
$$

E, para chegar a 50%:

$$
n \approx 1{,}18\sqrt{N}
$$

Com $N = 365$: $1{,}18 \cdot 19{,}1 \approx 22{,}5$ ✓. A coincidência aparece perto da **raiz** do número de opções, e não da metade dele.

> [!atencao] No meu dia é outra pergunta
>
> Para ter 50% de chance de alguém fazer aniversário no **seu** dia, são precisas 253 pessoas. Fixar o dia tira quase todos os pares da conta.

> [!sim] Por que isso importa para senhas
>
> Um resumo digital (hash) de 64 bits tem $1{,}8 \cdot 10^{19}$ valores. Parece seguro. Mas uma colisão qualquer aparece com uns $5 \cdot 10^{9}$ arquivos, a raiz. Por isso se usam 256 bits: a segurança contra colisão é de só **metade** dos bits.

> [!nao] Na vida real é ainda mais fácil
>
> Os nascimentos não se espalham por igual no ano. Qualquer desigualdade **aumenta** a chance de repetir.

## Treine

**1.** Cinco pessoas escolhem em segredo um número de 1 a 10. Chance de repetição?

> [!resposta] Ver a resposta
>
> $1 - \frac{10 \cdot 9 \cdot 8 \cdot 7 \cdot 6}{10^5} \approx 69{,}8\%$.

**2.** Quatro pessoas, mês do aniversário. Chance de repetir?

> [!resposta] Ver a resposta
>
> $1 - \frac{12 \cdot 11 \cdot 10 \cdot 9}{12^4} \approx 42{,}7\%$.

**3.** Em cupons com 1 milhão de códigos sorteados, com quantos já é provável repetir?

> [!resposta] Ver a resposta
>
> Uns $1{,}18 \cdot 1000 = 1180$.
