> [!definicao]
>
> **LDAP** é a língua dos diretórios de empresa, como o Active Directory. O SonarQube recebe a senha e pergunta ao diretório se está certa. **SAML** é um **atestado**: um sistema de login confere a pessoa e entrega um documento assinado, que o SonarQube aceita.

> [!analogia] Telefonar ou receber um atestado
>
> No primeiro jeito, o porteiro pega seu nome e sua senha e **telefona** para a sede: "confere?". No segundo, você passa antes na sede, e ela lhe dá uma **carta com carimbo**. O porteiro só olha o carimbo. Nos dois, a sede decide. Só no segundo o porteiro **nunca ouviu a sua senha**.

```animacao
telefone-ou-atestado-sonar
```

## Lado a lado

| | LDAP | SAML |
| --- | --- | --- |
| Quem vê a senha | O SonarQube, de passagem | Só o sistema de login |
| Segunda etapa (código no celular) | Não | Sim: quem confere cuida disso |
| Onde se configura | `sonar.properties` e reinício | Na tela |
| Combina com | Active Directory antigo, rede interna | Entra ID, Okta, Keycloak |
| Serve para scripts com usuário e senha | Sim | Não: use token |

Se a empresa tem os dois, prefira **SAML**.

## LDAP

```properties sonar.properties
sonar.security.realm=LDAP
ldap.url=ldaps://diretorio.exemplo.com:636
ldap.bindDn=cn=leitor-sonar,ou=servicos,dc=exemplo,dc=com
ldap.bindPassword=...
ldap.user.baseDn=ou=pessoas,dc=exemplo,dc=com
ldap.group.baseDn=ou=grupos,dc=exemplo,dc=com
```

O `leitor-sonar` é uma conta que só **lê** o diretório. Use `ldaps`, com **s**: sem ele, a senha de todo mundo passa pela rede aberta.

No Docker, a mesma configuração entra por variáveis: `ldap.url` vira `LDAP_URL`.

## SAML

**O que os dois lados trocam**

```fluxo
No sistema de login, crie uma aplicação para o SonarQube
Dê a ele o callback: /oauth2/callback/saml
Pegue o endereço de login e o certificado de assinatura
Cole os dois no SonarQube, em Authentication, SAML
Diga quais campos trazem login, nome, e-mail e grupos
Use o botão de teste antes de ligar para todos
```

O botão de teste mostra **quais campos chegaram**. É onde se descobre que o grupo vem com outro nome.

Nenhum dos dois foi ligado aqui a um diretório de verdade: as propriedades e os passos vêm da documentação.

```ramos
Não funciona
LDAP: o servidor nem sobe -> Endereço errado: ele testa a ligação na subida, e o motivo está em web.log
LDAP: senha certa, e recusa -> A base de busca não inclui a pasta da pessoa
SAML: "signature validation failed" -> Certificado vencido ou trocado
Entra, e perde os grupos -> A sincronização substitui a lista local
```

> [!nao] A conta que fica
>
> Com qualquer um dos dois, mantenha **uma** conta local de administrador, com senha longa no cofre. É ela que abre a porta no dia em que o certificado vencer.

> [!atencao] O porteiro não precisa da sua senha
>
> LDAP telefona, e SAML recebe o atestado. Podendo escolher, fique com o atestado.
