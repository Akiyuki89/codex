> [!definicao]
>
> O **Amazon EFS** (*Elastic File System*) é uma **pasta de rede** gerenciada, para Linux. Dez servidores, tarefas do [Fargate](/conceitos/containers-sem-servidor-aws-fargate) ou funções Lambda abrem a mesma pasta, em zonas diferentes, e um vê o arquivo que o outro gravou.

> [!analogia] A geladeira do escritório
>
> Cada um podia ter um frigobar na mesa, mas aí o bolo da Ana fica com a Ana. A **geladeira do corredor** é de todos: quem põe, quem tira e quem só olha usam a mesma porta. Ela exige combinados, como pôr **nome no pote**. E, se você anda até ela para pegar cada uva, o dia acaba no corredor.

```animacao
geladeira-do-escritorio-aws
```

## Quando o EBS não serve

Um volume [EBS](/conceitos/tipos-de-volume-do-ebs) pertence a uma máquina. A quitanda passou a ter dois servidores atrás de um balanceador. O cliente envia a foto, ela cai no servidor A, e a próxima visita vai para o B, que não a tem. É aí que entra a pasta comum.

(Para fotos em um sistema novo, o [S3](/conceitos/amazon-s3) é melhor e mais barato. O EFS brilha com **programa pronto** que só sabe gravar em pasta, como o [WordPress](/conceitos/wordpress-na-aws-ec2-rds-e-efs).)

## As peças

```arvore
efs/quitanda-arquivos
├── porta-em-sa-east-1a # mount target: um endereço na sub-rede da zona A
├── porta-em-sa-east-1b # outro, na zona B
└── pontos-de-acesso
    ├── /fotos # entra sempre como usuário 1000
    └── /notas # outra equipe, outra pasta
```

- **Mount target**: a porta de entrada, uma por zona. A máquina usa a da própria zona.
- **Access point**: uma entrada que prende quem chega a uma pasta e a um usuário do Linux.

## Criar

```bash criar.sh
EFS=$(aws efs create-file-system --encrypted --throughput-mode elastic \
  --tags Key=Name,Value=quitanda-arquivos --query FileSystemId --output text)

# o firewall da porta: só as máquinas da aplicação, só na 2049
SG=$(aws ec2 create-security-group --group-name quitanda-efs --vpc-id $VPC \
  --description "NFS para a aplicacao" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id $SG --protocol tcp --port 2049 \
  --source-group $SG_DAS_MAQUINAS --query 'SecurityGroupRules[0].[IpProtocol,FromPort]' --output text

# uma porta por zona: repita para cada sub-rede
aws efs create-mount-target --file-system-id $EFS --subnet-id $SUBREDE \
  --security-groups $SG --query AvailabilityZoneName --output text

aws efs create-access-point --file-system-id $EFS --posix-user Uid=1000,Gid=1000 \
  --root-directory 'Path=/fotos,CreationInfo={OwnerUid=1000,OwnerGid=1000,Permissions=750}' \
  --query '[RootDirectory.Path,LifeCycleState]' --output text
```

```text saída
tcp	2049
sa-east-1a
/fotos	available
```

(De um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): a resposta tem a forma certa, e nenhuma pasta existe por trás.)

## Montar na máquina

Para rodar na sua instância:

```bash
sudo dnf install -y amazon-efs-utils
sudo mkdir -p /arquivos
sudo mount -t efs -o tls,iam,accesspoint=fsap-0abc… fs-0abc…:/ /arquivos
```

E no `/etc/fstab`, para voltar sozinho ao ligar:

```text /etc/fstab
fs-0abc…:/  /arquivos  efs  _netdev,nofail,tls,iam,accesspoint=fsap-0abc…  0 0
```

- `tls` cifra o caminho. Sem ele, os arquivos andam abertos dentro da rede.
- `iam` faz a máquina se apresentar com o [papel](/conceitos/papeis-para-ec2-ecs-e-lambda) dela. Aí uma política do EFS decide quem monta e quem só lê.
- `_netdev` espera a rede subir antes de montar.

No ECS, a pasta entra na definição da tarefa, sem instalar nada. Na Lambda, ela aparece em `/mnt/…`, e a função precisa estar [na VPC](/conceitos/lambda-dentro-da-vpc).

## Não montou

```ramos
O que aparece?
Fica parado e depois "Connection timed out" -> O firewall do mount target não aceita a 2049 vinda da máquina
"Failed to resolve" o nome fs-… -> A VPC está sem DNS, ou não há mount target na zona
"access denied by server" -> A política do EFS ou o papel da máquina não permitem
Montou, mas "Permission denied" ao gravar -> O usuário do Linux não é dono da pasta: use um access point
```

O primeiro é, de longe, o mais comum.

## Combinados da geladeira

**Dois gravando o mesmo arquivo.** O EFS tem trava de arquivo, mas ela é **de cortesia**: só funciona se os dois programas pedirem. Programa que não pede sobrescreve o outro.

**Quando o outro enxerga?** O que foi gravado aparece para quem **abrir o arquivo depois** de ele ser fechado. Quem já estava com ele aberto pode ver o conteúdo antigo por um instante.

**SQLite, PostgreSQL e MySQL em cima do EFS: não.** Bancos esperam um disco só deles, com resposta muito rápida.

## Devagar com arquivo pequeno

Cada abrir, gravar e fechar é uma ida e volta pela rede. Um `npm install` ou um `git clone` com 40 mil arquivinhos, que leva segundos no EBS, pode levar **minutos** aqui.

```text A conta da distância (estimativa)
40.000 arquivos × 3 idas e voltas × 1 ms = 120 segundos, um de cada vez
```

O que ajuda: copiar em paralelo, mandar um `tar` em vez de milhares de arquivos, deixar o **código** no disco da máquina e só os **arquivos dos clientes** no EFS.

## Quanto custa

```text 100 GB guardados por um mês, tudo na classe comum
EFS Standard  100 GB  US$     57,00
-----------------------------------
Total do mês          US$     57,00
```

```text Os mesmos 100 GB em um disco gp3
Disco EBS gp3  100 GB  US$     15,20
------------------------------------
Total do mês           US$     15,20
```

Preços de São Paulo em 1º de janeiro de 2027. No modo elástico, soma-se a leitura e a gravação por GB, com valor na página de preços do EFS. A diferença assusta, e tem explicação: o EFS guarda em três zonas e cobra só o que existe; o disco é cobrado inteiro, cheio ou vazio, e cada servidor teria o seu. A [classe de acesso raro](/conceitos/classes-e-modos-de-desempenho-do-efs) derruba a maior parte dessa conta.

> [!atencao] Apagou, apagou para todos
>
> Um `rm -rf` em um servidor some com a pasta nos dez. Não há lixeira. Ligue a cópia automática do [AWS Backup](/conceitos/aws-backup) (pelo console ela já vem ligada; pela linha de comando, é preciso pedir com `--backup`).
