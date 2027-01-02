> [!definicao]
>
> Uma **SCP** (*Service Control Policy*) é uma política pendurada na [organização](/conceitos/aws-organizations), em uma [OU](/conceitos/unidades-organizacionais-ous-na-aws) ou em uma conta. Ela diz o **máximo** que as identidades daquelas contas podem fazer. Nem o administrador nem o root da conta-membro passam por cima.

> [!analogia] A lei da cidade
>
> O dono da quitanda manda na quitanda: escolhe horário, preço, quem abre o caixa. Mas a **lei da cidade** proíbe vender fogos, e ele não tem como se autorizar. A lei também não lhe **dá** nada: ela não entrega o alvará, não contrata ninguém. Só diz até onde vai a liberdade dele.

```animacao
lei-da-cidade-aws
```

## Por que as permissões comuns não seguram

O administrador de uma conta pode tudo nela, inclusive **desligar o registro** do que fez. Uma política do IAM não o impede, porque ele pode trocá-la. A SCP mora **fora** do alcance dele, na conta de gestão.

## Permissão de verdade é interseção

**Para um pedido passar**

```fluxo
SCP da raiz | permite?
SCP de cada OU no caminho | permite?
SCP da própria conta | permite?
Política do IAM | permite?
Resultado | Só passa se todos disserem sim
```

Por isso, toda OU nasce com a **`FullAWSAccess`**, que permite tudo. Sem ela, a primeira linha já seria "não".

```json FullAWSAccess.json
{
  "Version": "2012-10-17",
  "Statement": [{ "Effect": "Allow", "Action": "*", "Resource": "*" }]
}
```

Ela não transforma ninguém em administrador. Só tira o teto daquele nível.

## Um teto em ação

```json nao-apague-o-registro.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "ORegistroFica",
    "Effect": "Deny",
    "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail"],
    "Resource": "*"
  }]
}
```

Um administrador total, com a `AdministratorAccess`, tenta três coisas. Usamos a [calculadora de decisões](/conceitos/como-a-aws-decide-permitir-ou-negar):

```bash
C="--scp FullAWSAccess.json --scp nao-apague-o-registro.json --identidade AdministratorAccess.json"
python3 decide.py cloudtrail:StopLogging "*" $C
python3 decide.py cloudtrail:LookupEvents "*" $C
python3 decide.py ec2:RunInstances "*" $C
```

```text saída
NEGADO     cloudtrail:StopLogging em *
           Deny explícito em nao-apague-o-registro.json (scp)
PERMITIDO  cloudtrail:LookupEvents em *
PERMITIDO  ec2:RunInstances em *
```

`LookupEvents` passou porque nenhuma frase fala dele. Para a AWS, as SCPs penduradas **no mesmo nível** se somam: uma permite, a outra nega o que precisa.

## Quem ela alcança

| Identidade | A SCP vale? |
| --- | --- |
| Usuários e papéis da conta-membro | Sim |
| Root da conta-membro | **Sim** |
| Papel do Identity Center na conta | Sim |
| Qualquer um na conta de **gestão** | **Não** |
| [Service-linked roles](/conceitos/service-linked-roles-e-papeis-de-servico-na-aws) | **Não** |
| Alguém de **fora** que usa uma política do seu bucket | Não. Para isso há a [RCP](/conceitos/resource-control-policies-rcps-na-aws) |

A última linha é a que mais engana. A SCP olha para **quem pede**, se for seu. Se o seu bucket está aberto para outra empresa, a SCP não tem opinião.

## Como aparece na tela

```text formato da mensagem na AWS
User: arn:aws:sts::210987654321:assumed-role/admin/ana is not authorized to perform:
cloudtrail:StopLogging on resource: arn:aws:cloudtrail:sa-east-1:210987654321:trail/quitanda
with an explicit deny in a service control policy
```

Em muitos serviços, o fim da frase já traz o **ARN da política**. Se em vez de `explicit deny` vier `because no service control policy allows`, alguém removeu a `FullAWSAccess` de um nível e esqueceu de pôr outra.

## Os números

| Limite | Valor (desde maio de 2026) |
| --- | --- |
| SCPs por raiz, OU ou conta | 10 |
| Tamanho de cada uma | 10.240 caracteres, **contando espaços** pela CLI |
| SCPs na organização | 10.000 |
| Mínimo por nível | 1 |

Textos antigos falam em 5 SCPs de 5.120 caracteres. Era assim até então. O serviço é gratuito.

## Para que serve, e para que não

- **Serve**: proibir regiões, proteger registros, impedir a conta de sair da organização, vetar tipos de máquina caros.
- **Não serve**: dar acesso a alguém, decidir quem lê qual tabela, corrigir o que já existe. Um bucket público criado ontem continua público.

> [!nao] Precisa do modo completo
>
> SCP só funciona em organização criada com todos os recursos (`ALL`). Com fatura consolidada apenas, o tipo de política nem pode ser ligado.

> [!atencao] Ela não avisa
>
> Ao pendurar uma SCP, ninguém recebe mensagem. As chamadas começam a falhar. Publique como código: pendurada primeiro em uma OU de ensaio, com a revisão de outra pessoa, e com horário.
