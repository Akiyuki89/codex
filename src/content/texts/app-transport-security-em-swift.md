> [!definicao]
>
> **App Transport Security**, ou **ATS**, é uma regra do iOS para as conversas do aplicativo com a internet. Só passa conexão **cifrada**, com `https`, um protocolo recente (TLS 1.2 ou mais novo) e um certificado válido. O que não atende é **bloqueado**. Ela vem ligada: você não precisa fazer nada para tê-la.

> [!analogia] O cartão-postal
>
> Você escreve “cheguei bem” num cartão-postal, e tudo certo. Mas quem escreveria a senha do banco num? O carteiro lê, o vizinho lê, quem separa a correspondência lê, e **alguém pode até riscar e escrever outra coisa**. Para isso existe o envelope fechado. O ATS é um correio que se recusa a aceitar cartão-postal.

```animacao
cartao-postal-sw
```

## O que ele evita

No Wi-Fi do café, quem controla o roteador vê o que passa. Com `http`, vê o token de acesso, a lista de plantas e as fotos. E pode **trocar a resposta** no caminho. Com `https`, vê só que houve uma conversa com `api.exemplo.br`.

Nem a ideia “isto aqui não é segredo” se sustenta: uma lista de espécies alterada no caminho já põe texto de outra pessoa dentro do seu aplicativo.

## O erro

Um endereço com `http://` falha assim:

```swift Buscar.swift
import Foundation

func buscarEspecies() async {
    do {
        let (dados, _) = try await URLSession.shared.data(from: URL(string: "http://api.exemplo.br/especies")!)
        print(dados.count)
    } catch let erro as URLError where erro.code == .appTransportSecurityRequiresSecureConnection {
        print("faltou o s: o ATS bloqueou")
    } catch {
        print(error)
    }
}
```

No console, a mensagem do sistema é longa: *App Transport Security has blocked a cleartext HTTP (http://) resource load since it is insecure*. O código do erro é **-1022**.

Na maior parte das vezes, o conserto tem **uma letra**: `https`.

## O que o servidor precisa ter

| Item | O mínimo aceito |
| --- | --- |
| Protocolo | TLS 1.2 |
| Chave do certificado | RSA de 2048 bits, ou curva elíptica (ECC) de 256 |
| Assinatura do certificado | SHA-256 |
| Cifra | AES de 128 ou de 256 bits |
| Troca de chaves | ECDHE, que cria uma chave nova a cada conversa |

O último item tem nome: ***forward secrecy***, sigilo para a frente. Quem gravar a conversa hoje e roubar a chave do servidor daqui a um ano não consegue ler a gravação.

Você não precisa decorar a tabela. Qualquer serviço de hospedagem atual já atende. Quando um `https` falha mesmo assim, o Mac tem uma ferramenta que testa o servidor com cada combinação de exceções e diz qual exigência ele não cumpre:

```bash
nscurl --ats-diagnostics --verbose https://api.exemplo.br
```

## Quando o servidor não é seu

A estação de tempo da cooperativa só fala `http`, e ninguém vai consertá-la. Abra uma exceção **só para ela**, no `Info.plist`:

```text Info.plist
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSExceptionDomains</key>
    <dict>
        <key>estacao.exemplo.br</key>
        <dict>
            <key>NSExceptionAllowsInsecureHTTPLoads</key>
            <true/>
        </dict>
    </dict>
</dict>
```

O nome do domínio vai em minúsculas, sem porta e sem `*`. Para incluir os subdomínios, acrescente `NSIncludesSubdomains`.

| Exceção | Abre | Justificar para a loja? |
| --- | --- | --- |
| `NSExceptionAllowsInsecureHTTPLoads` | `http` em **um** domínio | Sim |
| `NSExceptionMinimumTLSVersion` | TLS antigo em um domínio | Sim |
| `NSExceptionRequiresForwardSecrecy` = não | Troca de chaves antiga em um domínio | Não |
| `NSAllowsArbitraryLoadsInWebContent` | Páginas dentro de uma *web view* | Sim |
| `NSAllowsArbitraryLoadsForMedia` | Áudio e vídeo | Sim |
| `NSAllowsArbitraryLoads` | **Tudo** | Sim |
| `NSAllowsLocalNetworking` | Aparelhos da rede de casa | Não |

Cuidado com a `NSAllowsArbitraryLoads`. Ela aparece em muita resposta de fórum, resolve o erro na hora e **desliga a proteção do aplicativo inteiro**.

## Um fiscal para o Info.plist

Essas chaves entram “só para testar” e ficam. Um programa pequeno na [integração contínua](/conceitos/ci-cd-com-xcode-cloud) lê o arquivo e avisa:

```swift Fiscal.swift
import Foundation

struct InfoPlist: Decodable {
    struct ATS: Decodable {
        var NSAllowsArbitraryLoads: Bool?
        var NSAllowsArbitraryLoadsInWebContent: Bool?
        var NSExceptionDomains: [String: Dominio]?
    }
    struct Dominio: Decodable {
        var NSExceptionAllowsInsecureHTTPLoads: Bool?
        var NSExceptionMinimumTLSVersion: String?
    }
    var NSAppTransportSecurity: ATS?
}

func avisos(_ plist: Data, permitidos: Set<String>) throws -> [String] {
    guard let ats = try PropertyListDecoder().decode(InfoPlist.self, from: plist).NSAppTransportSecurity else { return [] }
    var avisos: [String] = []
    if ats.NSAllowsArbitraryLoads == true { avisos.append("GRAVE: o ATS está desligado para tudo") }
    if ats.NSAllowsArbitraryLoadsInWebContent == true { avisos.append("páginas web sem proteção: justifique") }
    for (nome, dominio) in (ats.NSExceptionDomains ?? [:]).sorted(by: { $0.key < $1.key }) {
        if dominio.NSExceptionAllowsInsecureHTTPLoads == true, !permitidos.contains(nome) {
            avisos.append("\(nome): http liberado sem combinar")
        }
        if let tls = dominio.NSExceptionMinimumTLSVersion { avisos.append("\(nome): aceita \(tls)") }
        if nome != nome.lowercased() || nome.contains("*") || nome.contains(":") {
            avisos.append("\(nome): nome inválido, a exceção não vale")
        }
    }
    return avisos
}
```

```swift main.swift
let arquivo = Data("""
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict><key>NSAppTransportSecurity</key><dict>
  <key>NSAllowsArbitraryLoads</key><true/>
  <key>NSExceptionDomains</key><dict>
    <key>estacao.exemplo.br</key><dict><key>NSExceptionAllowsInsecureHTTPLoads</key><true/></dict>
    <key>*.antigo.exemplo.br</key><dict><key>NSExceptionAllowsInsecureHTTPLoads</key><true/></dict>
  </dict>
</dict></dict></plist>
""".utf8)

for aviso in try avisos(arquivo, permitidos: ["estacao.exemplo.br"]) { print("-", aviso) }
```

```text
- GRAVE: o ATS está desligado para tudo
- *.antigo.exemplo.br: http liberado sem combinar
- *.antigo.exemplo.br: nome inválido, a exceção não vale
```

A estação não aparece na lista: ela foi **combinada**. O asterisco aparece duas vezes, e a segunda é a mais traiçoeira. Quem escreveu acha que abriu a exceção, e ela não vale.

## O servidor da sua mesa

Durante o desenvolvimento, `http://localhost:8080` no simulador passa sem exceção. Num iPhone de verdade, `localhost` é o próprio iPhone, e você usa o endereço do computador na rede.

- **Nome `.local`**, como `http://mesa.local:8080`: passa.
- **Número**, como `192.168.0.12`: passava até o iOS 16. **Do iOS 17 em diante, é bloqueado**. Use o nome `.local`, ou ponha o número em `NSExceptionDomains`, só na [configuração de desenvolvimento](/conceitos/targets-schemes-e-configuracoes-em-swift).

> [!sim] Conserte o servidor primeiro
>
> Certificados válidos são gratuitos e renovados sozinhos em quase todo serviço de hospedagem. Uma hora lá vale para todos os aplicativos e sites que usam aquele endereço.

> [!nao] Não deixe a exceção de teste ir para a loja
>
> Ponha-a no `Info.plist` da configuração Debug. Assim, a versão publicada nem sabe que ela existiu.

> [!atencao] O ATS não olha tudo
>
> Ele protege o que passa pelo `URLSession`. Quem abre conexões com a biblioteca Network, ou traz uma biblioteca de rede em C, cuida da própria segurança. E ele garante o **caminho**: dentro do aparelho, o cuidado é [outro](/conceitos/dados-sensiveis-no-aparelho-em-swift).
