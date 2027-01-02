> [!definicao]
>
> [Peering](/conceitos/vpc-peering) é uma ligação **direta** entre duas redes. [Transit Gateway](/conceitos/aws-transit-gateway) é um **centro** ao qual todas se ligam. A escolha depende de quantas redes existem, de quanto dado passa e de quem mais precisa entrar na conversa.

> [!analogia] Lata com barbante ou central telefônica
>
> Três amigos no quintal se falam com latas e barbante. Cada par tem o seu fio, não custa nada, e o som é ótimo. Quando a rua inteira quis participar, havia barbante em toda parte, e ninguém sabia qual fio era de quem. Puseram uma central. Tem mensalidade, mas cada casa tem **um** fio.

```animacao
lata-com-barbante-aws
```

## Frente a frente

| | VPC peering | Transit Gateway |
| --- | --- | --- |
| Ligações para 10 redes | 45 | 10 |
| Rotas para escrever | Em cada rede, uma por vizinha | Em cada rede, uma só |
| Preço por hora | Zero | US$ 0,09 por ligação |
| Preço por GB | Zero na mesma zona; US$ 0,01 por sentido entre zonas | US$ 0,02, mais o entre zonas quando houver |
| VPN e Direct Connect compartilhados | Não | Sim |
| Passa por um terceiro | Não | Sim, se o painel deixar |
| Inspeção num ponto só | Não | Sim |
| Atraso | O menor possível | Um pouco maior, por ter uma parada a mais |
| Maior pacote | 9.001 bytes | 8.500 bytes |
| Citar o security group do outro lado | Sim, na mesma região | Sim, se ligado nos dois lados |

Nenhum dos dois aceita redes com faixas de endereços repetidas.

## Onde a balança vira

Dinheiro é metade da história. A conta abaixo usa os preços de São Paulo em 1º de janeiro de 2027. No peering, supõe que todo o tráfego cruza zonas, que é o pior caso dele:

```py comparar.py
HORA, GB_TGW, GB_AZ = 0.09, 0.02, 0.01
print("redes  ligações      1 TB por mês         50 TB por mês")
print("       pcx  tgw    peering     tgw      peering     tgw")
for n in (2, 3, 5, 10, 20):
    linhas = []
    for gb in (1_000, 50_000):
        linhas += [gb * GB_AZ * 2, n * 730 * HORA + gb * GB_TGW]
    print(f"{n:>5}  {n*(n-1)//2:>3}  {n:>3}  " + "  ".join(f"{v:>8,.0f}" for v in linhas).replace(",", "."))
```

```bash
python3 comparar.py
```

```text saída
redes  ligações      1 TB por mês         50 TB por mês
       pcx  tgw    peering     tgw      peering     tgw
    2    1    2        20       151     1.000     1.131
    3    3    3        20       217     1.000     1.197
    5   10    5        20       348     1.000     1.328
   10   45   10        20       677     1.000     1.657
   20  190   20        20     1.334     1.000     2.314
```

Em dinheiro, o peering **sempre** ganha. O que o centro vende é outra coisa: dez ligações em vez de quarenta e cinco, uma rota em vez de nove por rede, um lugar só para auditar. Pagar US$ 660 por mês por isso é caro para três redes e barato para um time que gastaria dias por mês com planilhas de rota.

```ramos
Como decidir?
2 a 4 redes, todas suas -> Peering
Uma VPN ou Direct Connect que serve a várias redes -> Transit Gateway
5 redes ou mais, ou uma conta nova por mês -> Transit Gateway
Uma empresa de fora precisa de um serviço seu -> Nenhum dos dois. PrivateLink
Os times querem falar serviço com serviço, e não rede com rede -> VPC Lattice
Redes com faixas repetidas -> PrivateLink ou VPC Lattice
```

## Os dois juntos

O desenho mais comum em empresa grande é misto:

**Centro para todos, atalho para um par**

```fluxo
Trinta redes ligadas ao Transit Gateway
O par "pedidos" e "análises" troca 60 TB por mês | US$ 1.200 só de tráfego pelo centro
Um peering entre as duas
A rota do peering é mais específica e vence | o resto continua pelo centro
```

O atalho funciona porque a [rota mais específica ganha](/conceitos/tabelas-de-rotas-na-aws). No centro, a linha é `10.0.0.0/8`. No peering, `10.30.0.0/16`. Na mesma zona, esses 60 TB passam a custar zero.

## Trocar depois

Dá para sair do peering para o centro sem parar nada, uma rede por vez:

1. Crie o centro e ligue as duas redes a ele. Nada muda ainda.
2. Escreva no painel e nas tabelas a rota larga pelo centro. O peering continua vencendo.
3. Apague a rota específica do peering, **nos dois lados, um logo depois do outro**.
4. Confira com os [Flow Logs](/conceitos/vpc-flow-logs), espere uma semana, e apague o peering.

Conexões abertas costumam continuar, já que os endereços não mudam. Mesmo assim, escolha um horário calmo.

## E antes disso, a pergunta maior

Muita gente liga redes porque separou demais. Duas VPCs na mesma conta, para dois sistemas do mesmo time, podiam ser uma só com security groups bem escritos. Ligação nenhuma é mais barata que as duas.

> [!nao] E uma VPC compartilhada?
>
> Com o [RAM](/conceitos/compartilhar-recursos-com-aws-ram), uma conta dona da rede empresta sub-redes a outras contas. Cada time cuida dos seus servidores, e não há o que ligar. Para muitas empresas médias, é o desenho que dispensa os dois.

> [!atencao] Rede é cara de mudar
>
> Começar com peering e trocar com seis redes é tranquilo. O que não tem volta barata é a faixa de endereços repetida. Antes de escolher a ligação, garanta que cada rede tenha a sua.
