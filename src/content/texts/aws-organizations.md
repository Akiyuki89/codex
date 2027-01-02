> [!definicao]
>
> **AWS Organizations** junta várias contas da AWS em um conjunto, com **uma conta de gestão** no topo. Ela paga a fatura de todas, cria contas novas e impõe regras que nenhuma delas consegue desligar. O serviço não custa nada.

> [!analogia] O condomínio de lojas
>
> Cada loja da galeria tem a própria porta, o próprio caixa e os próprios funcionários. O **condomínio** recebe uma conta de luz só e reparte. Ele define o que vale para todas: horário, extintor, nada de fogueira. O síndico não vende pão. O trabalho dele é cuidar do prédio.

```animacao
galeria-de-lojas-aws
```

## As peças

| Peça | O que é |
| --- | --- |
| **Conta de gestão** | A que criou a organização. Paga e manda |
| **Conta-membro** | Qualquer outra, criada ali ou convidada |
| **Raiz** | O topo da árvore |
| **[OU](/conceitos/unidades-organizacionais-ous-na-aws)** | Uma pasta de contas |
| **Política** | Uma regra pendurada na raiz, em uma OU ou em uma conta |
| **Administrador delegado** | Uma conta-membro que cuida de um serviço por todas |

## Criar a primeira

```bash
aws organizations create-organization --feature-set ALL --query Organization.FeatureSet --output text
RAIZ=$(aws organizations list-roots --query 'Roots[0].Id' --output text)
OU=$(aws organizations create-organizational-unit --parent-id $RAIZ --name Cargas \
  --query OrganizationalUnit.Id --output text)
aws organizations create-account --account-name quitanda-producao --email aws+producao@quitanda.com.br \
  --query CreateAccountStatus.State --output text
CONTA=$(aws organizations list-accounts --query "Accounts[?Name=='quitanda-producao'].Id" --output text)
aws organizations move-account --account-id $CONTA --source-parent-id $RAIZ --destination-parent-id $OU
aws organizations list-accounts --query 'Accounts[].[Name,Status]' --output table
```

```text saída
ALL
SUCCEEDED
---------------------------------
|         ListAccounts          |
+--------------------+----------+
|  master            |  ACTIVE  |
|  quitanda-producao |  ACTIVE  |
+--------------------+----------+
```

No [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), a conta nasce na hora. Na AWS, o estado volta `IN_PROGRESS`, e a criação leva alguns minutos.

`--feature-set ALL` liga tudo. A alternativa, `CONSOLIDATED_BILLING`, só junta as faturas e **não** permite SCPs. Não há motivo para escolhê-la hoje.

## O que se ganha

- **Uma fatura.** E o preço por volume é calculado sobre a soma. Dez contas com 60 TB no S3 cada uma pagam como uma com 600 TB.
- **Descontos divididos.** Um [Savings Plan](/conceitos/pagar-pelo-uso-na-aws) comprado em uma conta cobre a sobra nas outras.
- **Regras que ninguém desliga.** [SCPs](/conceitos/o-que-e-uma-scp), [RCPs](/conceitos/resource-control-policies-rcps-na-aws) e [políticas declarativas](/conceitos/politicas-declarativas-na-aws).
- **Segurança de uma vez.** CloudTrail, GuardDuty, Config e Security Hub ligados em todas, inclusive nas que ainda não existem.
- **Um login.** O [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center) usa a organização como mapa.

## A conta de gestão é sagrada

SCPs **não** valem para ela. Um programa invadido ali tem a empresa inteira na mão. Por isso:

**O que fica em cada lugar**

```fluxo
Conta de gestão | Organização, fatura, e mais nada
Conta de segurança | Administradora delegada do GuardDuty, Security Hub, Config
Conta de registros | Recebe os logs de todas
Contas de trabalho | Onde os sistemas rodam
```

Delegar é um comando, e tira gente da conta de gestão:

```bash
aws organizations enable-aws-service-access --service-principal guardduty.amazonaws.com
aws organizations register-delegated-administrator --service-principal guardduty.amazonaws.com \
  --account-id $CONTA_DE_SEGURANCA
```

## O root das contas-membro

Uma conta criada por Organizations nasce **sem senha de root**. Antes, cada uma virava um root a proteger. Hoje a organização controla isso de um lugar só:

```bash
aws iam enable-organizations-root-credentials-management
aws iam enable-organizations-root-sessions
```

O primeiro comando permite apagar o root que sobrou nas contas e impede a recuperação da senha. O segundo abre sessões de **15 minutos**, para **uma** tarefa, como destravar um bucket cuja política trancou todo mundo.

## Limites

| Item | Valor inicial |
| --- | --- |
| Contas na organização | 10, às vezes menos em organização nova. Sobe a pedido |
| Níveis de OU abaixo da raiz | 5 |
| Contas criadas ao mesmo tempo | 5 |
| Fechar contas em 30 dias | 20% das contas ou 250, o que for maior, até 1.000 |

## Antes de criar

- Uma conta no **plano gratuito** que entra em uma organização passa ao plano **pago** na hora. Os créditos que sobraram são usados nas próximas faturas, e ela deixa de ganhar novos.
- O nível sempre gratuito é contado **uma vez** para a organização, e não por conta.
- Cada conta precisa de um e-mail único. Endereços com `+`, como `aws+producao@…`, resolvem.

> [!nao] Convidar ou criar
>
> Uma conta que já existe entra por convite, e o dono aceita. Ela mantém o root e os acessos antigos. Antes de aceitar, liste quem tem chave lá dentro.

> [!atencao] Comece com três
>
> Mesmo sozinho, separe cedo: gestão, produção e testes. Mudar o sistema de conta depois significa [migrar dados e endereços](/conceitos/varias-contas-por-que-separar-na-aws). Criar a conta antes leva dez minutos.
