> [!definicao]
>
> Com o [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center), o terminal não guarda chave. Você roda **`aws sso login`**, o navegador abre, você confirma, e a CLI passa a buscar **credenciais temporárias** sozinha, para cada conta que você usar.

> [!analogia] O cartão do estacionamento
>
> Você valida o cartão **uma vez** na entrada, com o segurança olhando. Durante o dia, entra e sai dos andares só encostando o cartão. À noite, ele **para de funcionar** sozinho. Se cair no chão do shopping, amanhã é só um pedaço de plástico.

```animacao
cartao-do-estacionamento-aws
```

## Configurar

O jeito assistido é `aws configure sso`, que faz as perguntas e escreve o arquivo. O resultado tem duas partes: **uma sessão** e **vários perfis**.

```ini ~/.aws/config (trecho)
[sso-session quitanda]
sso_start_url = https://quitanda.awsapps.com/start
sso_region = sa-east-1
sso_registration_scopes = sso:account:access

[profile loja-testes]
sso_session = quitanda
sso_account_id = 345678901234
sso_role_name = Desenvolvimento
region = sa-east-1

[profile loja-producao]
sso_session = quitanda
sso_account_id = 210987654321
sso_role_name = Consulta
region = sa-east-1
```

Repare no que **não** há: nenhuma chave, nenhum segredo. Dá para mostrar a um colega.

## Um dia de trabalho

```bash trecho: rode no seu computador
aws sso login --sso-session quitanda          # abre o navegador, uma vez
aws s3 ls --profile loja-testes
aws logs tail /loja/api --follow --profile loja-producao

export AWS_PROFILE=loja-testes                # vale para este terminal
aws sts get-caller-identity
```

O último comando é o hábito que evita acidentes. Antes de apagar qualquer coisa, pergunte **quem** você é.

## O que acontece por baixo

**Dois prazos diferentes**

```fluxo
Navegador | Você prova quem é, com MFA
Token da sessão | Fica em ~/.aws/sso/cache e dura horas
CLI | Troca o token por credencial do papel pedido
Credencial do papel | Dura o que o conjunto define, e se renova
```

O token em `~/.aws/sso/cache` **é** sensível enquanto vale. Não copie essa pasta para outra máquina nem para uma imagem de contêiner.

## Os perfis de uma empresa com muitas contas

Escrever trinta perfis na mão é pedir erro de digitação. Um arquivo com o mapa e um programa curto geram o mesmo texto para todo mundo:

```json acessos.json
{
  "345678901234": {"nome": "loja-testes", "papeis": ["Desenvolvimento"]},
  "210987654321": {"nome": "loja-producao", "papeis": ["Consulta", "Operacao"]}
}
```

```py perfis.py
import json

print("[sso-session quitanda]\nsso_start_url = https://quitanda.awsapps.com/start\n"
      "sso_region = sa-east-1\nsso_registration_scopes = sso:account:access")
for conta, c in json.load(open("acessos.json")).items():
    for i, papel in enumerate(c["papeis"]):
        perfil = c["nome"] if i == 0 else f"{c['nome']}-{papel.lower()}"   # o menor poder fica com o nome curto
        print(f"\n[profile {perfil}]\nsso_session = quitanda\nsso_account_id = {conta}\nsso_role_name = {papel}\nregion = sa-east-1")
```

```bash
python3 perfis.py | grep -A4 'profile loja-producao'
```

```text saída
[profile loja-producao]
sso_session = quitanda
sso_account_id = 210987654321
sso_role_name = Consulta
region = sa-east-1
--
[profile loja-producao-operacao]
sso_session = quitanda
sso_account_id = 210987654321
sso_role_name = Operacao
region = sa-east-1
```

A ordem importa. O nome **curto** recebe o papel de **consulta**. Para mexer em produção, é preciso digitar `-operacao`, e isso faz pensar.

## Nos programas

Os SDKs atuais leem o mesmo perfil. Em desenvolvimento, exporte `AWS_PROFILE` e rode. O código não muda: no servidor, ele usa o papel da máquina.

- **Terraform**: funciona com `AWS_PROFILE`, ou com `profile` no provider. Prefira a variável: o nome do perfil varia de pessoa para pessoa.
- **Ferramenta antiga**, que só entende chave: `eval "$(aws configure export-credentials --profile loja-testes --format env)"`. Ela recebe a credencial temporária em variáveis.
- **Contêiner local**: passe essas variáveis ao contêiner. Não monte a pasta `~/.aws` inteira dentro dele.
- **Servidor e CI**: nada disto. Use papel, ou [OIDC](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws).

## `aws sso login` ou `aws login`?

São dois comandos. O **`aws login`**, de novembro de 2025, usa a sessão do **console**: serve para quem entra com usuário, root ou papel sem Identity Center, e para quem recebe acesso pelo *account access manager*. A credencial é de 15 minutos e se renova por até 12 horas.

Com Identity Center e conjuntos de permissões, continue no `aws sso login`.

## Os erros de sempre

| Mensagem | Significa |
| --- | --- |
| `Token has expired and refresh failed` | O dia acabou. Rode `aws sso login` |
| `Error loading SSO Token: Token for quitanda does not exist` | Nunca entrou nesta máquina |
| `ForbiddenException: No access` | O conjunto não foi atribuído a você nessa conta |
| `Unable to locate credentials` | Faltou `--profile`, ou `AWS_PROFILE` |
| Entra com a conta errada | Há variáveis `AWS_ACCESS_KEY_ID` no terminal: elas vencem o perfil |

A última engana por horas. `aws configure list` mostra de **onde** veio a credencial em uso.

## Sem navegador na máquina

Em um servidor remoto, `aws sso login --use-device-code` mostra um endereço e um código para abrir em outro aparelho. Só digite códigos que **você** acabou de gerar: o golpe consiste em mandar um código alheio pedindo que você confirme.

> [!nao] Pinte o terminal
>
> Muita gente muda a cor do terminal quando `AWS_PROFILE` contém `producao`. É uma linha no arquivo do shell, e evita o comando certo na conta errada.

> [!atencao] Apague as chaves antigas
>
> Depois de migrar, a chave fixa em `~/.aws/credentials` continua lá, valendo. Apague do arquivo **e** desative no IAM. Enquanto ela existir, nada do que este artigo ensina protege você.
