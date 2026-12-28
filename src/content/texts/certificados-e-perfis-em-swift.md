> [!definicao]
>
> **Assinar** um aplicativo é carimbá-lo com uma chave que só o seu time tem. O **certificado** é o documento da Apple que diz de quem é essa chave. O **perfil de provisionamento** (*provisioning profile*) é a autorização completa: quem assina, qual aplicativo, em quais aparelhos, até quando e com quais permissões. O iPhone confere tudo isso antes de abrir.

> [!analogia] A viagem internacional
>
> No aeroporto, conferem três papéis. O **passaporte** diz quem você é: é o certificado. O **visto** diz o que você pode fazer naquele país: trabalhar, estudar, só passear. São as permissões. E a **lista de passageiros** diz quem embarca **neste** voo: são os aparelhos. Um passaporte ótimo, sem visto, não embarca. E papel vencido também não.

```animacao
passaporte-visto-lista-sw
```

## Por que existe

No computador, você baixa um programa e roda. No iPhone, não: **todo** código de terceiros precisa de autorização da Apple. É o que impede um aplicativo alterado por alguém de se passar pelo seu, e o que permite bloquear um golpe já espalhado.

## As quatro peças

| Peça | O que é | Exemplo |
| --- | --- | --- |
| **App ID** | O nome único do aplicativo, com o código do time na frente | `A1B2C3D4E5.br.com.exemplo.horta` |
| **Certificado** | Um documento assinado pela Apple, com a sua chave pública | *Apple Development*, *Apple Distribution* |
| **Chave privada** | O carimbo. Fica nas Chaves do Mac que a criou | Ninguém mais tem |
| **Perfil** | O arquivo que amarra tudo | `.mobileprovision` |

E as **permissões especiais** (*entitlements*): avisos, compras, HealthKit, grupo compartilhado com o widget. O perfil traz a lista do que é **permitido**. O aplicativo declara o que **usa**. Tudo o que ele usa precisa estar na lista.

## Desenvolver e distribuir

| | Desenvolvimento | Distribuição |
| --- | --- | --- |
| Certificado | *Apple Development*, um por pessoa | *Apple Distribution*, um por time |
| Quem cria | Qualquer pessoa do time, pelo Xcode | Dono da conta ou administrador |
| Onde roda | Nos aparelhos registrados | TestFlight e loja; ou *Ad Hoc*, numa lista de aparelhos |
| Aceita o depurador | Sim | Não |

Cada conta registra até **100 iPhones por ano** da assinatura, e o mesmo número de iPads. Desligar um aparelho da lista não devolve a vaga: ela só volta na renovação. Para testar com muita gente, o caminho é o [TestFlight](/conceitos/testflight-em-swift), que não usa essa lista.

Sem pagar o programa, dá para testar no próprio iPhone com a conta gratuita. O perfil vence em **7 dias**, e aí é preciso instalar de novo.

## O que o iPhone confere

O modelo abaixo usa assinatura digital de verdade, com o [CryptoKit](/conceitos/cryptokit-em-swift), e as cinco perguntas do perfil. A Apple tem uma chave; o time, outra.

```swift Assinatura.swift
import CryptoKit
import Foundation

struct Perfil: Codable {
    var quem: [Data]              // chaves públicas dos certificados aceitos
    var qual: String              // App ID
    var onde: [String]            // aparelhos registrados
    var ate: Int                  // dia em que vence
    var pode: Set<String>         // permissões liberadas

    var texto: Data {
        let c = JSONEncoder(); c.outputFormatting = .sortedKeys
        return (try? c.encode(self)) ?? Data()
    }
}
struct Pacote {
    var id: String
    var usa: Set<String>
    var codigo: Data
    var perfil: Perfil
    var carimboDaApple: Data      // assinatura do perfil
    var chaveDoTime: Data         // vem dentro do certificado
    var carimboDoTime: Data       // assinatura do código
}

func abrir(_ p: Pacote, aparelho: String, hoje: Int, apple: P256.Signing.PublicKey) -> String {
    func confere(_ chave: P256.Signing.PublicKey, _ carimbo: Data, _ dados: Data) -> Bool {
        guard let a = try? P256.Signing.ECDSASignature(rawRepresentation: carimbo) else { return false }
        return chave.isValidSignature(a, for: dados)
    }
    guard confere(apple, p.carimboDaApple, p.perfil.texto) else { return "o perfil não foi assinado pela Apple" }
    guard p.perfil.quem.contains(p.chaveDoTime) else { return "certificado fora do perfil" }
    guard let time = try? P256.Signing.PublicKey(rawRepresentation: p.chaveDoTime),
          confere(time, p.carimboDoTime, p.codigo) else { return "o código foi alterado depois de assinado" }
    guard p.id == p.perfil.qual else { return "o perfil é de outro aplicativo" }
    guard hoje <= p.perfil.ate else { return "o perfil venceu" }
    guard p.perfil.onde.contains(aparelho) else { return "aparelho fora da lista" }
    let sobra = p.usa.subtracting(p.perfil.pode)
    return sobra.isEmpty ? "abre" : "permissão não autorizada: \(sobra.sorted().joined(separator: ", "))"
}
```

```swift main.swift
let apple = P256.Signing.PrivateKey(), time = P256.Signing.PrivateKey()
let id = "A1B2C3D4E5.br.com.exemplo.horta"
let perfil = Perfil(quem: [time.publicKey.rawRepresentation], qual: id, onde: ["iPhone da Ana"], ate: 365, pode: ["avisos"])
let codigo = Data("regar as plantas".utf8)
let bom = Pacote(id: id, usa: ["avisos"], codigo: codigo, perfil: perfil,
                 carimboDaApple: try apple.signature(for: perfil.texto).rawRepresentation,
                 chaveDoTime: time.publicKey.rawRepresentation,
                 carimboDoTime: try time.signature(for: codigo).rawRepresentation)

@MainActor func teste(_ nome: String, em aparelho: String = "iPhone da Ana", dia: Int = 10, _ muda: (inout Pacote) -> Void = { _ in }) {
    var p = bom; muda(&p)
    print(nome, "→", abrir(p, aparelho: aparelho, hoje: dia, apple: apple.publicKey))
}
teste("tudo certo")
teste("outro iPhone", em: "iPhone do Beto")
teste("um ano depois", dia: 366)
teste("quer o HealthKit") { $0.usa.insert("saude") }
teste("código trocado") { $0.codigo = Data("copiar a agenda".utf8) }
teste("lista editada à mão") { $0.perfil.onde.append("iPhone do Beto") }
```

```text
tudo certo → abre
outro iPhone → aparelho fora da lista
um ano depois → o perfil venceu
quer o HealthKit → permissão não autorizada: saude
código trocado → o código foi alterado depois de assinado
lista editada à mão → o perfil não foi assinado pela Apple
```

A última linha explica por que ninguém “conserta” um perfil num editor de texto: mudar uma letra quebra o carimbo da Apple.

E a loja? Ao publicar, a Apple confere a sua assinatura e **assina de novo** com a dela. O aplicativo que o cliente baixa não leva perfil. Por isso ele não para de abrir quando o **seu** certificado vence.

## Na prática: deixe o Xcode fazer

Na aba **Signing & Capabilities** do target, marque *Automatically manage signing* e escolha o time. O Xcode cria o certificado, registra o aparelho ligado no cabo, gera o perfil e o renova quando você acrescenta uma *capability*.

Para distribuir, a Apple pode guardar o certificado **na nuvem**, e a chave privada nunca passa pelo seu Mac. É o que acontece no envio pelo Xcode, quando não há um certificado de distribuição instalado, e no [Xcode Cloud](/conceitos/ci-cd-com-xcode-cloud).

A assinatura manual faz sentido em três casos: um servidor de integração próprio, várias empresas na mesma máquina, ou uma permissão especial aprovada pela Apple. Nesses, um cofre como o [`match`, do fastlane](/conceitos/fastlane-em-swift), evita que cada pessoa crie o seu.

## Decifrar os erros

| Mensagem | Quase sempre é |
| --- | --- |
| *No profiles for “…” were found* | Identificador digitado errado, ou o time não escolhido |
| *Provisioning profile doesn’t include signing certificate* | O perfil é antigo, e o seu certificado é novo |
| *Provisioning profile doesn’t include the … entitlement* | A *capability* existe no projeto e falta no App ID |
| *Private key is not installed* | O certificado está aí; a chave ficou no Mac de quem o criou |
| *Untrusted Developer*, no iPhone | Conta gratuita: autorize em Ajustes > Geral > VPN e Gerenciamento de Dispositivo |

Para ver o que um perfil traz, no terminal do Mac:

```bash
security cms -D -i Horta.mobileprovision
codesign --display --entitlements - MinhaHorta.app
```

> [!sim] Guarde a chave em dois lugares
>
> Exporte o certificado de distribuição com a chave num arquivo `.p12`, com senha, no cofre do time. Se o único Mac que a tem quebrar, o time refaz tudo.

> [!sim] Anote quando vence
>
> Certificado e perfil duram cerca de um ano, e a assinatura do programa também. Um lembrete um mês antes evita a sexta-feira sem poder publicar.

> [!nao] Não revogue para ver se resolve
>
> Revogar o certificado do time derruba **todos** os perfis que o usam, inclusive os do servidor. Leia o erro antes.

> [!atencao] O `.p12` é a identidade do time
>
> Quem tem o arquivo e a senha assina em nome da empresa. Nunca no repositório, nunca por mensagem.
