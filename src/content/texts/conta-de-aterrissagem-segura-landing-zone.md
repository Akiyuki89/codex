> [!definicao]
>
> Uma ***landing zone*** é o terreno preparado da nuvem: um conjunto de **contas** separadas por função, com identidade, rede, registro e travas já prontos. Os sistemas “pousam” ali e herdam a proteção.

> [!analogia] O loteamento antes das casas
>
> Primeiro vêm a rua, o esgoto, o poste e o muro entre os lotes. Depois, as casas. Um incêndio no lote 7 fica no lote 7. Quem compra um terreno pinta a casa da cor que quiser, e não pode fechar a rua. Fazer o esgoto **depois** das casas também dá certo. Custa dez vezes mais.

```animacao
loteamento-pronto
```

## Por que contas separadas

Dentro de uma conta, uma permissão errada alcança tudo. Entre contas, o padrão é **não** alcançar. Nenhum outro limite na nuvem é tão forte e tão barato. No Azure, o papel é das assinaturas. No Google Cloud, dos projetos.

O mínimo que funciona:

| Conta | O que tem | Quem entra |
| --- | --- | --- |
| **gestão** | a organização e o pagamento, mais nada | duas pessoas, raramente |
| **registros** | o diário de todas | quase ninguém, só leitura |
| **produção** | o portal | a esteira |
| **testes** | experimentos, com limite de gasto | a equipe |

Cresceu? Some uma de **cópias**, outra por sistema.

## Travas acima do administrador

Na AWS, a política de organização (**SCP**) é um teto: o administrador da conta de testes não passa dela. No Azure, *Azure Policy*. No Google Cloud, políticas da organização. Ela não **dá** permissão. Só limita.

As que mais rendem:

- ninguém para o registro;
- ninguém sai da organização;
- só as regiões que usamos;
- ninguém cria chave fixa;
- ninguém desliga a trava de acesso público;
- máquina só com [metadados versão 2](/conceitos/o-servico-de-metadados-e-o-ssrf).

Antes de aplicar, teste contra o que a escola realmente faz:

```py travas.py
from fnmatch import fnmatchcase as bate

GLOBAIS = ("iam:*", "sts:*", "organizations:*", "route53:*", "cloudfront:*", "support:*")
NEGA = ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "organizations:LeaveOrganization", "iam:CreateAccessKey", "s3:PutAccountPublicAccessBlock"]
REGIOES = {"sa-east-1", "us-east-1"}

def trava(quem, acao, regiao, papel_da_plataforma="plataforma"):
    if quem == papel_da_plataforma:
        return "passa (papel da plataforma)"
    if any(bate(acao, n) for n in NEGA):
        return "TRAVA: ação proibida"
    if regiao not in REGIOES and not any(bate(acao, g) for g in GLOBAIS):
        return "TRAVA: região fora da lista"
    return "passa, se a política dela deixar"

for t in [("admin-testes", "ec2:RunInstances", "sa-east-1"), ("admin-testes", "ec2:RunInstances", "eu-north-1"), ("admin-testes", "cloudtrail:StopLogging", "sa-east-1"),
          ("admin-testes", "iam:CreateRole", "aws-global"), ("esteira", "iam:CreateAccessKey", "us-east-1"), ("plataforma", "s3:PutAccountPublicAccessBlock", "sa-east-1")]:
    print(f"{t[0]:<13}{t[1]:<31}{t[2]:<12}{trava(*t)}")
```

O resultado:

```text saída
admin-testes ec2:RunInstances               sa-east-1   passa, se a política dela deixar
admin-testes ec2:RunInstances               eu-north-1  TRAVA: região fora da lista
admin-testes cloudtrail:StopLogging         sa-east-1   TRAVA: ação proibida
admin-testes iam:CreateRole                 aws-global  passa, se a política dela deixar
esteira      iam:CreateAccessKey            us-east-1   TRAVA: ação proibida
plataforma   s3:PutAccountPublicAccessBlock sa-east-1   passa (papel da plataforma)
```

Repare na lista de serviços **globais**. Quem esquece dela bloqueia o próprio IAM junto com as regiões, e descobre tarde.

Duas coisas para saber: a SCP não vale para a conta de **gestão**. Por isso nada roda nela. E a trava vem depois de uma semana observando, em uma conta de teste.

## A raiz

Cada conta tem um usuário raiz, que pode quase tudo.

- [ ] E-mail da **instituição**, em um grupo lido por duas pessoas.
- [ ] MFA com chave física, guardada no cofre.
- [ ] Nenhuma chave de programa.
- [ ] Alerta de uso, testado.
- [ ] Nas contas-membro, a AWS permite centralizar a gestão e **retirar** as credenciais da raiz. Faça isso.

## Entrar

Um lugar só para pessoas: o acesso único, ligado ao diretório da escola, com passkey. A pessoa escolhe a conta e o papel, e recebe horas de acesso. Saiu da escola, sai de todas as contas de uma vez.

## Nascer certa

**Uma conta nova**

```fluxo
Pedido com dono, motivo e limite de gasto
O código cria a conta, na pasta certa
Herda travas, registro e acesso
Rede sem saída aberta, por padrão
Etiquetas obrigatórias
```

Quem faz isso à mão esquece um passo na terceira conta. Use [Terraform](/conceitos/fundacao-com-terraform), ou o serviço pronto do provedor (na AWS, o Control Tower). O pronto traz custos próprios de registro e verificação.

## Já tenho uma conta só. E agora?

É o caso de quase todos. Não mude tudo:

1. crie a organização, com a conta atual como **membro**, e uma nova para a gestão;
2. crie a de registros e aponte o diário para lá;
3. crie a de testes e leve os experimentos;
4. aplique as travas, uma por semana.

A produção fica onde está. O risco de ela ser derrubada por um experimento já caiu.

> [!nao] Travas simuladas
>
> Nenhuma organização foi criada. O programa mostra a lógica de negação, e a sintaxe real das políticas está na documentação.

> [!atencao] O teste da demissão
>
> “Se a pessoa que criou a conta sair amanhã, brigada conosco, o que ela ainda consegue fazer?” Uma boa landing zone responde: nada.

## Fontes

- [AWS: várias contas](https://docs.aws.amazon.com/whitepapers/latest/organizing-your-aws-environment/organizing-your-aws-environment.html)
- [AWS: políticas de controle de serviço](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html)
- [Microsoft: zonas de aterrissagem do Azure](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/)
