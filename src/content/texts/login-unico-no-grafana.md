> [!definicao]
>
> **Login único** (*single sign-on*, SSO) é entrar em vários sistemas com **uma** conta, a da empresa. O Grafana não guarda a senha. Ele pergunta a um **provedor de identidade**, como Google, Microsoft Entra, Okta ou Keycloak: “quem é esta pessoa?”.

> [!analogia] O crachá do prédio
>
> Cada andar podia ter a própria lista de visitantes e a própria chave. Quem pedisse demissão ficaria em **vinte listas**. Com o crachá, a portaria confere uma vez, todos os andares confiam nela, e desligar um crachá fecha **todas** as portas.

```animacao
cracha-do-predio
```

## Qual dos três?

| Jeito | Quando | Edição |
| --- | --- | --- |
| **OAuth / OpenID Connect** | quase sempre; todo provedor moderno fala | gratuita |
| **LDAP** | há um diretório interno, como o Active Directory, sem OAuth | gratuita |
| **SAML** | a empresa exige | Enterprise e Cloud |

Na dúvida, o primeiro.

## O passeio do navegador

1. A pessoa clica em **Entrar com a empresa**.
2. O Grafana a manda para o provedor.
3. Ela se identifica **lá**, com senha e segundo fator.
4. O provedor a devolve com um **código** de uso único.
5. O Grafana troca o código, por trás, pelos dados: nome, e-mail, grupos.

A senha nunca passa pelo Grafana. O artigo [OAuth 2.0 passo a passo](/conceitos/oauth-2-passo-a-passo) mostra cada mensagem.

## Configurar

No provedor, cadastre um aplicativo com o endereço de retorno `https://grafana.pizzaria.com/login/generic_oauth`. No Grafana:

```ini
[server]
root_url = https://grafana.pizzaria.com

[auth.generic_oauth]
enabled = true
name = Pizzaria
client_id = grafana
client_secret = $__file{/run/secrets/oauth}
scopes = openid profile email groups
auth_url = https://entrada.pizzaria.com/entrar
token_url = https://entrada.pizzaria.com/token
api_url = https://entrada.pizzaria.com/eu
use_pkce = true
role_attribute_path = contains(groups[*], 'plataforma') && 'Admin' || contains(groups[*], 'plantao') && 'Editor' || contains(groups[*], 'cozinha') && 'Viewer'
role_attribute_strict = true
```

O `root_url` errado é a causa número um de falha. O endereço de retorno precisa bater **letra por letra** com o cadastrado.

Google, GitHub, GitLab, Entra e Okta têm seções próprias, com menos campos a preencher.

## O grupo vira papel

A linha comprida é uma pergunta em cadeia, na linguagem JMESPath: está em *plataforma*? Então Admin. Senão, está em *plantao*? Editor. Senão, está em *cozinha*? Viewer.

O `role_attribute_strict` decide o que acontece com quem **não** se encaixa: não entra. Sem ele, a pessoa entraria com o papel padrão.

Quatro pessoas, com um provedor de teste que montei para o laboratório:

```text saída
ana      grupo plataforma    Admin
sol      grupo plantao       Editor
beto     grupo cozinha       Viewer
visita   grupo fornecedores  não entrou
```

As contas foram criadas **sozinhas**, na primeira entrada. O papel é conferido de novo **a cada** login: se a Sol mudar de grupo, muda junto.

## LDAP em poucas linhas

Com LDAP, a pessoa digita a senha **no Grafana**, que a confere no diretório. A configuração fica em um arquivo `ldap.toml`, com o endereço do servidor, um usuário de busca e o mapa de grupos:

```ini ldap.toml
[[servers]]
host = "diretorio.interno"
port = 636
use_ssl = true
bind_dn = "cn=grafana,ou=servicos,dc=pizzaria,dc=com"
search_filter = "(sAMAccountName=%s)"
search_base_dns = ["dc=pizzaria,dc=com"]

[[servers.group_mappings]]
group_dn = "cn=plantao,ou=grupos,dc=pizzaria,dc=com"
org_role = "Editor"
```

Use sempre `use_ssl`. Sem ele, a senha passa pela rede em texto. O usuário de busca só precisa de **leitura**.

## Depois que funcionar

- [ ] `disable_login_form = true` esconde o usuário e senha comuns
- [ ] Uma conta de **emergência**, com senha longa em um cofre, para quando o provedor cair
- [ ] Senha do `admin` trocada; a de fábrica é `admin`
- [ ] Acesso anônimo desligado, a não ser em painel que **pode** ser público
- [ ] Tempo de sessão ajustado em `login_maximum_lifetime_duration`

## Quem saiu da empresa

Desligar a conta no provedor impede **novos** logins. Uma sessão já aberta no Grafana segue valendo até vencer. Em uma saída delicada, encerre as sessões da pessoa na tela de usuários. E confira os [tokens](/conceitos/contas-de-servico-no-grafana) que ela conhecia: eles não dependem do login.

> [!nao] Qualquer conta do Google
>
> Ligar o login do Google sem limitar o domínio deixa entrar **qualquer pessoa** com Gmail. Preencha `allowed_domains`, e desligue `allow_sign_up` se as contas são criadas à mão.

> [!atencao] Log de depuração
>
> Se o papel vem errado, ligue `filters = oauth.generic_oauth:debug` na seção de log. O Grafana mostra os dados que recebeu do provedor. Desligue depois, porque há dado pessoal ali.
