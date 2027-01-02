> [!definicao]
>
> O **IAM Identity Center** dá às pessoas da empresa **um login** para todas as contas da [organização](/conceitos/aws-organizations). A pessoa abre um portal, vê as contas a que tem direito e entra com credencial temporária. É gratuito, e substitui os usuários do IAM para gente. O nome antigo era AWS SSO.

> [!analogia] A portaria do condomínio
>
> São dez blocos, e cada um tinha o seu porteiro com a **sua** lista. Quando a faxineira saía, alguém precisava avisar dez porteiros, e um sempre esquecia. Agora há **uma portaria**. Ela conhece as pessoas, abre o bloco certo para cada uma e, no dia da saída, uma ligação resolve os dez.

```animacao
portaria-do-condominio-aws
```

## O que havia antes

Um usuário do IAM por pessoa **por conta**. Com 20 pessoas e 8 contas são 160 usuários, 160 senhas e um punhado de chaves fixas. A planilha que dizia quem tinha o quê estava sempre atrasada.

## As três listas

**Quem, onde e com que poder**

```fluxo
Pessoas e grupos | Do diretório da empresa, ou criados ali
Contas | As da organização
Conjunto de permissões | O que se pode fazer: leitura, plantão, administração
```

Uma **atribuição** junta as três: "o grupo `plantao` entra na conta `loja-producao` com o conjunto `Operacao`".

## Montar e perguntar

Com grupos, conjuntos e atribuições criados, a pergunta que o auditor faz se responde com um programa:

```py quem_entra.py
import boto3

sso, lista = boto3.client("sso-admin"), boto3.client("identitystore")
CONTAS = {"210987654321": "loja-producao", "345678901234": "loja-testes"}

casa = sso.list_instances()["Instances"][0]
instancia, diretorio = casa["InstanceArn"], casa["IdentityStoreId"]

for conjunto in sso.list_permission_sets(InstanceArn=instancia)["PermissionSets"]:
    nome = sso.describe_permission_set(InstanceArn=instancia, PermissionSetArn=conjunto)["PermissionSet"]["Name"]
    for conta, apelido in CONTAS.items():
        for a in sso.list_account_assignments(InstanceArn=instancia, AccountId=conta, PermissionSetArn=conjunto)["AccountAssignments"]:
            grupo = lista.describe_group(IdentityStoreId=diretorio, GroupId=a["PrincipalId"])["DisplayName"]
            print(f"{apelido:<15} {nome:<14} {grupo}")
```

```bash
python3 quem_entra.py | sort
```

```text saída
loja-producao   Leitura        desenvolvimento
loja-producao   Leitura        seguranca
loja-producao   Operacao       plantao
loja-testes     Administracao  desenvolvimento
```

Quatro linhas, e está tudo ali. Com usuários espalhados, essa resposta levava uma semana. Aqui, ela vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Por baixo são papéis

Ao atribuir, o Identity Center cria em cada conta um [papel do IAM](/conceitos/usuarios-grupos-e-papeis-na-aws) chamado `AWSReservedSSO_Operacao_…`. Ao clicar no portal, a pessoa assume esse papel. Três consequências:

- As [SCPs](/conceitos/o-que-e-uma-scp) valem normalmente.
- No [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail), o nome da sessão é o da pessoa. Sabe-se **quem** foi.
- Não edite esse papel direto na conta. A mudança é desfeita, ou barrada.

Se uma política precisa citar o papel, use o final com curinga em uma condição `ArnLike`: o sufixo muda se o conjunto for recriado.

## De onde vêm as pessoas

```ramos
A empresa já tem um diretório?
Entra ID, Google Workspace, Okta -> Ligue por SAML e sincronize por SCIM
Active Directory próprio -> Conector do AWS Directory Service
Nada disso, e são poucas pessoas -> Lista própria do Identity Center
```

O **[SAML](/conceitos/login-unico-saml-e-openid-connect)** faz o login. O **SCIM** mantém a lista: entrou ou saiu alguém no diretório, o Identity Center fica sabendo. Sem o SCIM, a pessoa demitida não consegue mais entrar, mas continua nas listas. Desde dezembro de 2026, uma instância aceita até três provedores externos.

## Onde instalar

- Instância da **organização**, ligada na conta de gestão e **delegada** a uma conta de identidade ou segurança.
- Uma região principal. Trocar depois é trabalhoso, e dá para replicar para outras regiões com uma chave do KMS multirregião.
- MFA obrigatório, com [passkey](/conceitos/mfa-e-passkeys) ou chave física. Se o login é externo, o MFA é o do provedor.

## Quem sai da empresa

Desativar no diretório impede **novos** logins. A sessão já aberta no portal e a credencial já entregue duram até vencer. Com urgência, encerre a sessão no Identity Center **e** revogue as sessões ativas do papel nas contas. É mais um motivo para sessões curtas.

## Quando não usar

- Para **clientes** do seu site: [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito).
- Para **programas**: papel do serviço ou [OIDC](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws).
- Como único caminho. Mantenha um [acesso de emergência](/conceitos/conta-de-emergencia-break-glass-na-aws) que não passe por ele.

> [!nao] Sem organização
>
> Uma conta sozinha também se beneficia: crie a organização, que é gratuita, e ligue o Identity Center. Atenção ao plano gratuito de conta nova, que passa a pago quando a conta entra em uma organização.

> [!atencao] Atribua a grupos, nunca a pessoas
>
> Uma atribuição direta "só para o Davi, só desta vez" some da vista. Meses depois, ele mudou de equipe e continua com acesso. Com grupo, a mudança de equipe resolve.
