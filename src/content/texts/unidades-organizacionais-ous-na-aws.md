> [!definicao]
>
> Uma **unidade organizacional** (OU) é uma **pasta de contas** dentro do [Organizations](/conceitos/aws-organizations). Ela existe por um motivo: pendurar regras. O que se pendura em uma OU vale para todas as contas dela, e para as OUs que estiverem dentro.

> [!analogia] As prateleiras da despensa
>
> Na despensa da quitanda, a prateleira de cima é "manter seco", a do meio "manter frio", a de baixo "não empilhar". Ninguém organiza por **fornecedor**, porque o que importa é o **cuidado**. Mudou de prateleira, mudou o cuidado, na hora.

```animacao
prateleiras-da-despensa-aws
```

## Uma estrutura que envelhece bem

```arvore
Raiz  # regras que valem para todos
├── Seguranca
│   ├── quitanda-registros
│   └── quitanda-auditoria
├── Infraestrutura
│   └── quitanda-rede
├── Cargas
│   ├── Producao
│   │   ├── quitanda-loja-producao
│   │   └── quitanda-entregas-producao
│   └── Testes
│       ├── quitanda-loja-testes
│       └── quitanda-entregas-testes
├── Experimentos
│   └── quitanda-lab-ana
└── Suspensas  # contas a caminho do fechamento
```

| OU | A regra que a justifica |
| --- | --- |
| Seguranca | Ninguém apaga registro |
| Cargas/Producao | Só o pipeline muda coisas |
| Cargas/Testes | Mais livre, sem máquinas caras |
| Experimentos | Gasto máximo, nada ligado à rede da empresa |
| Suspensas | Tudo negado |

Repare que não existe a OU "Marketing" nem "Time da Ana". Times mudam de nome e de chefe todo ano. Regras, não.

## A herança

Cada conta recebe as políticas de **todo o caminho** até ela. Para um pedido passar, a SCP de **cada nível** precisa permitir:

```bash montar.sh
RAIZ=$(aws organizations list-roots --query 'Roots[0].Id' --output text)
nova_ou() { aws organizations create-organizational-unit --parent-id $1 --name $2 --query OrganizationalUnit.Id --output text; }
CARGAS=$(nova_ou $RAIZ Cargas)
PRODUCAO=$(nova_ou $CARGAS Producao)
TESTES=$(nova_ou $CARGAS Testes)
nova_ou $RAIZ Experimentos > /dev/null

P=$(aws organizations create-policy --name so-sao-paulo --type SERVICE_CONTROL_POLICY \
  --description "Trava de regiao" --content file://so-sao-paulo.json --query Policy.PolicySummary.Id --output text)
aws organizations attach-policy --policy-id $P --target-id $CARGAS
```

Um pequeno programa anda pela árvore e mostra o que está pendurado em cada nível:

```py arvore.py
import boto3

org = boto3.client("organizations")

def politicas(alvo):
    r = org.list_policies_for_target(TargetId=alvo, Filter="SERVICE_CONTROL_POLICY")
    return ", ".join(p["Name"] for p in r["Policies"])

def mostra(id_, nome, nivel=0):
    print("    " * nivel + f"{nome}  [{politicas(id_)}]")
    for ou in org.list_organizational_units_for_parent(ParentId=id_)["OrganizationalUnits"]:
        mostra(ou["Id"], ou["Name"], nivel + 1)

mostra(org.list_roots()["Roots"][0]["Id"], "Raiz")
```

```bash
bash montar.sh && python3 arvore.py
```

```text saída
Raiz  [FullAWSAccess]
    Cargas  [FullAWSAccess, so-sao-paulo]
        Producao  [FullAWSAccess]
        Testes  [FullAWSAccess]
    Experimentos  [FullAWSAccess]
```

`FullAWSAccess` aparece em todo nível: é a política inicial, que permite tudo. Ela fica ali para que **subtrair** seja possível. Remover a `FullAWSAccess` de uma OU sem pôr outra no lugar paralisa todas as contas dela. Aliás, a AWS exige pelo menos uma SCP em cada nível.

## Mover uma conta

```bash trecho
aws organizations move-account --account-id 210987654321 \
  --source-parent-id ou-testes --destination-parent-id ou-producao
```

As regras novas valem **imediatamente**, e as antigas somem. Antes de mover, responda: o que esta conta faz hoje que a OU de destino proíbe? O modo seguro é pendurar a SCP da OU nova **direto na conta**, por uma semana, e só então mover.

## Erros de desenho

| Erro | Consequência |
| --- | --- |
| Copiar o organograma | Toda reestruturação vira migração de contas |
| Quatro níveis de pastas | Ninguém sabe qual regra está valendo |
| Uma OU por conta | A pasta não serve para nada |
| Contas soltas na raiz | Recebem só as regras gerais |
| Produção e testes na mesma OU | A regra vira a mais frouxa das duas |

O limite são cinco níveis abaixo da raiz. Dois resolvem quase todo mundo.

## Uma OU para testar regras

Crie `Ensaio`, com uma conta vazia. Toda SCP nova passa por ela antes de subir. Uma regra errada na raiz para a empresa inteira em segundos. Uma regra errada em `Ensaio` é uma quarta-feira comum.

> [!nao] OU em condições
>
> Políticas de recurso podem citar uma OU com `aws:PrincipalOrgPaths`: "este bucket aceita leitura de qualquer conta de Produção". A conta que entrar na pasta amanhã já está incluída.

> [!atencao] Suspensas não é lixeira
>
> Uma conta fechada ainda aparece na lista por até 90 dias, período em que dá para reabri-la. Mova antes para uma OU com tudo negado, espere uns dias para ver quem reclama, e só então feche.
