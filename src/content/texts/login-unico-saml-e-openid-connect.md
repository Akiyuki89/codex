> [!definicao]
>
> No **login único**, ou **SSO**, a pessoa entra em um **provedor de identidade**, e os outros sistemas aceitam a palavra dele. **SAML** e **OpenID Connect** são os dois idiomas mais usados para essa conversa.

> [!analogia] O bilhete da secretaria
>
> A secretaria **conhece** você. Quando você precisa entrar no laboratório, ela escreve um bilhete: “esta é a Lia, para o **laboratório**, hoje até as **dez**”, e **carimba**. O professor do laboratório não pede a sua certidão. Confere o carimbo, o nome da sala e a hora. O mesmo bilhete **não serve** na biblioteca: lá, a secretaria escreve outro.

```animacao
bilhete-da-secretaria-cy
```

## Os três papéis

| Papel | Em português | Na escola |
| --- | --- | --- |
| **IdP**, provedor de identidade | Quem conhece as pessoas | `login.escola.example` |
| **SP** ou **RP**, o aplicativo | Quem confia no provedor | Boletim, refeitório, biblioteca |
| **Navegador** | O mensageiro, que leva o bilhete | O da Lia |

**Entrar no boletim**

```fluxo
A pessoa abre o boletim
O boletim manda o navegador ao provedor
O provedor confere a passkey
O navegador volta com um bilhete assinado
O boletim confere o bilhete e abre a sessão
```

O boletim nunca viu a senha. Se ele for invadido, não há senhas para levar.

## SAML ou OpenID Connect?

| | SAML 2.0 | OpenID Connect |
| --- | --- | --- |
| Bilhete | *Assertion*, em XML | *ID token*, um [JWT](/conceitos/jwt-usos-e-cuidados) |
| Nasceu | 2005 | 2014, sobre o [OAuth 2](/conceitos/oauth-2-passo-a-passo) |
| Bom para | Sistemas de empresa que só falam SAML | Aplicativos novos, celular, API |
| Dificuldade | Assinatura em XML é cheia de detalhes | Muitas opções, algumas ruins |

Começando hoje, prefira o OpenID Connect. Com sistemas prontos, use o que eles aceitam.

## O que conferir no bilhete

Emitimos sete *ID tokens* e pedimos ao boletim que os aceitasse:

| Bilhete | Resposta |
| --- | --- |
| Correto | aceito: `u-101` |
| Feito para **outro aplicativo**, o refeitório | `InvalidAudienceError` |
| De outro provedor | `InvalidIssuerError` |
| Vencido | `ExpiredSignatureError` |
| Assinado por outra chave | `InvalidSignatureError` |
| De **outro pedido** de login | `nonce` de outro pedido |
| Sem assinatura | `InvalidAlgorithmError` |

O segundo é o mais esquecido. O bilhete é **verdadeiro**: a escola assinou, a pessoa existe, está na validade. Só não era para aquele balcão.

```py idtoken.py (trecho)
        d = jwt.decode(token, ESCOLA.public_key(), algorithms=["ES256"], audience="boletim",
                       issuer="https://login.escola.example", options={"require": ["exp", "iat", "sub", "nonce"]})
```

Tudo é dito **pelo aplicativo**: o algoritmo aceito, o destinatário, o emissor. Nada disso se lê do próprio bilhete.

## Quem é a pessoa: use o `sub`

O campo `sub` é o identificador que **não muda** dentro daquele provedor. O e-mail muda, e pode ser **reaproveitado** por outra pessoa. Guarde o par emissor e `sub`, e mostre o e-mail só na tela.

## Todos os ovos na mesma cesta

O login único melhora a segurança: [MFA](/conceitos/mfa-e-passkeys) em um lugar, desligamento em um lugar, registro em um lugar. Também concentra o risco. Então:

- [ ] Administradores do provedor usam chave física
- [ ] Existem duas **contas de emergência**, guardadas, que alertam ao serem usadas
- [ ] Há um plano para o dia em que o provedor cair
- [ ] A chave de assinatura tem troca planejada, e os aplicativos buscam a nova sozinhos
- [ ] Aplicativos fora do login único estão em uma lista

## Sair

Clicar em “sair” no boletim encerra a sessão **do boletim**. A do provedor continua, e o próximo clique entra sozinho. Em computador compartilhado, isso assusta. Ofereça “sair de tudo”, e mantenha curtas as sessões nesses lugares.

> [!nao] Criar conta sozinha para qualquer e-mail
>
> Se o aplicativo junta contas pelo e-mail, e o provedor não confirma que o e-mail é da pessoa, alguém pode se cadastrar com o endereço de outra e **herdar** a conta dela. Exija `email_verified`, ou ligue as contas só depois de um login com a antiga.

> [!atencao] Teste com o relógio errado
>
> Um servidor cinco minutos atrasado recusa bilhetes bons, com mensagens confusas. Permita uma folga pequena, de um ou dois minutos, e mantenha o horário sincronizado. Folga de uma hora “para não dar problema” estica a vida de um bilhete roubado.
