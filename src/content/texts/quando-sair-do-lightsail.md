> [!definicao]
>
> Sair do Lightsail é levar o servidor para o **EC2** ou para outro serviço da AWS, trocando preço fixo por **controle**. Faz sentido quando o plano impede alguma coisa que o negócio já precisa. Por ansiedade de crescer, não.

> [!analogia] O box do mercado municipal
>
> O box vem com luz, água e limpeza no aluguel. É ótimo até o dia em que você precisa de uma câmara fria: a tomada não aguenta e a parede não pode ser quebrada. Aí vale alugar um **galpão**. Lá você faz a obra que quiser, e também recebe a conta de luz.

```animacao
box-e-galpao-aws
```

## Os sinais

| O que você vê | O que significa |
| --- | --- |
| Processador colado na linha de base no gráfico | O fôlego acabou, e a máquina está limitada |
| Você cria a segunda máquina à mão toda sexta | Falta [escala automática](/conceitos/launch-template-no-auto-scaling) |
| O programa precisa de permissão para ler o S3 | No EC2 a máquina recebe um [papel](/conceitos/papeis-para-ec2-ecs-e-lambda), sem senha guardada |
| Uma regra da empresa exige rede privada | O Lightsail vive em uma rede própria, fora da sua VPC |
| A máquina cai, e ninguém a recria | Falta quem substitua instância doente |

Repare no que **não** está na lista: "o site cresceu". Se o plano de US$ 12 apertou, o de US$ 24 resolve em minutos. Tire um instantâneo, crie a máquina maior a partir dele e mude o IP estático de uma para a outra.

## O caminho para o EC2

**Do plano fixo à instância**

```fluxo
Instantâneo | uma cópia do disco, feita com a máquina parada para sair inteira
Exportar | o Lightsail entrega a cópia ao EC2
AMI e volume | a cópia vira um molde de máquina na sua conta
Instância nova | criada do molde, já com papel, rede e firewall
Teste | por um endereço provisório, sem mexer no domínio
Virada | o DNS aponta para a nova, e a antiga fica mais uns dias
```

```bash
aws lightsail create-instance-snapshot \
  --instance-name quitanda-site --instance-snapshot-name antes-da-mudanca

aws lightsail export-snapshot --source-snapshot-name antes-da-mudanca

aws lightsail get-export-snapshot-records \
  --query 'exportSnapshotRecords[].state'
```

Os comandos são para a sua conta. Quando o estado chega a `Succeeded`, o molde aparece em `aws ec2 describe-images --owners self`. Ele é uma [AMI](/conceitos/amis-da-aws) comum.

Baixe o **TTL** do DNS para 60 segundos no dia anterior. TTL é o tempo que os outros computadores guardam o endereço antigo. Com ele curto, a volta atrás também é rápida.

## O que deixa de vir pronto

| No Lightsail | No EC2 |
| --- | --- |
| Firewall com uma lista de portas | [Security group](/conceitos/security-groups-e-network-acls-na-aws), ligado a uma VPC |
| IP estático incluído | IPv4 público cobrado por hora |
| Cota de tráfego | 100 GB grátis por mês, depois por GB |
| Chave SSH guardada pelo navegador | [Session Manager](/conceitos/conectar-com-session-manager-no-ec2) ou a sua chave |
| Parar não economiza | Parar economiza a máquina, e o disco continua |

A conta do mês seguinte, com uma máquina de 4 GB, 80 GB de disco e 300 GB de saída:

```text Depois da mudança
EC2 t4g.medium         730 horas  US$     39,13
Disco EBS gp3              80 GB  US$     12,16
Endereço IPv4 público  730 horas  US$      3,65
Saída para a internet     200 GB  US$     30,00
-----------------------------------------------
Total do mês                      US$     84,94
```

O plano equivalente custava US$ 24. Você paga a diferença para ter o controle que faltava. Se nenhum item da tabela de sinais era seu, a mudança só encareceu. Preços de 1º de janeiro de 2027. O `t4g` usa processador ARM, e a máquina exportada é x86. Para esse desconto, a instalação precisa ser refeita, como conta o artigo sobre [Graviton](/conceitos/graviton).

## Sair aos pedaços

Não é preciso mudar tudo. O **VPC peering** do Lightsail liga a rede dele à VPC padrão da sua conta, na mesma região. A máquina pode ficar onde está e conversar com um banco no [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) por endereço privado. Muitas vezes o que pesava era o banco dividindo memória com o site.

```ramos
Para onde ir?
Quero a mesma máquina com mais controle -> EC2
O programa já está em contêiner -> ECS com Fargate
É só o front-end, arquivos prontos -> S3 com CloudFront, ou Amplify
Só o banco aperta -> RDS, e o site fica
```

> [!nao] Migrar é hora de arrumar
>
> O molde exportado leva junto as gambiarras de dois anos. Se você lembra como instalar tudo, monte a máquina nova do zero, com [user data](/conceitos/user-data-preparar-ao-ligar-no-ec2), e copie só os dados. Ela será a primeira que você consegue refazer.

> [!atencao] Apague o que ficou
>
> Instantâneo, disco e máquina antiga do Lightsail continuam na conta depois da virada. Marque uma data no calendário para apagá-los.
