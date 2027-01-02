> [!definicao]
>
> Uma **AMI** (*Amazon Machine Image*) é o **molde** de uma instância: o sistema operacional, os programas instalados e a descrição dos discos. Toda instância nasce de uma AMI. Da mesma AMI nascem mil máquinas iguais.

> [!analogia] O kit da barraca
>
> A primeira barraca de feira foi montada tábua por tábua. Para abrir a segunda, a Jandira fez um **kit**: lona, caixotes, balança regulada e tabela de preços, tudo dentro de um baú. Quem recebe o baú monta a barraca em dez minutos, **igual** à original. O baú não leva o dinheiro do caixa nem as frutas do dia.

```animacao
kit-da-barraca-aws
```

## O que há dentro

```arvore
ami-quitanda
├── snapshot # cópia do disco: Linux, Nginx, o programa
├── block-device-mapping # quantos discos e de que tamanho
├── arquitetura # arm64 ou x86_64
└── permissões # quem pode usar: só você, contas escolhidas ou todos
```

O molde quase não ocupa nada além dos [instantâneos](/conceitos/snapshots-do-ebs). São eles que você paga.

## De onde vêm

| Origem | Quando |
| --- | --- |
| AWS e fabricantes (Amazon Linux, Ubuntu, Windows) | O ponto de partida comum |
| Marketplace | Programas pagos já instalados |
| Comunidade | Evite. Qualquer pessoa publica ali |
| Sua | Quando a instalação demora ou precisa ser idêntica |

Há um golpe conhecido: alguém publica uma AMI com nome parecido com o de uma oficial e espera quem busca só pelo nome. Filtre sempre pelo **dono**, com `--owners amazon`. Em contas de empresa, o recurso **Allowed AMIs** bloqueia os donos fora de uma lista, e tem um modo só de auditoria para testar antes.

## Não copie o número da internet

O número (`ami-0abc…`) muda em cada região e a cada atualização. A AWS publica o mais novo em um endereço fixo:

```bash
aws ssm get-parameters-by-path --path /aws/service/ami-amazon-linux-latest \
  --query 'Parameters[?contains(Name,`al2023-ami-kernel-default`)].[Name,Value]' --output text
```

```text saída
/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64	ami-0ce4f1126caa48782
/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64	ami-0cc5bea3879210a2b
```

O Amazon Linux 2023 tem manutenção até 30 de junho de 2029. O antigo Amazon Linux 2 saiu de suporte em 30 de junho de 2026: máquina que ainda o usa precisa de plano de troca.

## Criar a sua

```bash criar-ami.sh
ID=$(aws ec2 describe-instances --filters Name=tag:Name,Values=quitanda-web \
  --query 'Reservations[0].Instances[0].InstanceId' --output text)

AMI=$(aws ec2 create-image --instance-id $ID --name quitanda-web-2027-01-02 \
  --description "Nginx e catalogo" --query ImageId --output text)

aws ec2 wait image-available --image-ids $AMI
aws ec2 describe-images --owners self \
  --query 'Images[].{nome:Name,estado:State,discos:length(BlockDeviceMappings)}' --output table
```

```text saída
----------------------------------------------------
|                  DescribeImages                  |
+--------+-------------+---------------------------+
| discos |   estado    |           nome            |
+--------+-------------+---------------------------+
|  1     |  available  |  quitanda-web-2027-01-02  |
+--------+-------------+---------------------------+
```

As saídas desta página vêm de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na AWS, a espera leva alguns minutos.

O `create-image` **reinicia a máquina** para copiar o disco quieto. Com `--no-reboot` ela segue no ar, e um arquivo gravado naquele instante pode sair pela metade.

Antes de criar, limpe o que não pode ir no baú: chaves, senhas, histórico do terminal, registros. Tudo que está no disco vai para o molde.

## Levar para outra região

```bash copiar.sh
ORIGEM=$(aws ec2 describe-images --owners self --query 'Images[0].ImageId' --output text)
NOVA=$(aws ec2 copy-image --region us-east-1 --source-region sa-east-1 \
  --source-image-id $ORIGEM --name quitanda-web-2027-01-02 --query ImageId --output text)
[ "$ORIGEM" != "$NOVA" ] && echo "o mesmo molde, outro número na outra região"
```

```text saída
o mesmo molde, outro número na outra região
```

Um modelo escrito para São Paulo, com o número fixo, não funciona na Virgínia. Guarde o número em um [parâmetro](/conceitos/parameter-store-na-aws) por região.

## O custo que fica para trás

Dez versões de 20 GB, guardadas "por via das dúvidas":

```text Conta do mês
Snapshot do EBS  200 GB  US$     13,60
--------------------------------------
Total do mês             US$     13,60
```

O valor real costuma ser menor, porque cada instantâneo guarda só o que mudou em relação ao anterior. O ponto é outro: eles não somem sozinhos. Ao desfazer uma AMI, peça para levar os instantâneos junto, com `aws ec2 deregister-image --image-id … --delete-associated-snapshots`.

## Molde pronto ou receita?

```ramos
Quanto demora para a máquina ficar pronta?
Menos de um minuto de instalação -> User data, sem AMI própria
Vários minutos, e a escala é automática -> AMI com tudo instalado
Instalação pronta, configuração por ambiente -> AMI mais um user data curto
```

> [!nao] Aposentar sem quebrar
>
> `aws ec2 enable-image-deprecation` marca uma data de validade. Depois dela, a AMI some das buscas, e quem já a usa continua funcionando. Bom para avisar o time antes de apagar.

> [!atencao] Molde velho traz falha velha
>
> Uma AMI de um ano atrás tem um ano de correções faltando. Refaça todo mês, de preferência com o [Image Builder](/conceitos/imagens-prontas-com-ec2-image-builder).
