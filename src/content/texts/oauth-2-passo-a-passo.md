> [!definicao]
>
> **OAuth 2** é um jeito de permitir que um **aplicativo** acesse algo seu em **outro** serviço, sem receber a sua senha. Ele ganha um **token**, com permissões escolhidas, prazo curto e que você pode cancelar.

> [!analogia] A chave do portão para o jardineiro
>
> O **jardineiro** vem às terças, e você está no trabalho. Você não entrega a **chave de casa**. Entrega uma cópia da chave do **portão**. Ele rega, poda e vai embora. Não entra na sala, porque aquela chave não abre a sala. Se vocês brigarem, troca-se **o portão**, e a casa continua com a mesma chave.

```animacao
chave-do-portao-cy
```

## Quem participa

| Papel | No exemplo |
| --- | --- |
| Dona do recurso | A Bia, professora |
| Cliente | Um aplicativo de boletim, feito por outra empresa |
| Servidor de autorização | `login.escola.example` |
| Servidor de recursos | A API de notas |

## O fluxo, com PKCE

**Código de autorização com PKCE**

```fluxo
O aplicativo sorteia um segredo e guarda
Manda a pessoa ao servidor, com o resumo do segredo
A pessoa entra e vê o que está permitindo
O servidor devolve um código, pelo navegador
O aplicativo troca o código, mostrando o segredo
O servidor confere e entrega o token
```

O navegador é um lugar movimentado: histórico, extensões, registros. Por isso só passa por ali um **código** que vale segundos. O token vem depois, em uma conversa direta.

O **PKCE** fecha a última fresta. Quem copiar o código no caminho não tem o **segredo** que deu origem ao resumo:

```py oauth.py (trecho)
def desafio(segredo: str) -> str:
    return base64.urlsafe_b64encode(hashlib.sha256(segredo.encode()).digest()).rstrip(b"=").decode()
```

## Um provedor de brinquedo

Escrevemos um servidor de autorização mínimo, para ver as recusas. O coração é a troca:

```py oauth.py (outro trecho)
    def troca(self, codigo, cliente, volta, segredo):
        dados = self.codigos.pop(codigo, None)
        if dados is None:
            return "recusado: código desconhecido ou já usado"
        if dados[:2] != (cliente, volta) or time.time() > dados[5]:
            return "recusado: código de outro pedido"
        if not secrets.compare_digest(desafio(segredo), dados[3]):
            return "recusado: PKCE não confere"
        return {"access_token": "…", "expires_in": 600, "scope": dados[2]}
```

Cinco tentativas:

| Tentativa | Resposta |
| --- | --- |
| Tudo certo | Token de 10 minutos, escopo `notas.ler` |
| O mesmo código, de novo | Já usado |
| Código interceptado, sem o segredo | PKCE não confere |
| Endereço de volta diferente | Não cadastrado |
| Pedir também `notas.gravar` | Escopo além do combinado |

O `pop` tira o código da memória **antes** de conferir o resto. Assim, uma tentativa errada também o queima.

Isto é um modelo para estudo. Em produção, use um servidor pronto e uma biblioteca certificada.

## Escopos bem escritos

| Ruim | Melhor |
| --- | --- |
| `admin` | `notas.ler` |
| `tudo` | `notas.ler avisos.ler` |

A tela de permissão precisa ser entendida por quem clica: “Este aplicativo poderá **ver** as notas das suas turmas. Não poderá alterá-las.”

O escopo diz o que o **aplicativo** pode. A API ainda confere o que a **pessoa** pode. O resultado é o menor dos dois.

## O que saiu de uso

A [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), de 2025, reúne as boas práticas atuais:

- **Não use** o fluxo implícito, que mandava o token direto pelo navegador.
- **Não use** o fluxo em que o aplicativo pede a senha da pessoa.
- **Use** PKCE também em aplicativos de servidor.
- **Compare** o endereço de volta letra por letra.

O **OAuth 2.1** junta isso em um texto só. Em dezembro de 2026, ele ainda é um [rascunho da IETF](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/).

- [ ] Fluxo de código, com PKCE
- [ ] Endereços de volta exatos, sem curinga
- [ ] Token de acesso de minutos
- [ ] A pessoa consegue ver e cancelar os aplicativos autorizados

> [!nao] Usar o token de acesso como login
>
> O token diz “pode ler notas”. Não diz **quem** está na tela, nem para qual aplicativo foi feito. Um token obtido por outro aplicativo pareceria um login válido. Para login, use o *ID token* do [OpenID Connect](/conceitos/login-unico-saml-e-openid-connect).

> [!atencao] Permissão que ninguém lembra
>
> A pessoa autorizou um aplicativo em 2023 e nunca mais usou. A autorização pode continuar viva. Trocar a senha nem sempre a derruba. Mostre a lista de aplicativos ligados, com a data do último uso, e corte os parados.
