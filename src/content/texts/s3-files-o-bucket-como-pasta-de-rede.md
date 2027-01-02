> [!definicao]
>
> O **S3 Files** mostra um bucket do S3 como uma **pasta de rede** no Linux. O programa abre, grava e renomeia arquivos como em um disco, e por baixo tudo continua sendo objeto do S3. Foi lançado em abril de 2026 e usa a tecnologia do [EFS](/conceitos/efs-um-disco-para-varios-servidores).

> [!analogia] A bancada e o depósito
>
> O marceneiro tem um **depósito** enorme no fundo e uma **bancada** na frente. As peças do dia ficam na bancada, à mão. Terminou, o ajudante **leva de volta** e anota. Peça parada há um mês sai da bancada. Ninguém leva o depósito inteiro para cima da mesa. E, se você trocar a etiqueta de uma prateleira inteira, o ajudante tem trabalho para a noite toda.

```animacao
bancada-e-deposito-aws
```

## O problema que ele resolve

O S3 só aceita arquivos **inteiros**, pelo nome. Muito programa antigo, ferramenta de ciência e script de shell só sabe abrir pasta. As saídas até aqui eram copiar tudo para um disco, trabalhar e copiar de volta, ou pagar por um EFS com os mesmos dados do bucket.

## Como funciona

**O caminho de um arquivo**

```fluxo
Abrir uma pasta | os nomes vêm do bucket; a primeira vez demora mais
Arquivo pequeno, até 128 KiB | é copiado para a camada rápida
Leitura grande, de 1 MiB ou mais | vem direto do S3
Gravação | vai para a camada rápida, e já está segura
60 segundos sem mexer | o arquivo é enviado ao bucket, como versão nova
30 dias sem ler | sai da camada rápida; o S3 continua com ele
```

Os 128 KiB e os 30 dias são configuráveis. O bucket precisa de [versionamento](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3) ligado. Quem grava no bucket **por fora**, pela API, também aparece na pasta, em geral em segundos.

## Montar

Para rodar na sua conta, seguindo o tutorial da AWS. O emulador deste guia não tem o serviço:

```bash
# 1. o sistema de arquivos, ligado ao bucket
aws s3files create-file-system --bucket arn:aws:s3:::quitanda-arquivos \
  --role-arn arn:aws:iam::123456789012:role/quitanda-s3files

# 2. uma porta de entrada em cada zona que você usa
aws s3files create-mount-target --file-system-id fs-0abc… --subnet-id subnet-0abc…

# 3. na máquina
sudo dnf install -y amazon-efs-utils
sudo mkdir -p /mnt/arquivos
sudo mount -t s3files fs-0abc…:/ /mnt/arquivos
```

São **dois papéis** diferentes, e trocar um pelo outro é o erro mais provável. O do passo 1 é do serviço, para ler e gravar no bucket. O outro é da máquina, para poder montar. O firewall é o mesmo do EFS: a porta 2049, aberta só para as suas máquinas.

Monta em EC2, ECS, EKS e Lambda, sempre Linux. O serviço estreou em 34 regiões. Confira se a sua está na lista antes de planejar.

## Um arquivo, dois caminhos

```bash
echo "banana 5,90" > /mnt/arquivos/precos.csv       # pela pasta
sleep 70
aws s3 cp s3://quitanda-arquivos/precos.csv -       # pelo S3
```

Sem o `sleep`, o segundo comando pode não achar o arquivo: a gravação espera **60 segundos de sossego** antes de subir. É de propósito. Um programa que grava linha a linha criaria uma versão por linha.

E se os dois lados mudarem o mesmo arquivo ao mesmo tempo? **O bucket vence.** Combine quem grava em cada pasta.

## Renomear é caro

O S3 não tem pastas nem renomear: tem nomes compridos. `mv projetos/alfa projetos/beta` termina na hora para você, e por trás cada objeto é copiado e apagado. Com um milhão de arquivos, são milhões de pedidos pagos, e as duas pastas aparecem no bucket enquanto isso.

Outros limites da documentação:

- sem *hard links* nem ACL do NFS;
- objetos em Glacier Flexible e Deep Archive não abrem: [restaure](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3) antes;
- nomes que não viram caminho, como `foto//a.jpg`, não aparecem;
- travas de arquivo são de cortesia, como no EFS.

## Parecidos, e diferentes

| | S3 Files | EFS | Mountpoint for S3 | s3fs |
| --- | --- | --- | --- | --- |
| Onde moram os dados | bucket | no EFS | bucket | bucket |
| Editar no meio do arquivo | sim | sim | não | sim, reenviando tudo |
| Várias máquinas gravando juntas | sim | sim | arquivos diferentes | arriscado |
| Custo extra | camada rápida e acessos | tudo no EFS | nenhum | nenhum |
| Quem mantém | AWS | AWS | AWS, código aberto | comunidade |

O **Mountpoint** é um programa gratuito para **ler** muito e gravar arquivos novos. Se você só lê, comece por ele.

```ramos
Qual escolher?
O código é meu -> Use a API do S3, sem pasta nenhuma
Programa pronto, dados já no S3 -> S3 Files
Só leitura de arquivos grandes -> Mountpoint
Dados que não precisam estar no S3 -> EFS
Banco de dados -> Nenhum destes: EBS
```

## Quanto custa

Três parcelas: o que está na **camada rápida**, por GB; as **leituras e gravações** nela; e o S3 de sempre, com os pedidos. Leituras grandes vêm do bucket e só pagam o pedido. Cada arquivo na camada conta no mínimo 10 KiB. Os valores ficam na página de preços do S3.

O gasto acompanha o que você **usa**, e não o tamanho do bucket. A surpresa vem de quem abre tudo: um antivírus ou um `grep -r` na raiz traz cada arquivo pequeno para a camada rápida, e ele fica lá 30 dias.

> [!atencao] A pasta tem dois donos
>
> Um `rm -r` na pasta montada apaga os objetos **do bucket**. O versionamento obrigatório ajuda, porque vira marca de exclusão. Mesmo assim, monte com um *access point* que limite a máquina à pasta dela, e como somente leitura onde ninguém precisa gravar.
