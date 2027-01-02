> [!definicao]
>
> A pergunta "qual é mais barato?" não tem uma resposta. Tem uma **tabela**, e a coluna é o volume. Aqui está a mesma API pequena em seis montagens, com os preços de São Paulo.

> [!analogia] Lavar um milhão de pratos
>
> Para dez pratos por dia, a Jandira paga **por prato** para a vizinha. Para mil por dia, contrata uma pessoa. Para dez mil, compra a **máquina industrial**, cara até desligada. Cada escolha está certa em uma faixa. O erro é comprar a máquina para dez pratos, ou pagar por prato a dez mil.

```animacao
lavar-um-milhao-de-pratos-aws
```

## As suposições

Mude estes números e a tabela muda. Eles são o coração da conta:

- cada pedido leva **100 ms** e devolve 5 KB;
- na Lambda, 256 MB em ARM;
- nos servidores, meio processador ARM atende **100 pedidos por segundo**. É suposição: meça o seu programa;
- uma t4g.small, com dois processadores, faz o trabalho de duas dessas cópias;
- o pico é **cinco vezes** a média, e há sempre ao menos duas cópias, em zonas diferentes;
- banco, logs e saída para a internet ficam **fora**, porque são iguais nas seis.

## A conta

```py milhao.py
import math
HORAS = 730
def copias(n): return max(2, math.ceil(n / (HORAS * 3600) * 5 / 100))     # pico de 5x, 100 por segundo cada
def funcao(n): return n * .0000002 + n * .1 * .25 * .0000133334
def alb(n):                                                                # paga a maior medida: aqui, GB ou conexões
    lcu = max(n * 5e-6 / HORAS, n / (HORAS * 3600) / 25)
    return HORAS * (.034 + lcu * .011) + 2 * HORAS * .005                  # e dois endereços IPv4

MONTAGENS = {
    "Lambda com URL própria":     funcao,
    "Lambda + API HTTP":          lambda n: funcao(n) + n * .00000159,
    "Lambda + API REST":          lambda n: funcao(n) + n * .00000425,
    "Lambda + balanceador":       lambda n: funcao(n) + alb(n),
    "Fargate ARM + balanceador":  lambda n: alb(n) + copias(n) * HORAS * (.5 * .0557 + 1 * .00612),
    "EC2 t4g.small + balanceador": lambda n: alb(n) + max(2, math.ceil(copias(n) / 2)) * (HORAS * .0268 + 20 * .152)}

volumes = (1e6, 10e6, 100e6, 1e9)
print(f"{'pedidos por mês':29}{'1 mi':>8}{'10 mi':>8}{'100 mi':>9}{'1 bi':>9}")
for nome, f in MONTAGENS.items():
    print(f"{nome:29}" + "".join(f"{f(n):{l}.{2 if f(n) < 10 else 0}f}" for n, l in zip(volumes, (8, 8, 9, 9))))
```

```text US$ por mês
pedidos por mês                  1 mi   10 mi   100 mi     1 bi
Lambda com URL própria           0.53    5.33       53      533
Lambda + API HTTP                2.12      21      212     2123
Lambda + API REST                4.78      48      478     4783
Lambda + balanceador               33      39       98      688
Fargate ARM + balanceador          82      83       94      650
EC2 t4g.small + balanceador        77      79       90      380
```

Lendo por coluna:

- **1 milhão**: menos de US$ 3 com a Lambda e a API HTTP, contra mais de US$ 70 com o balanceador e duas máquinas paradas esperando.
- **10 milhões**: a Lambda ainda ganha, com qualquer porta.
- **100 milhões**: virou. As máquinas custam menos da metade da Lambda com API.
- **1 bilhão**: a Lambda com API HTTP custa mais de cinco vezes o EC2.

A primeira linha é a surpresa: com a **URL própria**, sem porta paga, a Lambda ainda briga com as máquinas em um bilhão. Em troca, ela não tem domínio seu, limite por cliente nem filtro na frente, a não ser que você ponha um CloudFront.

Em volumes altos, o preço da API cai por faixas. A tabela usa sempre a primeira.

A Lambda tem cota gratuita permanente de 1 milhão de chamadas por mês, que zera quase toda a primeira coluna. Ela ficou de fora da conta.

## A porta custa mais que a casa

Na coluna de 100 milhões:

```text só a Lambda, e depois só a porta
Lambda, chamadas     100.000.000 chamadas  US$     20,00
Lambda, tempo (ARM)        2.500.000 GB-s  US$     33,33

API Gateway HTTP  100.000.000 chamadas  US$    159,00
API Gateway REST  100.000.000 chamadas  US$    425,00
```

A API REST cobra oito vezes o preço do programa que ela chama. Se você não usa as funções dela, como chave por cliente e validação, a [API HTTP](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway) custa menos da metade.

## O que muda o ponto de virada

```py virada.py
import math
def copias(n, ms): return max(2, math.ceil(n / 2628000 * 5 / (100 * 100 / ms)))
def lam(n, ms, mb): return n * (.0000002 + .00000159 + ms / 1000 * mb / 1024 * .0000133334)
def far(n, ms): return 34.12 + n / 2628000 / 25 * 730 * .011 + copias(n, ms) * 730 * (.5 * .0557 + .00612)

print("duração   memória   o Fargate passa a ganhar em")
for ms, mb in ((20, 128), (100, 256), (100, 1024), (500, 512), (2000, 1024)):
    n = next(n for n in range(200_000, 200_000_000, 100_000) if far(n, ms) < lam(n, ms, mb))
    print(f"{ms:5} ms   {mb:5} MB   {n / 1e6:5.1f} milhões por mês")
```

```text Lambda com API HTTP contra Fargate com balanceador
duração   memória   o Fargate passa a ganhar em
   20 ms     128 MB    49.3 milhões por mês
  100 ms     256 MB    41.9 milhões por mês
  100 ms    1024 MB    27.9 milhões por mês
  500 ms     512 MB    16.8 milhões por mês
 2000 ms    1024 MB     3.0 milhões por mês
```

Pedido rápido empurra a virada para longe. Pedido lento puxa para perto. A conta supôs que o servidor também trabalha o tempo todo. Se o pedido só **espera** outro serviço, a virada chega ainda antes: a Lambda cobra a espera, e um servidor atende outros enquanto isso.

E há o **formato**. Dez milhões de pedidos espalhados no mês são uma coisa. Dez milhões em duas horas de uma promoção são outra: aí a Lambda ganha mesmo com volume alto, porque máquina para o pico ficaria parada o resto do mês.

## O que a tabela não mostra

| Fora da conta | Pesa a favor de |
|---|---|
| Atualizar, escalar e vigiar máquina | Lambda e Fargate |
| Primeira chamada mais lenta | máquina ligada |
| Plano de um ano | Fargate e EC2 ganham de 20% a 40%; a Lambda, 10% |
| Horas de engenharia | o que o time **já sabe** operar |

Com 10 milhões de pedidos, a diferença entre a melhor e a pior linha é de uns US$ 80, coisa de duas horas de trabalho. Nesse tamanho, escolha pelo que dá menos serviço. Com 1 bilhão, escolha pela conta.

```ramos
Por onde começar?
Não sei o volume, ou é irregular -> Lambda com API HTTP
Passa de 50 milhões por mês, constante -> Fargate com balanceador
Passa disso, e o time cuida bem de servidores -> EC2 com plano, ou EKS
Só um parceiro chama, com pouca coisa -> Lambda com URL própria e IAM
```

> [!atencao] Comparou só o programa
>
> "Em cem milhões de pedidos, a Lambda custa US$ 53!" O time apresentou o número e esqueceu a API na frente, que custa três vezes mais. Compare sempre a **montagem completa**, da porta ao banco, e com a mesma carga.
