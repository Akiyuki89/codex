> [!definicao]
>
> Com dez contas, cada uma com a sua rede, surgem perguntas: como elas conversam? Por onde saem para a internet? Quem garante que os endereços não se repetem? A resposta comum é uma **conta de rede**, dona do que é compartilhado, com as outras penduradas nela.

> [!analogia] A rodoviária
>
> Ligar dez cidades duas a duas pede **45 estradas**. Com uma **rodoviária** no meio, são dez. Todo ônibus passa por lá, e é lá que fica a catraca, a fiscalização e o painel de horários. Se a rodoviária fecha, ninguém viaja. Por isso ela tem mais de uma plataforma.

```animacao
rodoviaria-de-contas-aws
```

## O desenho

```arvore
conta-de-rede/
├── transit-gateway/ # a rodoviária, emprestada às outras contas
├── vpc-de-saida/ # os NAT gateways, um por zona
├── vpc-de-inspecao/ # opcional: firewall
├── vpc-de-endpoints/ # opcional: portas privadas para os serviços
├── faixas-de-endereco/ # o IPAM, que entrega pedaços sem repetir
└── dns-privado/ # os nomes internos
```

Cada conta de sistema cria a própria VPC, com a faixa que recebeu, e a liga ao [Transit Gateway](/conceitos/aws-transit-gateway). O empréstimo entre contas é feito pelo [RAM](/conceitos/compartilhar-recursos-com-aws-ram).

## A conta, com os preços de São Paulo

Cada ligação ao Transit Gateway é cobrada por hora, e cada GB que passa também. Compare dez VPCs, cada uma com NAT em três zonas, com a saída única:

```py saida.py
HORAS = 730
NAT, NAT_GB, TGW, TGW_GB = 0.093, 0.093, 0.09, 0.02      # São Paulo, janeiro de 2027

def separado(vpcs, zonas, gb):
    return vpcs * zonas * NAT * HORAS + gb * NAT_GB

def central(vpcs, zonas, gb):
    return (vpcs + 1) * TGW * HORAS + zonas * NAT * HORAS + gb * (NAT_GB + TGW_GB)

print(f"{'VPCs':>5}{'zonas':>7}{'GB/mês':>9}{'separado':>11}{'central':>10}")
for v, z, gb in ((3, 1, 500), (3, 3, 500), (10, 3, 2000), (10, 1, 2000), (30, 3, 5000)):
    print(f"{v:>5}{z:>7}{gb:>9}{separado(v, z, gb):>11.0f}{central(v, z, gb):>10.0f}")
```

```text dólares por mês
 VPCs  zonas   GB/mês   separado   central
    3      1      500        250       387
    3      3      500        658       523
   10      3     2000       2223      1152
   10      1     2000        865      1017
   30      3     5000       6575      2805
```

Em São Paulo, a hora da ligação custa quase o mesmo que a do NAT. A economia vem de trocar **três** NATs por VPC por **uma** ligação. Com um NAT só por VPC, o centro sai mais caro. Os exemplos em inglês usam outros preços, e não valem aqui.

Há um caso em que o Transit Gateway já existe por outro motivo: as contas precisam conversar. Aí a ligação já está paga, e a saída central fica vantajosa bem antes.

## Três jeitos de ligar

```ramos
Quanto as contas precisam conversar?
Duas ou três VPCs, e poucas conversas -> VPC Peering, sem custo por hora
Muitas contas, todas com todas, ou com a sede -> Transit Gateway
Um serviço precisa ser chamado, e mais nada -> PrivateLink ou VPC Lattice
Times que não querem cuidar de rede -> sub-rede compartilhada pela conta de rede
```

O terceiro costuma ser melhor do que parece. Se a conta de relatórios precisa só da API de pedidos, ligar as duas **redes** inteiras é dar a chave da casa para quem veio entregar uma carta.

## Quem enxerga quem

Estar na rodoviária não quer dizer poder ir a qualquer lugar. O Transit Gateway tem **tabelas de rotas** próprias:

| De \ Para | Produção | Testes | Saída | Sede |
|---|---|---|---|---|
| Produção | sim | **não** | sim | sim |
| Testes | **não** | sim | sim | não |

Crie uma tabela para produção e outra para testes. A separação fica na rede, e não na boa vontade de quem escreve as regras de firewall.

## Os endereços

Duas redes com a mesma faixa não se ligam. É o problema mais caro de consertar, e aparece na compra de outra empresa. Entregue faixas por um lugar central, desde a primeira conta. A conta está em [planejar os endereços](/conceitos/planejar-os-enderecos-na-aws).

## O que pode dar errado

- **Resposta pelo caminho errado.** A ida passa pelo firewall de uma zona, e a volta, pelo de outra. Ele não reconhece a conversa e derruba. Existe um modo (*appliance mode*) na ligação da VPC de inspeção para isso.
- **Ponto único.** Uma mudança errada na tabela central derruba todos. Toda mudança passa por revisão, e fora do horário de pico.
- **Conta que cresce em silêncio.** Um backup diário de 3 TB entre contas paga cada GB. Para o S3, use o *gateway endpoint*, que é gratuito e não passa por ali.

> [!atencao] Rede central cedo demais
>
> Com duas contas e um time, a rodoviária é um prédio vazio com segurança na porta. Comece separado, com **faixas que não se repetem**. Ligar depois é uma tarde de trabalho; trocar os endereços depois é um semestre.
