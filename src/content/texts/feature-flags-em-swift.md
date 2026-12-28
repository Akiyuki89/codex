> [!definicao]
>
> Uma **feature flag**, ou chave de funcionalidade, é uma pergunta de sim ou não que o código faz antes de usar um caminho: “a ficha nova está ligada para esta pessoa?”. A resposta pode vir de fora, de um arquivo no seu servidor. Assim, dá para ligar para poucos, observar e desligar **sem publicar** outra versão.

> [!analogia] Os disjuntores do quadro de luz
>
> Cada parte da casa tem o seu **disjuntor**. Deu cheiro de queimado na cozinha? Desliga **só** a cozinha, e o resto da casa segue. Instalou um chuveiro novo? Liga, observa, e deixa ligado. Um quadro bom tem **etiqueta** em cada chave. O da casa velha tem quinze sem nome, metade sem uso, e ninguém tem coragem de mexer.

```animacao
quadro-de-luz-sw
```

## Por que no iPhone faz mais falta

Num site, o conserto entra no ar em minutos. No iPhone, a correção passa pela revisão da App Store, e depois cada pessoa ainda precisa **atualizar**. Uma versão com defeito fica meses em aparelhos por aí. A chave é o jeito de desligar um pedaço em quem já instalou.

| Uso | Dura |
| --- | --- |
| **Liberação**: ligar aos poucos um recurso novo | Semanas |
| **Emergência** (kill switch): desligar algo que depende de um serviço frágil | Enquanto o serviço existir |
| **Experimento**: comparar dois caminhos | O tempo do experimento |
| **Permissão**: recurso do plano pago | Não é chave: é regra, com [StoreKit](/conceitos/compras-no-aplicativo-com-storekit-em-swift) |

## As chaves, com nome e data

Nada de texto solto espalhado. Um `enum` lista todas, e cada uma traz a ficha dela:

```swift Chaves.swift
import Foundation

enum Chave: String, CaseIterable, Sendable {
    case fichaNova = "ficha_nova"
    case identificarPorFoto = "identificar_por_foto"

    /// Vale quando não há resposta do servidor. Escolha o lado seguro.
    var padrao: Bool {
        switch self {
        case .fichaNova: false            // novidade: começa desligada
        case .identificarPorFoto: true    // já é estável: a chave só serve para desligar
        }
    }

    /// Depois deste dia, a chave precisa sair do código.
    var venceEm: String {
        switch self {
        case .fichaNova: "2027-03-01"
        case .identificarPorFoto: "2027-12-31"
        }
    }
}
```

O **padrão** é a decisão mais importante. Ele vale na primeira abertura, sem internet e quando o servidor falha.

## A mesma pessoa, o mesmo lado

Queremos ligar a ficha nova para 10% das pessoas. Um sorteio a cada abertura faria a tela mudar de cara todo dia. A conta precisa ser **estável**: mistura o nome da chave com um identificador da instalação e tira um número de 0 a 99.

O `Hasher` do Swift não serve: ele usa uma semente **diferente a cada execução**, de propósito. Escrevemos uma mistura simples, a FNV-1a:

```swift Lote.swift
/// Um número de 0 a 99, sempre o mesmo para a mesma chave e a mesma instalação.
func lote(_ chave: Chave, instalacao: String) -> Int {
    var mistura: UInt64 = 0xcbf2_9ce4_8422_2325
    for byte in "\(chave.rawValue):\(instalacao)".utf8 {
        mistura ^= UInt64(byte)
        mistura &*= 0x0000_0100_0000_01b3
    }
    mistura ^= mistura >> 32          // espalha os bits de cima
    return Int(mistura % 100)
}
```

Vamos conferir com 100 mil instalações inventadas:

```swift main.swift
let instalacoes = (1...100_000).map { "aparelho-\($0)" }

func ligados(_ chave: Chave, _ porcento: Int) -> Set<String> {
    Set(instalacoes.filter { lote(chave, instalacao: $0) < porcento })
}

let dez = ligados(.fichaNova, 10)
let vinteCinco = ligados(.fichaNova, 25)
let outraChave = ligados(.identificarPorFoto, 10)

print("10% ligou", dez.count, "de", instalacoes.count)
print("25% ligou", vinteCinco.count)
print("quem estava nos 10% continua nos 25%:", dez.isSubset(of: vinteCinco))
print("nos 10% das duas chaves ao mesmo tempo:", dez.intersection(outraChave).count)
```

```text
10% ligou 10097 de 100000
25% ligou 25128
quem estava nos 10% continua nos 25%: true
nos 10% das duas chaves ao mesmo tempo: 1048
```

Três propriedades apareceram na saída, e cada uma importa:

- A fatia sai **perto** de 10%, e não exata.
- Ao subir de 10 para 25, ninguém que já tinha o recurso o perde.
- As duas chaves pegam pessoas **diferentes**: só perto de 1% cai nas duas. Por isso o nome da chave entra na mistura. Sem ele, os mesmos 10% seriam cobaia de tudo.

## De onde vem a resposta

A ordem vai do mais específico ao mais geral: o que o testador forçou, o que o servidor mandou, o padrão.

```swift Interruptores.swift
struct Regra: Codable, Equatable, Sendable {
    let porcento: Int
    var versaoMinima: Int? = nil       // número do build
}

struct Interruptores: Sendable {
    let instalacao: String
    let build: Int
    var remotas: [String: Regra] = [:]
    var forcadas: [Chave: Bool] = [:]  // só nas versões de teste

    func ligada(_ chave: Chave) -> Bool {
        if let forcada = forcadas[chave] { return forcada }
        guard let regra = remotas[chave.rawValue] else { return chave.padrao }
        if let minima = regra.versaoMinima, build < minima { return false }
        return lote(chave, instalacao: instalacao) < regra.porcento
    }
}
```

```swift main.swift
let json = #"{ "ficha_nova": { "porcento": 100, "versaoMinima": 120 }, "identificar_por_foto": { "porcento": 0 }, "chave_do_futuro": { "porcento": 50 } }"#
let remotas = try JSONDecoder().decode([String: Regra].self, from: Data(json.utf8))

func mostrar(_ nota: String, _ interruptores: Interruptores) {
    print(nota, Chave.allCases.map { "\($0): \(interruptores.ligada($0) ? "sim" : "não")" }.joined(separator: ", "))
}
mostrar("sem internet      ", Interruptores(instalacao: "a1", build: 118))
mostrar("build 118         ", Interruptores(instalacao: "a1", build: 118, remotas: remotas))
mostrar("build 120         ", Interruptores(instalacao: "a1", build: 120, remotas: remotas))
mostrar("testador forçou   ", Interruptores(instalacao: "a1", build: 118, remotas: remotas, forcadas: [.fichaNova: true]))
```

```text
sem internet       fichaNova: não, identificarPorFoto: sim
build 118          fichaNova: não, identificarPorFoto: não
build 120          fichaNova: sim, identificarPorFoto: não
testador forçou    fichaNova: sim, identificarPorFoto: não
```

A versão mínima evita um acidente clássico: ligar para todos um recurso que, na versão antiga, ainda tinha um defeito. E a chave desconhecida, `chave_do_futuro`, é ignorada sem erro. O aplicativo velho vai encontrar chaves que não conhece, e isso é normal.

## Buscar sem atrasar ninguém

| Momento | O que fazer |
| --- | --- |
| Abertura | Usar as regras **guardadas** da última vez, na hora |
| Logo depois, por trás | Buscar as novas e guardar |
| Próxima abertura | Usar as novas |

Trocar as chaves no meio do uso faz a tela mudar debaixo do dedo. Só a de **emergência** merece valer imediatamente. E nunca segure a tela inicial esperando a resposta: se o servidor de chaves cair, o aplicativo inteiro cai junto.

## Usar num lugar só

```swift MontarFicha.swift
import SwiftUI

struct FichaDaPlanta: View {
    let id: Int
    @Environment(\.interruptores) private var interruptores

    var body: some View {
        if interruptores.ligada(.fichaNova) {
            FichaNova(id: id)
        } else {
            FichaAntiga(id: id)
        }
    }
}
```

O `if` fica na **porta** do recurso. As duas fichas nem sabem que a chave existe. No dia de apagar, some um `if` e um arquivo. Com a chave lida em vinte lugares, ninguém tem coragem de tirá-la.

A instalação ganha um `UUID` guardado no [UserDefaults](/conceitos/userdefaults-em-swift). Não use nome, e-mail nem dado do aparelho para isso.

## O que a App Store aceita

- **Pode** ligar e desligar o que já veio dentro do aplicativo.
- **Não pode** baixar código que cria funções novas. É a regra 2.5.2.
- **Não pode** esconder da revisão um recurso adormecido. As regras 2.3.1 e 2.5.19 pedem que tudo seja descrito e acessível a quem revisa. Conte nas notas da revisão o que está atrás de chave e como ligar.

Isso é diferente da [liberação em fases](/conceitos/liberacao-em-fases-em-swift) da loja, que espalha a **versão** aos poucos. As duas combinam: a loja entrega a versão, e a chave liga o recurso.

## Chave vencida

Uma chave dobra os caminhos do código. Com dez, são mais de mil combinações, e ninguém testa mil. A data em `venceEm` vira um teste:

```swift main.swift
func vencidas(em hoje: String) -> [Chave] { Chave.allCases.filter { $0.venceEm < hoje } }

print("em 2026-12-28:", vencidas(em: "2026-12-28").map(\.rawValue))
print("em 2027-03-15:", vencidas(em: "2027-03-15").map(\.rawValue))
```

```text
em 2026-12-28: []
em 2027-03-15: ["ficha_nova"]
```

No dia 2 de março, o teste falha e alguém precisa escolher: apagar o caminho velho ou dar um motivo para adiar. Comparar datas como texto funciona porque o formato é ano, mês e dia, com zeros.

> [!sim] Teste os dois lados
>
> Enquanto a chave existir, os dois caminhos estão em uso. Rode os testes do recurso com ela ligada **e** desligada. Com as chaves [injetadas](/conceitos/injecao-de-dependencia-em-swift), é um argumento a mais no teste.

> [!nao] Chave não é cofre
>
> Quem quiser vê as chaves no tráfego e no aplicativo. Não ponha senha nem segredo no arquivo remoto, e não conte com ela para proteger um recurso pago. Quem confere pagamento é o servidor.

> [!atencao] Uma tela escondida para testadores
>
> No TestFlight, uma lista de chaves com três opções, “padrão, ligada, desligada”, poupa horas de quem testa. Deixe-a fora da versão da loja com uma [condição de compilação](/conceitos/targets-schemes-e-configuracoes-em-swift).
