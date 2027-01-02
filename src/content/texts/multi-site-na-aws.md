> [!definicao]
>
> Em **Multi-Site**, também chamado de *active/active*, duas ou mais regiões atendem clientes ao mesmo tempo, cada uma em **tamanho suficiente para todos**. Quando uma para, não se "liga a reserva": apenas se deixa de mandar gente para o lado doente.

> [!analogia] As duas farmácias abertas
>
> A rede tem duas farmácias no bairro, as duas abertas a noite inteira, com remédio e farmacêutico. Faltou luz em uma? A placa manda para a outra, a três quadras. Nenhum cliente esperou alguém chegar com a chave. Em troca, a rede paga dois aluguéis e precisa **combinar** o estoque o tempo todo.

```animacao
duas-farmacias-abertas-aws
```

## A mudança de verbo

Nas outras estratégias, o desastre pede uma sequência: promover, crescer, trocar. Aqui o verbo é **esvaziar**:

**Esvaziar a Virgínia**

```fluxo
Perceber | os erros sobem em um lado só
Fechar a torneira | o Route 53 ou o Global Accelerator para de mandar gente
Esperar | os pedidos em andamento terminam
Seguir | São Paulo já tinha folga para o dobro
```

É a mesma manobra do [zonal shift](/conceitos/sair-de-uma-az-com-zonal-shift-na-aws), em tamanho maior. Como ela não quebra nada, dá para fazer **toda semana**, e quem faz toda semana não tem medo dela.

## O que o programa precisa saber fazer

1. **Não guardar nada no servidor.** Sessão e carrinho moram no banco.
2. **Aceitar o mesmo pedido duas vezes** sem cobrar duas: cada pedido leva [um número próprio](/conceitos/idempotencia-em-funcoes-na-lambda).
3. **Conviver com leitura atrasada.** A pessoa grava em São Paulo, a próxima tela vem da Virgínia, e o pedido ainda não chegou lá.
4. **Ter dono para cada dado que briga**, como estoque e saldo.

O terceiro item é o que mais aparece para o cliente. Uma simulação com a cópia levando em média 0,8 segundo, e a pessoa recarregando a tela depois de um tempo:

```py sumiu.py
import random
random.seed(2)

def some(espera, gruda, n=100000):
    ruins = 0
    for _ in range(n):
        mesma = gruda or random.random() < .5            # caiu na mesma região?
        if not mesma and random.expovariate(1 / 0.8) > espera: ruins += 1
    return 100 * ruins / n

print("recarrega após   qualquer região   sempre a mesma")
for e in (0.5, 1, 2, 5):
    print(f"{e:12} s   {some(e, False):13.1f}%   {some(e, True):13.1f}%")
```

```text simulação: "cadê o meu pedido?"
recarrega após   qualquer região   sempre a mesma
         0.5 s            26.9%             0.0%
           1 s            14.2%             0.0%
           2 s             4.1%             0.0%
           5 s             0.1%             0.0%
```

Por isso cada cliente deve **grudar** em uma região enquanto ela estiver bem. Roteamento por latência costuma fazer isso naturalmente, e um cookie resolve o resto.

## Onde guardar os dados

| Banco | Grava nas duas? | Perde algo? | O preço |
|---|---|---|---|
| [DynamoDB, tabela global](/conceitos/tabelas-globais-no-dynamodb) | sim | o que não atravessou; em briga, vale a última gravação | escrita paga em cada região |
| DynamoDB global, consistência forte | sim | não | três regiões, escrita mais lenta |
| [Aurora DSQL](/conceitos/aurora-dsql) | sim | não | espera o outro lado ao confirmar |
| [Aurora Global](/conceitos/aurora-global-database) | não: uma grava | cerca de 1 segundo | o outro lado lê; gravar atravessa o oceano |
| S3 com replicação nos dois sentidos | sim | o que não atravessou | dobro do armazenamento |

Antes de escolher um modo síncrono, confira na documentação se **São Paulo** está na lista de regiões dele. Nem sempre está.

## Quanto custa

Os dois lados em tamanho cheio. Esta é a conta do **segundo** lado:

```text um mês, com preços de São Paulo
banco, duas zonas                                         730 horas  US$    200,75
RDS, disco gp3 Multi-AZ                                      100 GB  US$     43,80
6 cópias                                            2.190 vCPU-hora  US$    121,98
Fargate, memória (ARM)                                4.380 GB-hora  US$     26,81
Application Load Balancer, ligado                         730 horas  US$     24,82
nos dois sentidos                                            120 GB  US$     16,56
S3 Standard, guardar                                         200 GB  US$      8,10
ECR, imagens                                                   5 GB  US$      0,50
Route 53, opção extra da verificação (HTTPS, 10 s)       2 recursos  US$      2,00
CloudWatch Logs, receber                                      15 GB  US$     13,50
----------------------------------------------------------------------------------
Total do mês                                                         US$    458,82
```

E falta a parte que não vem na fatura: as horas de programação para os quatro itens de cima, e todo teste feito em dobro.

## Quem precisa disto

```ramos
Vale ter duas regiões atendendo?
Uma hora parada custa mais que um ano da segunda região -> sim
Os clientes estão em dois continentes -> sim, e a velocidade paga parte da conta
Os dados não podem sair do país -> cuidado: a AWS tem uma região comercial no Brasil
Ninguém testou a restauração do backup ainda -> não; comece por lá
```

> [!atencao] As duas caíram juntas
>
> A publicação das 16h foi para as duas regiões em paralelo, com o mesmo defeito. Ter dois lugares só protege de causas **diferentes**. Publique em um lado, espere meia hora olhando os erros, e então no outro. Vale também para mudança de configuração, de DNS e de permissão.
