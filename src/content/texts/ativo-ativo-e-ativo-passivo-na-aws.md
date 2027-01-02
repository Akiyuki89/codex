> [!definicao]
>
> Em **ativo-passivo**, um lugar atende os clientes e o outro fica pronto para assumir. Em **ativo-ativo**, os dois atendem ao mesmo tempo. Os "lugares" podem ser servidores, zonas ou regiões inteiras.

> [!analogia] As duas escadas rolantes
>
> No shopping, com uma escada rolante ligada e outra parada, se a primeira quebra alguém precisa achar a **chave** da segunda. Com as duas ligadas, as pessoas já se espalham, e a quebra de uma quase não se nota. Mas só se cada uma andar **pela metade**. Se as duas já iam lotadas, a que sobrou não leva todo mundo.

```animacao
duas-escadas-rolantes-aws
```

## Lado a lado

| | Ativo-passivo | Ativo-ativo |
|---|---|---|
| Quem atende | um | os dois |
| Quando um cai | alguém (ou um alarme) troca | o tráfego desvia sozinho |
| Tempo de volta | minutos | segundos |
| Dinheiro parado | o lado que espera | a folga nos dois lados |
| Dados | um lado grava: sem briga | os dois gravam: briga possível |
| Surpresa típica | o lado passivo não funciona | os dois lados estavam acima de 50% |

## A conta da folga

Ativo-ativo não sai de graça. Se você tem N lugares e quer perder um sem sofrer, os que sobram precisam dar conta de **tudo**:

```py folga.py
print("lugares  uso máximo de cada um  quanto se compra a mais")
for n in (2, 3, 4, 6):
    print(f"{n:7}  {100 * (n - 1) / n:20.0f}%  {100 * n / (n - 1) - 100:22.0f}%")
```

O resultado:

```text saída
lugares  uso máximo de cada um  quanto se compra a mais
      2                    50%                     100%
      3                    67%                      50%
      4                    75%                      33%
      6                    83%                      20%
```

Com dois lugares, cada um só pode andar pela metade, e você paga o dobro. Com três, usa dois terços e paga 50% a mais. É por isso que **três zonas** custam menos que duas para a mesma segurança. O raciocínio completo está em [estabilidade estática](/conceitos/estabilidade-estatica-na-aws).

## Entre zonas: quase sempre ativo-ativo

Dentro de uma região, as [zonas](/conceitos/zonas-de-disponibilidade-na-aws) ficam perto, a poucos milissegundos. O balanceador espalha os pedidos, os servidores não guardam nada, e o banco grava em um lugar com a reserva ao lado. Você já faz ativo-ativo sem dar esse nome.

## Entre regiões: o problema são as gravações

Ler nos dois lados é tranquilo. Gravar nos dois abre uma briga:

**A última cesta vendida duas vezes**

```fluxo
10h00,000 | São Paulo lê o estoque: 1
10h00,050 | Virgínia lê o estoque: 1
10h00,100 | São Paulo vende e grava 0
10h00,120 | Virgínia vende e grava 0
10h00,900 | as cópias se encontram: o estoque é 0, e há dois donos
```

Três saídas, da mais usada para a mais cara:

1. **Um lado grava por assunto.** Clientes do Sul gravam em São Paulo, e os do Norte, na outra. Cada pedido tem uma casa.
2. **Dados que não brigam.** Em vez de mudar o saldo, acrescente uma linha: "vendeu 1". Duas linhas convivem.
3. **Gravação síncrona.** O banco combina com o outro lado antes de responder. Cada gravação fica mais lenta.

## Como o tráfego se divide

O [Route 53](/conceitos/politicas-de-roteamento-na-aws) decide para onde cada pessoa vai:

| Regra | Serve para |
|---|---|
| *Failover* | ativo-passivo: B só aparece se A reprovar no teste de saúde |
| *Latency* | ativo-ativo: cada um vai para a região mais rápida |
| *Weighted* | mandar 1% para o lado novo e ir aumentando |

O [Global Accelerator](/conceitos/aws-global-accelerator) faz parecido sem depender do DNS guardado no aparelho das pessoas.

## Qual escolher

```ramos
Duas regiões, e agora?
Ninguém pediu por escrito menos de 15 minutos parado -> ativo-passivo, ou nem isso
O sistema quase só lê (catálogo, notícias) -> ativo-ativo sai barato
Clientes em continentes diferentes reclamam de lentidão -> ativo-ativo, com uma casa por cliente
Estoque, saldo, assento marcado -> ativo-passivo para gravar, leitura nos dois
```

> [!atencao] O passivo que apodrece
>
> O lado que espera recebe as atualizações "quando der tempo". Seis meses depois, falta um segredo, uma tabela e três versões do programa. Mande um pouco de tráfego de verdade para ele todo dia, 1% que seja. Um lado que atende clientes avisa no mesmo dia em que quebra.
