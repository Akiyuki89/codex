> [!definicao]
>
> O **instance store** é um disco NVMe que fica **dentro** do servidor físico onde a sua instância roda. Como não passa pela rede, é muito rápido. E, como pertence ao servidor, e não a você, some quando a instância **para** ou é encerrada.

> [!analogia] Escrito na areia
>
> Na praia, dá para fazer a conta da compra **riscando a areia** com um graveto: está ali na mão, é instantâneo e não custa nada. Você pode levantar e sentar de novo, e a conta continua. Mas, quando a **maré sobe**, não sobra nem a marca. Quem precisa do total anota no papel antes.

```animacao
escrito-na-areia-aws
```

## Quem tem

Nem toda instância. Procure a letra **d** no nome (`m8gd`, `c7gd`, `r8gd`) ou as famílias feitas para disco (`i8g`, `i7ie`):

```bash
aws ec2 describe-instance-types --output table \
  --instance-types c7g.large c7gd.large m8gd.xlarge i8g.large \
  --query 'sort_by(InstanceTypes,&InstanceType)[].{tipo:InstanceType,
    vCPU:VCpuInfo.DefaultVCpus,disco_local_GB:InstanceStorageInfo.TotalSizeInGB}'
```

```text saída
-------------------------------------------
|          DescribeInstanceTypes          |
+-----------------+---------------+-------+
| disco_local_GB  |     tipo      | vCPU  |
+-----------------+---------------+-------+
|  None           |  c7g.large    |  2    |
|  118            |  c7gd.large   |  2    |
|  468            |  i8g.large    |  2    |
|  237            |  m8gd.xlarge  |  4    |
+-----------------+---------------+-------+
```

A `c7g.large` não tem; a `c7gd.large`, com um **d** a mais, tem 118 GB. É a descrição oficial dos tipos, lida por um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Não há linha de disco na fatura: ele está no preço da hora, que é maior que o da irmã sem disco.

## Quando os dados somem

| O que aconteceu | Os dados |
| --- | --- |
| Reiniciar (*reboot*) | ficam |
| **Parar** (*stop*) | **somem** |
| Hibernar | somem |
| Encerrar | somem |
| `sudo shutdown -h now` dentro da máquina | somem |
| Trocar o tipo da instância | somem |
| Criar uma imagem (AMI) | não vão junto |
| Defeito no disco do servidor | somem |

A surpresa está nas linhas 2 e 5. Alguém desliga a máquina à noite para economizar, e de manhã o disco está **novo**. Não é defeito nem há recuperação: a AWS apaga as chaves que cifravam cada bloco.

## Para que serve

- **Cache** que dá para refazer: páginas, miniaturas, índice copiado do S3.
- **Rascunho**: ordenar um arquivo de 200 GB, compilar, converter vídeo.
- **Arquivo temporário do banco**: as tabelas de trabalho do PostgreSQL, e não as suas.
- **Dado com cópia em outras máquinas**: Cassandra, Kafka e buscas que guardam três cópias em servidores diferentes.
- **Nós de contêiner**: as imagens e camadas do Docker.

```ramos
Se este disco sumir agora, o que acontece?
Nada, o programa refaz sozinho -> Instance store é ideal
Fica lento por alguns minutos -> Serve, com um plano para aquecer
Perdemos pedidos -> EBS, e pare de considerar este
```

## Preparar ao ligar

O disco vem **sem formato** a cada partida. O [user data](/conceitos/user-data-preparar-ao-ligar-no-ec2) roda só no primeiro ligar. Por isso, ponha a preparação em um serviço do sistema:

```bash preparar-rascunho.sh
#!/bin/bash
# roda a cada partida, pelo systemd
set -euo pipefail
DISCO=$(lsblk -dno PATH,MODEL | awk '/Instance Storage/{print $1; exit}')
[ -n "$DISCO" ] || { echo "esta máquina não tem disco local"; exit 0; }

blkid "$DISCO" >/dev/null || mkfs.xfs "$DISCO"     # só formata se estiver vazio
mkdir -p /rascunho
mountpoint -q /rascunho || mount -o noatime "$DISCO" /rascunho
chown quitanda: /rascunho
```

A busca pelo modelo `Instance Storage` evita o acidente feio: formatar o EBS por engano, porque os nomes `nvme0n1` e `nvme1n1` **trocam** de uma partida para outra. O roteiro foi conferido só na escrita; rode antes em uma máquina de teste.

## Junto com o EBS

O desenho comum usa os dois:

**Uma máquina que converte vídeos**

```fluxo
Fila | entrega o endereço do vídeo no S3
Disco local | baixa, converte e grava o resultado, muito rápido
S3 | recebe o vídeo pronto
Fila | só agora a mensagem é apagada
```

Se a máquina sumir no meio, a mensagem volta para a fila, e outra começa de novo. É por isso que disco local combina com [instâncias spot](/conceitos/instancias-spot-na-aws), que a AWS pode tomar de volta com dois minutos de aviso.

## Dá para mudar depois?

Não. Os discos locais são ligados **no nascimento** da instância. Não se acrescenta, não se aumenta, não se solta para ligar em outra, e não há snapshot. Precisa de mais? Outra máquina.

> [!nao] E no Fargate e na Lambda?
>
> A ideia é a mesma. O disco de uma tarefa do [Fargate](/conceitos/containers-sem-servidor-aws-fargate) e o `/tmp` da [Lambda](/conceitos/limites-que-aparecem-em-producao-na-aws) são rascunho: acabou a tarefa, acabou o arquivo.

> [!atencao] O banco que foi parar ali
>
> Alguém notou que o disco "de graça" era dez vezes mais rápido e moveu os dados do banco. Funcionou por oito meses, até uma manutenção. Se você herdou uma máquina com **d** no nome, rode `df -h` e veja o que mora no disco local, antes de qualquer `stop`.
