> [!definicao]
>
> **OAuth**, **OpenID Connect** e **SAML** foram muito estudados. As falhas aparecem na **integração**: um campo que o aplicativo não conferiu, um endereço aceito pela metade, uma biblioteca antiga.

> [!analogia] O ingresso do outro show
>
> O porteiro vê um **ingresso**. É verdadeiro: tem o holograma, o papel é o certo. Ele deixa entrar. Só que o ingresso é do show **de ontem**, em **outra cidade**. O porteiro conferiu o **holograma** e não **leu** o resto. Não faltou tecnologia. Faltaram três perguntas: qual show, que dia, e se **já foi usado**.

```animacao
ingresso-de-outro-show-cy
```

## Em OAuth e OpenID Connect

| Descuido | O que permite, em alto nível | Conserto |
| --- | --- | --- |
| Endereço de volta com curinga ou “começa com” | O código vai parar em outro lugar | Lista de endereços **exatos** |
| Sem `state` ou PKCE | Ligar a sua conta ao login de outra pessoa | Amarrar a resposta à **sua** sessão |
| Não conferir `aud` | Bilhete de outro aplicativo vale aqui | Exigir o seu identificador |
| Aceitar o algoritmo que vem no token | Assinatura que não prova nada | Fixar o algoritmo no código |
| Escopo largo “por garantia” | Um aplicativo comprometido leva tudo | O mínimo, e pedir mais quando precisar |
| Segredo dentro do aplicativo de celular | Qualquer um extrai | PKCE, sem segredo |
| Juntar contas só pelo e-mail | Herdar a conta de outra pessoa | `sub` do provedor, e confirmação |

O servidor de brinquedo do [artigo de OAuth](/conceitos/oauth-2-passo-a-passo) recusou um endereço que **começava** igual ao cadastrado:

```text
outra volta:       recusado: endereço de volta não cadastrado
```

O teste é a comparação de um conjunto: `volta not in c["voltas"]`. Sem expressão regular, sem “termina com”.

## Em SAML

A resposta SAML é um XML, e a assinatura cobre **um pedaço** dele.

**Modelo mental.** Se o programa confere a assinatura em um pedaço e lê o nome da pessoa em **outro**, a conferência foi inútil. A família dessas falhas se chama *signature wrapping*, e já apareceu em bibliotecas conhecidas.

**Como corrigir.** Não escreva o seu leitor. Use uma biblioteca mantida, **atualizada**, que devolva só os dados que a assinatura cobre. E confira:

- [ ] `Issuer`: é o meu provedor
- [ ] `Audience`: é para mim
- [ ] `Destination` e `Recipient`: é o meu endereço
- [ ] `NotBefore` e `NotOnOrAfter`: está na hora
- [ ] `InResponseTo`: responde a um pedido **meu**
- [ ] O identificador da resposta nunca foi usado
- [ ] O leitor de XML não busca arquivos nem endereços externos

A [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html) detalha cada um.

## Lado a lado

Um trecho comum em revisões, com o conserto:

```py antes.py
dados = jwt.decode(token, options={"verify_signature": False})
usuario = busca_por_email(dados["email"])
```

O primeiro comando **abre** o token sem conferir nada, o que só serve para depuração. O segundo confia em um campo que muda. A versão corrigida:

```py depois.py
dados = jwt.decode(token, chave_do_provedor, algorithms=["ES256"],
                   audience="boletim", issuer="https://login.escola.example",
                   options={"require": ["exp", "iat", "sub", "nonce"]})
if dados["nonce"] != sessao.pop("nonce"):
    raise PedidoInvalido()
usuario = busca_por_identidade(dados["iss"], dados["sub"])
```

O `pop` faz o `nonce` servir **uma** vez.

## Os testes que valem ouro

Os sete bilhetes do artigo de [login único](/conceitos/login-unico-saml-e-openid-connect) são um bom começo: seis precisam ser recusados. Guarde-os na suíte. Quando alguém trocar a biblioteca, eles avisam.

## O que aparece no log

| Sinal | Pode ser |
| --- | --- |
| Muitos `redirect_uri` recusados | Alguém testando endereços, ou um deploy errado |
| O mesmo código apresentado duas vezes | Cópia no caminho, ou a pessoa recarregou |
| `aud` errado | Integração trocada, ou bilhete reaproveitado |
| Token de um emissor desconhecido | Configuração, ou tentativa |

Registre o **motivo** da recusa e um resumo do token. O token inteiro, nunca: ele é uma chave.

> [!nao] Copiar o exemplo da internet
>
> Muitos tutoriais desligam a conferência “para simplificar” e prometem voltar ao assunto. Quem copia não volta. Parta do exemplo oficial da biblioteca, e procure por `verify` e `skip` antes de publicar.

> [!atencao] A URL de volta também redireciona
>
> Um endereço cadastrado e correto pode ter, ele mesmo, um `?proxima=` que manda para qualquer lugar. Aí o código vaza no segundo salto. Aceite em `proxima` só caminhos **internos**, de uma lista.
