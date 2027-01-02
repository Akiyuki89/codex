> [!definicao]
>
> **AWS Transform MGN** (antes *Application Migration Service*, renomeado em junho de 2026) leva um servidor inteiro para o EC2: sistema, programas, configurações e dados. Ele copia o **disco**, e não os arquivos. Por isso não precisa saber o que há dentro.

> [!analogia] A parede de azulejos
>
> Refazer uma parede pintada à mão num prédio novo. Em vez de chamar o artista, fotografa-se **cada azulejo** e cola-se uma cópia na mesma posição. Ninguém precisa entender o desenho. E se pintarem um azulejo de novo no original, troca-se só aquele na cópia.

```animacao
azulejo-por-azulejo-aws
```

## Como é por dentro

**Do servidor da loja à cópia**

```fluxo
Agente instalado no servidor | lê os discos abaixo do sistema de arquivos
Porta TCP 1500, cifrada | vai direto ao servidor de replicação
Servidor de replicação, t3.small | numa sub-rede de preparação, na sua VPC
Discos EBS baratos | um para cada disco de origem
Snapshots | o estado de minutos atrás, sempre pronto
Máquina de teste ou definitiva | criada só quando você pedir
```

Primeiro vem a cópia completa. Depois, só os blocos que mudam, com atraso de segundos quando a rede ajuda.

## Antes de instalar

| Exigência | Detalhe |
| --- | --- |
| Saída do servidor | TCP **443** para os endereços da AWS e TCP **1500** para a sub-rede de preparação |
| Sub-rede de preparação | Só dela, com saída para a internet ou endpoints |
| Permissão | Credenciais temporárias, com a política de instalação do agente, e nada além dela |
| Sistema | Linux ou Windows da lista suportada. Há instalador para Windows antigo |
| Disco livre | Alguns GB na origem |
| VMware | Há um modo **sem agente**, pelo vCenter |

A porta 1500 é fixa e é a mais esquecida no firewall da empresa.

## Cabe no link?

Antes de começar, faça as duas contas: quanto demora a primeira cópia, e se o link acompanha as mudanças do dia:

```py cabe.py
def analisa(nome, disco_gb, muda_gb_dia, link_mbps, uso=0.5):
    gb_dia = link_mbps * uso / 8 * 86400 / 1000      # só metade do link, para não parar a loja
    sobra = gb_dia - muda_gb_dia
    if sobra <= 0:
        return f"{nome}: muda {muda_gb_dia} GB por dia, e cabem {gb_dia:.0f}. Nunca alcança"
    return f"{nome}: primeira cópia em {disco_gb / sobra:.1f} dias".replace(".", ",")

print(analisa("estoque, 200 GB", 200, 5, 100))
print(analisa("arquivos, 4 TB ", 4000, 40, 100))
print(analisa("banco, 800 GB  ", 800, 120, 20))
```

```bash
python3 cabe.py
```

```text saída
estoque, 200 GB: primeira cópia em 0,4 dias
arquivos, 4 TB : primeira cópia em 8,0 dias
banco, 800 GB  : muda 120 GB por dia, e cabem 108. Nunca alcança
```

No terceiro caso, o servidor muda mais rápido que o link leva. Aumente o link, mova a rotina que regrava tudo à noite, ou use outro método para o banco.

Há compressão no caminho, que costuma ajudar. Planeje sem contar com ela.

## Instalar o agente

O console monta o comando com a sua região e a credencial temporária. No Linux, tem esta cara. É da documentação, e só funciona com uma conta real:

```bash
wget -O aws-replication-installer-init \
  https://aws-application-migration-service-sa-east-1.s3.sa-east-1.amazonaws.com/latest/linux/aws-replication-installer-init
chmod +x aws-replication-installer-init
sudo ./aws-replication-installer-init --region sa-east-1
```

Ele lista os discos, pergunta quais copiar e começa. O servidor aparece no painel como **Not ready**, e vira **Ready for testing** quando a primeira cópia termina. Se a rede cair, ele retoma; depois de uma queda, confere os blocos de novo, o que leva tempo.

## Ajustes que valem

- **Limite de banda**: sem ele, a primeira cópia ocupa o link inteiro e a loja sente.
- **Endereço privado**: com [VPN](/conceitos/aws-site-to-site-vpn) ou Direct Connect, a replicação não precisa da internet.
- **Tamanho da máquina**: o serviço sugere um parecido com o de origem. Se a origem sobra, **corrija** para o uso real.
- **Cifra**: ligue a criptografia dos discos desde o começo.

## Quanto custa

O MGN não cobra pelas primeiras 2.160 horas de cada servidor, que são 90 dias, contadas da instalação do agente. Depois, cobra por hora; veja o valor na página do serviço. Desde o primeiro dia você paga o que ele **cria**: o servidor de replicação, os discos e os snapshots. Dez servidores esquecidos replicando são uma fatura de verdade.

```ramos
É a ferramenta certa?
Servidor que ninguém sabe reinstalar -> Sim
Vinte servidores e um prazo -> Sim
Um site PHP com banco -> Não. Copiar arquivos e banco é mais limpo
Banco grande que não pode parar -> DMS ou réplica nativa
Programa que roda em contêiner -> Não. Publique a imagem na AWS
Container ou VM de outra nuvem -> Funciona também. O agente não sabe de onde veio
```

> [!nao] Copia o bom e o ruim
>
> Junto vão o antivírus vencido, as contas de quem saiu da empresa e a tarefa agendada que ninguém conhece. Depois de estabilizar, planeje a troca por uma máquina limpa.

> [!atencao] O agente fica com credencial
>
> Crie um usuário só para a instalação, com credencial temporária, e apague-o no mesmo dia. O agente não precisa mais dela para replicar. Chave de administrador num servidor antigo é convite.
