> [!definicao]
>
> O **Amazon FSx** oferece quatro sistemas de arquivos famosos como serviço: **Windows File Server**, **Lustre**, **NetApp ONTAP** e **OpenZFS**. A AWS cuida das máquinas, dos discos, das atualizações e das cópias. Você recebe um endereço e monta como sempre montou.

> [!analogia] A peça da mesma marca
>
> A batedeira da padaria quebrou uma peça. Na loja há uma **universal**, que serve em quase tudo, e há a **da marca**, feita para aquele modelo. A universal é a primeira opção. Mas, se a batedeira é industrial e a receita inteira depende dela, a peça da marca sai mais barata do que **trocar a cozinha**.

```animacao
peca-da-marca-aws
```

## Por que não o EFS?

O [EFS](/conceitos/efs-um-disco-para-varios-servidores) é a peça universal, e só fala com Linux. O FSx existe para três situações:

1. O programa é **Windows** e espera `\\servidor\pasta`, com usuários e grupos da empresa.
2. O trabalho lê **centenas de GB por segundo**, com mil processadores ao mesmo tempo.
3. A empresa já usa **NetApp ou ZFS**, com cópias, clones e rotinas que dependem deles.

## Os quatro, lado a lado

| | Windows | Lustre | ONTAP | OpenZFS |
| --- | --- | --- | --- | --- |
| Protocolo | SMB | próprio | NFS, SMB, iSCSI | NFS |
| Quem acessa | Windows, Linux, macOS | só Linux | todos | todos |
| Demora típica | menos de 1 ms | menos de 1 ms | menos de 1 ms | menos de 0,5 ms |
| Vazão por sistema, até | 12 a 20 GB/s | 1.000 GB/s | 72 a 80 GB/s | 10 a 21 GB/s |
| Tamanho máximo | 64 TiB | vários PB | dezenas de PB | 512 TiB |
| Lê e grava no S3 sozinho | não | **sim** | não | não |
| Entre empresa e nuvem | replicação do Windows | não | **SnapMirror, FlexCache** | não |

Os números são da página de comparação da AWS. Onde há dois, o maior vale para dados já em cache. Os quatro existem em São Paulo, com diferenças de versão e de desempenho entre regiões.

## FSx para Windows

É um Windows Server de arquivos de verdade. Ele entra no **Active Directory**, respeita as permissões NTFS que você já tem, e cada setor continua com a sua pasta. Aceita cópias de sombra, que são o "restaurar versão anterior" que o usuário usa sozinho, e cotas por pessoa. Existe em uma ou em duas zonas.

```text No computador do usuário
net use Z: \\amznfsxabcd1234.quitanda.local\share
```

Para migrar com as permissões intactas, use `robocopy /copyall` ou o [DataSync](/conceitos/copiar-arquivos-em-grande-volume-com-datasync).

## FSx para Lustre

Lustre é o sistema dos supercomputadores. Ele espalha cada arquivo por muitos servidores, e todos entregam ao mesmo tempo. O ponto forte na AWS é a **ligação com o S3**: a pasta mostra os objetos de um bucket como arquivos, busca o conteúdo na primeira leitura e devolve os resultados.

**Uma noite de treino**

```fluxo
S3 | guarda 50 TB de imagens, barato, o ano inteiro
FSx para Lustre | criado às 20h, ligado ao bucket
200 máquinas | leem na velocidade máxima
Resultado | volta para o S3
Às 6h | o Lustre é apagado; o S3 continua
```

Há dois tipos. O **scratch** é rascunho: mais barato, sem cópia dos dados. O **persistent** repõe servidor com defeito e mantém cópias. O mínimo é de 1,2 TB.

## FSx para NetApp ONTAP

Para quem tem um NetApp no datacenter. Replica com o **SnapMirror**, clona um volume de 10 TB em segundos sem gastar espaço e empurra o que esfriou para uma camada barata, sozinho. Atende Windows e Linux **na mesma pasta**, e também oferece disco por iSCSI. O mínimo é de 1 TiB de SSD por par de servidores.

É o mais completo dos quatro, e o que mais pede conhecimento. Sem ninguém que saiba NetApp, metade dele fica parada.

## FSx para OpenZFS

Para quem vem de ZFS ou de um servidor NFS em Linux. Tem a menor demora do grupo, fotografias instantâneas, clones e compressão. Começa em 64 GiB. É uma boa resposta para "o EFS ficou lento para mim, e o programa precisa de NFS".

## Criar

O comando é parecido para os quatro. Este é o de Lustre, para a sua conta:

```bash
aws fsx create-file-system --file-system-type LUSTRE \
  --storage-capacity 1200 --storage-type SSD \
  --subnet-ids subnet-0abc… --security-group-ids sg-0abc… \
  --lustre-configuration DeploymentType=SCRATCH_2 \
  --tags Key=Name,Value=quitanda-treino

# na máquina, depois de instalar o cliente Lustre
sudo mount -t lustre -o relatime,flock \
  fs-0abc….fsx.sa-east-1.amazonaws.com@tcp:/abcdef /treino
```

Ele não foi executado aqui: criar um cobra por hora, e um emulador não montaria nada. Leva alguns minutos para ficar pronto.

## O modelo de preço

Diferente do EFS, você paga pelo que **contrata**:

- capacidade de armazenamento, em GB por mês;
- **capacidade de vazão**, em MB/s, mesmo parada;
- cópias de segurança;
- em duas zonas, mais ou menos o dobro.

Os valores mudam por tipo e região, e a calculadora da AWS faz a soma. O ponto a guardar: um FSx esquecido cobra por inteiro. Diferente de uma [instância](/conceitos/ligar-parar-hibernar-e-encerrar-no-ec2), **não há botão de desligar**. Ou existe, ou foi apagado.

## Escolher

```ramos
O que você tem hoje?
Servidor de arquivos Windows e Active Directory -> FSx para Windows
NetApp no datacenter, ou Windows e Linux na mesma pasta -> FSx para ONTAP
ZFS, ou NFS que precisa de resposta muito rápida -> FSx para OpenZFS
Cálculo pesado, treino de modelo, dados no S3 -> FSx para Lustre
Nada disso, só quero uma pasta comum no Linux -> EFS
```

> [!nao] E o quinto, o File Gateway
>
> Houve um FSx File Gateway, para dar uma cópia rápida no escritório. Ele não aceita mais clientes novos. Para atender uma filial, veja o FlexCache do ONTAP ou o [Storage Gateway](/conceitos/tipos-de-storage-gateway).

> [!atencao] Uma zona por padrão
>
> Quase todos podem nascer em **uma** zona, e isso é mais barato. Se ela cair, o sistema fica fora do ar até voltar. Um servidor de arquivos de que a empresa inteira depende pede a versão em duas zonas, e essa escolha é feita **na criação**.
