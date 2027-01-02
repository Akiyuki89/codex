> [!definicao]
>
> **Estimar** é fazer a conta da fatura antes de ela existir. Ninguém acerta os centavos. O objetivo é saber se a ideia custa US$ 50, US$ 500 ou US$ 5.000 por mês, e **de qual palpite** isso depende.

> [!analogia] O orçamento da festa
>
> "Quanto custa a festa?" A Jandira não chuta. Ela pergunta: **quantas pessoas**? Cinco salgados cada uma, três copos, um pedaço de bolo. Aí faz três contas: se vier pouca gente, se vier todo mundo e se cada um trouxer um amigo. O valor do salgado ela sabe. O que ela **não** sabe é quantos amigos vêm. É isso que ela vai perguntar hoje.

```animacao
orcamento-da-festa-aws
```

## De pessoas a dólares

Ideia: um aplicativo em que os produtores mandam fotos da colheita, e os clientes olham.

**Uma escada de quatro degraus**

```fluxo
Pessoas | 20 mil clientes por mês, 300 produtores
Ações | cada cliente abre 8 vezes e vê 15 fotos; cada produtor manda 40 fotos
Quantidades | 2,4 milhões de fotos vistas; 12 mil fotos novas
Dólares | quantidade vezes preço
```

Escreva as suposições **uma por linha**. Quem revisar vai discordar de um número, e não da conta inteira.

```py estimar.py
clientes, visitas, fotos_vistas = 20_000, 8, 15
produtores, fotos_novas = 300, 40
kb_foto, kb_original = 180, 3_000
chamadas = clientes * visitas * 5 + produtores * fotos_novas * 3

q = {"cf-gb": clientes * visitas * fotos_vistas * kb_foto / 1e6,
     "cf-req": clientes * visitas * (fotos_vistas + 10),
     "s3-gb": produtores * fotos_novas * 12 * kb_original / 1e6,       # depois de um ano juntando
     "lambda-gbs-arm": chamadas * .08 * .25 + produtores * fotos_novas * 2 * 1,
     "api-http": chamadas, "dynamo-leitura": chamadas * 2, "dynamo-escrita": produtores * fotos_novas * 2,
     "logs-gb": chamadas * 400 / 1e9}
print(" ".join(f"{k}={v:.3f}" for k, v in q.items()))
```

```text o mês, depois de um ano no ar
CloudFront, entrega na América do Sul              432 GB  US$     47,52
CloudFront, pedidos HTTPS               4.000.000 pedidos  US$      8,80
S3 Standard, guardar                               432 GB  US$     17,50
Lambda, tempo (ARM)                           40.720 GB-s  US$      0,54
API Gateway HTTP                         836.000 chamadas  US$      1,33
DynamoDB, leituras                     1.672.000 leituras  US$      0,31
DynamoDB, escritas                        24.000 escritas  US$      0,02
CloudWatch Logs, receber                          0,33 GB  US$      0,30
------------------------------------------------------------------------
Total do mês                                               US$     76,32
```

Quase tudo é foto saindo pelo CloudFront. A computação, que costuma dominar a conversa, é menos de US$ 2. E a cota gratuita de 1 TB do CloudFront zeraria boa parte; aqui ela ficou de fora de propósito. Estimativa se faz **sem** desconto.

## Dê uma faixa

Cada palpite tem uma incerteza. Em vez de somar os piores casos, sorteie milhares de meses possíveis:

```py faixa.py
import random
random.seed(3)
def entre(minimo, provavel, maximo): return random.triangular(minimo, maximo, provavel)

def mes(**fixo):
    p = {"clientes": entre(5_000, 20_000, 60_000), "visitas": entre(4, 8, 15),
         "fotos": entre(8, 15, 40), "kb": entre(120, 180, 600)} | fixo
    saida = p["clientes"] * p["visitas"] * p["fotos"] * p["kb"] / 1e6
    return saida * .11 + p["clientes"] * p["visitas"] * (p["fotos"] + 10) * .0000022 + 20

def pontos(**f):
    v = sorted(mes(**f) for _ in range(20_000)); return v[2_000], v[10_000], v[18_000]

b, m, a = pontos()
print(f"8 em cada 10 meses ficam entre US$ {b:.0f} e US$ {a:.0f}; o do meio é US$ {m:.0f}\n")
print("se eu descobrisse o valor exato de…   a faixa viraria")
for nome, v in (("clientes", 28_000), ("visitas", 9), ("fotos", 21), ("kb", 300)):
    b2, _, a2 = pontos(**{nome: v}); print(f"  {nome:34} {b2:4.0f} a {a2:4.0f}   ({100 * (1 - (a2 - b2) / (a - b)):.0f}% menor)")
```

```text simulação com 20 mil meses sorteados
8 em cada 10 meses ficam entre US$ 82 e US$ 390; o do meio é US$ 177

se eu descobrisse o valor exato de…   a faixa viraria
  clientes                            104 a  353   (19% menor)
  visitas                              90 a  384   (5% menor)
  fotos                                92 a  373   (9% menor)
  kb                                   93 a  374   (9% menor)
```

O palpite que mais pesa é o número de clientes, e esse ninguém sabe ainda. Depois vêm, empatados, quantas fotos cada um vê e o **tamanho da foto**. O último se descobre em uma tarde: comprima dez fotos reais e meça. É assim que uma estimativa diz onde trabalhar.

## Perguntas que pegam o esquecido

1. E o que **circula**? Saída, NAT, entre zonas, outra região.
2. E o que **acumula**? Arquivo, log, cópia de segurança. Faça a conta do mês 1 e do mês 24.
3. E o que custa **parado**? Banco, NAT, balanceador, endpoint.
4. E os **outros ambientes**? Teste e homologação costumam somar metade da produção.
5. E o **pico**? O máximo do mês é dez vezes a média?
6. E o que **não é AWS**? Domínio, monitoramento, suporte, imposto.
7. E o **tempo de gente** para manter?

A sétima costuma ser maior que as outras seis juntas.

## As calculadoras

| | Pública, em calculator.aws | No console |
|---|---|---|
| Precisa de conta | não | sim |
| Preço usado | de tabela | de tabela ou **com os seus descontos** |
| Parte de | zero | zero ou do seu uso atual |
| Serve para | proposta, estudo | "e se eu mudar isto na conta que já tenho?" |
| Custo | gratuita | a estimativa da fatura inteira cobra US$ 2 depois da quinta no mês |

O link da calculadora pública pode ser aberto por quem o receber. Não escreva o nome do cliente nela.

Os preços também estão em uma API. Para uma planilha própria:

```bash
aws pricing get-products --service-code AmazonEC2 --region us-east-1 \
  --filters Type=TERM_MATCH,Field=regionCode,Value=sa-east-1 \
            Type=TERM_MATCH,Field=instanceType,Value=m7g.large
```

Ela atende em poucas regiões, e por isso o comando pergunta à Virgínia o preço de São Paulo. Foi conferido com a definição da API, e não executado.

## Depois de pronto

Guarde a estimativa. No terceiro mês, compare linha por linha com a fatura. O erro vai estar quase sempre no mesmo lugar, e a próxima estimativa nasce melhor.

> [!atencao] O preço do exemplo era outro
>
> O artigo dizia "US$ 20 por mês", e a conta veio US$ 38. O exemplo usava a **Virgínia**. São Paulo custa mais em quase tudo, e a diferença muda por serviço. Troque a região **antes** de olhar qualquer número, e desconfie de preço sem data.
