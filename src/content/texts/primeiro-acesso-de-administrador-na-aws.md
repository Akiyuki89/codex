> [!definicao]
>
> O **acesso de administrador** é o que você usa todo dia no lugar do [root](/conceitos/usuario-root-e-mfa-na-aws). Ele também pode quase tudo, mas é **seu**: tem nome, pode ser retirado e deixa registro do que fez.

> [!analogia] O crachá com nome
>
> Na quitanda, cada funcionário tem um **crachá com foto**. Se some uma caixa de morango, dá para saber quem abriu a câmara fria. Quando alguém sai, a Jandira cancela aquele crachá, e os outros continuam valendo. Se todos usassem a mesma chave, seria preciso trocar a fechadura.

```animacao
cracha-com-nome-aws
```

## Os dois jeitos

| | IAM Identity Center | Usuário do IAM |
|---|---|---|
| Para quem | pessoas | casos antigos ou programas sem outra opção |
| Credencial | temporária, vence sozinha | senha e chave que duram até alguém trocar |
| Várias contas | um login para todas | um usuário em cada conta |
| Recomendação da AWS | **este** | evitar |

## Pelo IAM Identity Center

Entre com o root pela última vez nesta semana e faça:

**Criar o seu acesso**

```fluxo
Abrir IAM Identity Center | na região São Paulo
Ativar | Enable
Criar um usuário | o seu nome e e-mail
Criar um conjunto de permissões | AdministratorAccess
Ligar usuário, conta e permissão | Assign users
Aceitar o convite por e-mail | criar senha e segunda etapa
```

No fim, a AWS mostra um **endereço de acesso** parecido com `https://d-1234567890.awsapps.com/start`. Guarde nos favoritos: é por ele que você entra daqui para a frente. O assunto continua em [um login para todas as contas](/conceitos/um-login-para-todas-as-contas-no-identity-center).

## Na linha de comando

Com a [AWS CLI instalada](/conceitos/instalar-e-entrar-com-sso-na-aws-cli), há duas formas de entrar sem guardar chave nenhuma:

| Comando | Quando |
|---|---|
| `aws sso login` | você entra pelo IAM Identity Center |
| `aws login` | você entra no console com usuário do IAM, root ou login da empresa |

Os dois abrem o navegador, você confirma, e o terminal recebe uma credencial **temporária**. No `aws login`, ela se renova sozinha por até 12 horas.

Para saber **quem** o terminal é agora, existe um comando que todo mundo usa dez vezes por dia:

```bash
aws sts get-caller-identity
```

```json saída
{
    "UserId": "tgw32809hhie3i1fh45r",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/jandira"
}
```

A resposta traz a conta e a identidade. Se aparecer `:root` no fim do `Arn`, pare: você está com a escritura na mão. (As saídas desta trilha vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack); na sua conta, os códigos serão outros.)

## Administrador é muito

`AdministratorAccess` libera tudo. Serve para a primeira semana de uma conta de estudos. Em uma equipe, cada pessoa recebe só o que o trabalho pede, e o acesso total fica para duas ou três. A receita está em [menor privilégio na prática](/conceitos/menor-privilegio-na-pratica-na-aws).

> [!atencao] A chave no computador
>
> Muito tutorial antigo manda criar uma chave de acesso e rodar `aws configure`. Ela fica em um arquivo de texto, **não vence** e vai junto em qualquer cópia da pasta. É a origem mais comum de conta invadida. Use `aws sso login` ou `aws login`.
