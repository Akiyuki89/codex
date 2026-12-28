> [!definicao]
>
> **Restaurar a navegação** é reabrir o aplicativo **na tela em que a pessoa estava**. O sistema encerra aplicativos em segundo plano para liberar memória, sem avisar. Para a pessoa, nada foi fechado. **`@SceneStorage`** é um [estado](/conceitos/state-e-binding-em-swift) que o sistema guarda e devolve na próxima abertura.

> [!analogia] O marcador de página
>
> Você lê na cama, põe o **marcador** e dorme. O livro foi fechado, alguém o pôs na estante. Amanhã, você abre **na mesma página**. O marcador não guarda o livro nem a história: guarda **onde você parou**. E, se arrancaram aquela página, você não joga o livro fora. Volta ao índice.

```animacao
marcador-de-pagina-sw
```

## O caso simples

```swift Principal.swift
import SwiftUI

enum Aba: String { case horta, calendario, loja }

struct Principal: View {
    @SceneStorage("aba") private var aba: Aba = .horta

    var body: some View {
        TabView(selection: $aba) {
            Tab("Horta", systemImage: "leaf", value: .horta) { TelaDaHorta() }
            Tab("Loja", systemImage: "cart", value: .loja) { TelaDaLoja() }
        }
    }
}
```

O uso é igual ao de `@State`, com um nome a mais. Ele aceita números, `Bool`, `String`, `URL`, `Data` e enums com valor de texto ou inteiro. No iPad, cada janela guarda o **seu**.

## Guardar o caminho inteiro

O caminho é uma lista de [rotas](/conceitos/navegacao-com-tipos-em-swift). Se a rota segue [`Codable`](/conceitos/codable-em-swift), a lista vira `Data` e volta. Esta parte roda sem tela:

```swift Caminho.swift
import Foundation

enum Rota: Hashable, Codable {
    case planta(Int)
    case fotos(planta: Int)
}

struct Caminho {
    static func guardar(_ rotas: [Rota]) -> Data? {
        try? JSONEncoder().encode(rotas)
    }

    static func restaurar(_ dados: Data?, existe: (Int) -> Bool) -> [Rota] {
        guard let dados, let rotas = try? JSONDecoder().decode([Rota].self, from: dados)
        else { return [] }
        var boas: [Rota] = []
        for rota in rotas {
            switch rota {
            case .planta(let id), .fotos(let id):
                guard existe(id) else { return boas }
            }
            boas.append(rota)
        }
        return boas
    }
}
```

```swift main.swift
let dados = Caminho.guardar([.planta(7), .fotos(planta: 7)])
print(String(decoding: dados!, as: UTF8.self))

print("tudo no lugar: ", Caminho.restaurar(dados, existe: { _ in true }).count, "telas")
print("planta apagada:", Caminho.restaurar(dados, existe: { $0 != 7 }).count, "telas")

let deOutraVersao = Data(#"[{"planta":{"_0":7}},{"video":{"_0":3}}]"#.utf8)
print("rota estranha: ", Caminho.restaurar(deOutraVersao, existe: { _ in true }).count, "telas")
print("primeira vez:  ", Caminho.restaurar(nil, existe: { _ in true }).count, "telas")
```

```text
[{"planta":{"_0":7}},{"fotos":{"planta":7}}]
tudo no lugar:  2 telas
planta apagada: 0 telas
rota estranha:  0 telas
primeira vez:   0 telas
```

Quatro situações reais, e nenhuma derruba o aplicativo. A terceira merece atenção: um **único** caso desconhecido fez a leitura inteira falhar, e a pessoa caiu na raiz. Isso acontece quando você **renomeia** um caso do enum entre duas versões.

## Ligar à tela

```swift ComMemoria.swift
struct TelaComMemoria: View {
    @SceneStorage("caminho") private var guardado: Data?
    @State private var caminho: [Rota] = []
    let horta: Horta

    var body: some View {
        NavigationStack(path: $caminho) {
            TelaDaHorta()
        }
        .onAppear {
            caminho = Caminho.restaurar(guardado) { horta.tem($0) }
        }
        .onChange(of: caminho) {
            guardado = Caminho.guardar(caminho)
        }
    }
}
```

Se o seu caminho é um `NavigationPath`, ele tem a propriedade **`codable`**. Ela devolve algo que se grava, ou `nil` quando algum valor da pilha não é `Codable`.

## O que vai em cada lugar

| O quê | Onde |
| --- | --- |
| Aba, caminho, filtro, texto da busca | `@SceneStorage` |
| Preferências, como a unidade da rega | [`@AppStorage`](/conceitos/userdefaults-em-swift) |
| Plantas, regas, fotos | [Banco de dados](/conceitos/swiftdata) ou arquivos |
| Senha, token | [Keychain](/conceitos/keychain-em-swift) |

O `@SceneStorage` é para **pouca coisa**. A Apple avisa que ele não promete **quando** grava, que valores grandes deixam o aplicativo lento e que nada sigiloso deve ir ali. Se a pessoa fecha a janela de vez, o que havia ali é apagado.

## Testar

Encerrar o aplicativo arrastando-o para cima no seletor **apaga** o estado guardado, de propósito. Para testar: vá para a tela de início, volte ao Xcode, pare a execução e rode de novo.

> [!sim] Guarde o rascunho também
>
> Quem escreveu três linhas de anotação e atendeu o telefone quer achá-las na volta. Um texto curto cabe no `@SceneStorage`. É o tipo de cuidado que ninguém elogia, e cuja falta todos notam.

> [!nao] Não restaure o que já passou
>
> Um alerta, um menu aberto ou o meio de uma compra não devem voltar no dia seguinte. Restaure **lugares**, e não interrupções.

> [!atencao] Voltar nem sempre é bom
>
> Depois de duas semanas, a pessoa talvez não lembre por que estava nas fotos da salsa. Alguns aplicativos guardam a data junto e, passado um tempo, abrem no início. É uma escolha sua, e vale pensar nela.
