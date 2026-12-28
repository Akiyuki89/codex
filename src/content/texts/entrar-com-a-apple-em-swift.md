> [!definicao]
>
> **Entrar com a Apple** (Sign in with Apple) é um botão que cria uma conta no seu aplicativo usando a conta da Apple da pessoa. Ela não inventa senha, confirma com o rosto e escolhe se quer mostrar o **e-mail** ou usar um endereço de repasse. O aplicativo recebe um **identificador** e um **token** assinado.

> [!analogia] O amigo em comum que apresenta
>
> Você chega a uma festa e um amigo dos dois lados faz a apresentação: “esta é a Lia, eu garanto por ela”. Ninguém pede documento, porque todos confiam **no amigo**. Se a Lia preferir, ele diz: “quer falar com ela? me mande o recado que eu entrego”. E há um detalhe: ele diz o nome dela **uma vez**. Se você não prestou atenção, na próxima festa ele só diz “você já a conhece”.

```animacao
amigo-em-comum-sw
```

## O que chega, e quando

| Dado | Primeira vez | Depois |
| --- | --- | --- |
| `user`, o identificador estável | Sim | Sim |
| `identityToken`, assinado pela Apple | Sim | Sim |
| `authorizationCode`, de uso único | Sim | Sim |
| Nome | Se você pediu e a pessoa permitiu | **Não** |
| E-mail | Se você pediu | Não na credencial. Ele continua dentro do token |

O defeito mais comum mora nessa tabela: o servidor falha no primeiro login, o aplicativo não guardou o nome, e ele **não volta mais**.

## O botão

Antes do código, ligue a capacidade **Sign in with Apple** em Signing & Capabilities.

```swift TelaDeEntrada.swift
import AuthenticationServices
import SwiftUI

struct TelaDeEntrada: View {
    @State private var aviso: String?
    @State private var nonce = UUID().uuidString
    let entrar: (Data, PersonNameComponents?) async throws -> Void

    var body: some View {
        VStack(spacing: 16) {
            Text("Guarde a sua horta em todos os aparelhos")
                .font(.title2)

            SignInWithAppleButton(.signIn) { pedido in
                pedido.requestedScopes = [.fullName, .email]
                pedido.nonce = nonce
            } onCompletion: { resultado in
                Task { await tratar(resultado) }
            }
            .frame(height: 50)

            if let aviso { Text(aviso).foregroundStyle(.red) }
        }
        .padding()
    }

    private func tratar(_ resultado: Result<ASAuthorization, any Error>) async {
        do {
            let autorizacao = try resultado.get()
            guard let credencial = autorizacao.credential as? ASAuthorizationAppleIDCredential,
                  let token = credencial.identityToken else { return }
            try await entrar(token, credencial.fullName)
        } catch let erro as ASAuthorizationError where erro.code == .canceled {
            aviso = nil
        } catch {
            aviso = "Não deu para entrar. Tente de novo."
        }
    }
}
```

- **`requestedScopes`** diz o que você quer. Não precisa do nome? Não peça.
- **`nonce`** é um texto aleatório, usado uma vez. A Apple o devolve dentro do token, e o servidor confere. Assim, um token roubado de ontem não serve hoje.
- **Cancelar não é erro.** A pessoa mudou de ideia, e a tela fica quieta.

O botão é o da Apple, com texto, cores e fonte já corretos. Não desenhe o seu do zero.

## Olhar dentro do token

O `identityToken` é um **JWT**: três pedaços separados por ponto. O do meio é um JSON escrito em base64url, um jeito de representar bytes com letras que cabem num endereço. Vamos montar um de mentira e abrir:

```swift main.swift
import Foundation

struct Conteudo: Codable {
    let iss: String      // quem emitiu
    let aud: String      // para qual aplicativo
    let sub: String      // quem é a pessoa
    let exp: Date        // até quando vale
    let nonce: String?
    let email: String?
}

func abrirSemConferir(_ jwt: String) throws -> Conteudo {
    let partes = jwt.split(separator: ".")
    guard partes.count == 3 else { throw URLError(.cannotParseResponse) }
    var texto = partes[1]
        .replacingOccurrences(of: "-", with: "+")
        .replacingOccurrences(of: "_", with: "/")
    while texto.count % 4 != 0 { texto += "=" }
    guard let dados = Data(base64Encoded: texto) else { throw URLError(.cannotParseResponse) }
    let leitor = JSONDecoder()
    leitor.dateDecodingStrategy = .secondsSince1970
    return try leitor.decode(Conteudo.self, from: dados)
}

let json = #"{"iss":"https://appleid.apple.com","aud":"br.minhahorta.app","sub":"001234.ab.0915","exp":1798480000,"nonce":"n-77","email":"xk2@privaterelay.appleid.com"}"#
let miolo = Data(json.utf8).base64EncodedString()
    .replacingOccurrences(of: "+", with: "-")
    .replacingOccurrences(of: "/", with: "_")
    .replacingOccurrences(of: "=", with: "")

let conteudo = try abrirSemConferir("cabecalho.\(miolo).assinatura")
print("pessoa:", conteudo.sub)
print("para:", conteudo.aud)
print("e-mail de repasse:", conteudo.email?.hasSuffix("@privaterelay.appleid.com") ?? false)
print("nonce confere:", conteudo.nonce == "n-77")
```

```text
pessoa: 001234.ab.0915
para: br.minhahorta.app
e-mail de repasse: true
nonce confere: true
```

O nome da função é um aviso: **qualquer um** escreve um JSON desses. O que torna o token verdadeiro é a **assinatura**, e quem a confere é o seu servidor, com as chaves públicas da Apple. Ele também confere `iss`, `aud`, `exp` e `nonce`. Só depois disso ele cria a sessão e devolve o [token da sua API](/conceitos/login-e-renovacao-de-token-em-swift).

## Guardar o nome antes de tudo

A ordem salva o cadastro: primeiro guarda no aparelho, depois manda. Se a rede cair, a próxima tentativa ainda tem o nome.

```swift main.swift
import Foundation

struct Cadastro: Equatable { var user: String; var nome: String? }

struct Pendencias {
    private var guardados: [String: Cadastro] = [:]

    // O que veio agora completa o que já estava guardado; nunca apaga.
    mutating func anotar(user: String, nome: PersonNameComponents?) -> Cadastro {
        var cadastro = guardados[user] ?? Cadastro(user: user, nome: nil)
        if let nome, let primeiro = nome.givenName {
            cadastro.nome = [primeiro, nome.familyName].compactMap(\.self).joined(separator: " ")
        }
        guardados[user] = cadastro
        return cadastro
    }
}

var pendencias = Pendencias()
var lia = PersonNameComponents()
lia.givenName = "Lia"
lia.familyName = "Prado"

print("1ª vez:", pendencias.anotar(user: "001234", nome: lia).nome ?? "sem nome")
print("2ª vez:", pendencias.anotar(user: "001234", nome: nil).nome ?? "sem nome")
```

```text
1ª vez: Lia Prado
2ª vez: Lia Prado
```

## Ela ainda quer?

A pessoa pode ir aos Ajustes e parar de usar a conta da Apple no seu aplicativo. Ao abrir, pergunte:

```swift EstadoDaConta.swift
import AuthenticationServices

func aindaPodeEntrar(user: String) async -> Bool {
    let provedor = ASAuthorizationAppleIDProvider()
    let estado = try? await provedor.credentialState(forUserID: user)
    return estado != .revoked && estado != .notFound
}
```

Se a resposta for não, encerre a sessão com calma e mostre a tela de entrada. Repare no `try?`: uma falha de rede vira `nil`, e **não** expulsa ninguém.

## É obrigatório?

Depende. A regra 4.8 da App Store vale para quem usa **login de terceiros**, como Google ou Facebook, na conta principal. Nesse caso, é preciso oferecer também uma opção que peça só nome e e-mail, deixe esconder o e-mail e não use os dados para anúncio sem consentimento. Entrar com a Apple cumpre os três pontos. Quem só tem login próprio não precisa.

Há outra regra, a 5.1.1(v): se o aplicativo **cria** conta, ele precisa deixar **apagar** a conta ali dentro.

> [!sim] Ofereça a conta que já existe
>
> Quem já tinha cadastro com senha pode tocar no botão novo e criar uma segunda conta vazia. Logo depois da entrada, pergunte: “já tinha uma horta aqui?”, e ofereça juntar as duas.

> [!nao] O e-mail não é a identidade
>
> A pessoa pode esconder, e o endereço de repasse pode ser desligado. Ligue a conta ao **`user`**, que não muda. E trate o e-mail como um contato, que pode falhar.

> [!atencao] Teste a primeira vez de novo
>
> Para o nome voltar a aparecer, desfaça a ligação nos Ajustes do iPhone, em **Início de sessão com a Apple**, dentro da sua conta. Apagar o aplicativo não basta.
