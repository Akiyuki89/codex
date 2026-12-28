> [!definicao]
>
> **CloudKit** é o serviço da Apple que guarda dados do aplicativo no **iCloud**. A pessoa já está identificada pela conta dela, sem tela de login. O que ela planta no iPhone aparece no iPad, e você não mantém servidor nenhum.

> [!analogia] O armário do clube pago pelo sócio
>
> O clube oferece armários. O do sócio é **dele**: só ele abre, ele paga o tamanho, e o funcionário **não sabe** o que há dentro. No corredor há também um **mural**, que todos leem, e esse fica por conta do clube. O sócio que ainda não fez a carteirinha lê o mural, mas não tem armário.

```animacao
armario-do-clube-sw
```

## Os três bancos

| Banco | Quem vê | De quem é a cota | Sem conta iCloud |
| --- | --- | --- | --- |
| Privado | Só a pessoa | Da pessoa | Não funciona |
| Público | Todos que usam o aplicativo | Do aplicativo | Só leitura |
| Compartilhado | Quem ela convidou | De quem convidou | Não funciona |

O diário da horta vai no **privado**. A lista de espécies, igual para todos, cabe no **público**. Você, que fez o aplicativo, não consegue ler o banco privado de ninguém. É uma ótima notícia para a privacidade, e uma dificuldade quando alguém pede ajuda.

## O caminho curto: SwiftData

No Xcode, em **Signing & Capabilities**, acrescente **iCloud** com CloudKit marcado e **Background Modes** com **Remote notifications**. É preciso uma conta paga de desenvolvedor. O SwiftData lê essa configuração e passa a sincronizar. Para escolher o recipiente à mão:

```swift Armario.swift
import SwiftData

let ajustes = ModelConfiguration(
    cloudKitDatabase: .private("iCloud.br.com.exemplo.horta")
)
let armario = try ModelContainer(for: Planta.self, configurations: ajustes)
```

Em troca, o modelo precisa seguir regras, porque as mudanças chegam **fora de ordem**:

| Regra | Por quê |
| --- | --- |
| Nada de `.unique` | Dois aparelhos sem rede podem criar o mesmo nome |
| Toda relação **opcional** | A rega pode chegar antes da planta |
| Todo campo com valor padrão ou opcional | O registro pode vir de uma versão que não o conhece |
| Nada de `deleteRule: .deny` | O servidor não consegue conferir na hora |
| Depois da produção, só **acrescentar** | O iCloud não apaga nem muda campos publicados |

```swift Planta.swift
@Model
final class Planta {
    var nome: String = ""
    var plantadaEm: Date = Date.now
    @Relationship(deleteRule: .cascade, inverse: \Rega.planta)
    var regas: [Rega]? = []

    init(nome: String) { self.nome = nome }
}
```

## Dois ambientes

O CloudKit tem **Development** e **Production**. Durante o desenvolvimento, gravar um campo novo o cria. Em produção, o servidor **recusa** o que não conhece. Antes de publicar, entre no CloudKit Console e promova o esquema. É o erro clássico: tudo funciona na sua mesa e nada sincroniza no TestFlight, que usa o ambiente de produção. O simulador só alcança o de desenvolvimento.

## Sem SwiftData: registros

A unidade do CloudKit é o **`CKRecord`**, um dicionário com um tipo e um id:

```swift Registro.swift
import CloudKit

func publicar(_ nome: String, id: UUID) async throws {
    let recipiente = CKContainer(identifier: "iCloud.br.com.exemplo.horta")
    guard try await recipiente.accountStatus() == .available else {
        throw SemICloud()
    }
    let registro = CKRecord(recordType: "Planta",
                            recordID: CKRecord.ID(recordName: id.uuidString))
    registro["nome"] = nome
    _ = try await recipiente.privateCloudDatabase.save(registro)
}

struct SemICloud: Error {}
```

Cada registro leva até **1 MB**, sem contar os `CKAsset`, que são arquivos à parte. A foto da planta é um asset.

Isso basta para um botão de backup. Para sincronizar de verdade, é preciso guardar o que mudou, buscar as novidades, tentar de novo e respeitar os limites. Desde o iOS 17, o **`CKSyncEngine`** cuida desse trabalho:

```swift Motor.swift
final class Sincronizador: CKSyncEngineDelegate {
    func handleEvent(_ evento: CKSyncEngine.Event, syncEngine: CKSyncEngine) async {
        switch evento {
        case .stateUpdate(let novo): guardarNoDisco(novo.stateSerialization)
        case .accountChange: await trocarDeConta()
        case .fetchedRecordZoneChanges(let chegou): await aplicar(chegou)
        case .sentRecordZoneChanges(let foi): await conferir(foi)
        default: break
        }
    }

    func nextRecordZoneChangeBatch(
        _ contexto: CKSyncEngine.SendChangesContext, syncEngine: CKSyncEngine
    ) async -> CKSyncEngine.RecordZoneChangeBatch? {
        let pendentes = syncEngine.state.pendingRecordZoneChanges
            .filter { contexto.options.scope.contains($0) }
        return await CKSyncEngine.RecordZoneChangeBatch(pendingChanges: pendentes) { id in
            await self.registro(de: id)
        }
    }
}
```

Ele escolhe a hora, repete o que falhou por rede e recebe os avisos do servidor. Com você ficam **três** coisas: guardar o estado dele no disco, montar os registros e resolver os [conflitos](/conceitos/sincronizacao-e-conflitos-em-swift).

## Quando dois aparelhos mudam o mesmo registro

Todo registro tem uma etiqueta de versão. Se ela não bate com a do servidor, o CloudKit recusa com `serverRecordChanged` e manda junto a versão de lá. O mecanismo, em Swift comum:

```swift main.swift
struct Registro { var nome: String; var regas: Int; var etiqueta: Int }
struct MudouNoServidor: Error { let doServidor: Registro }

struct Nuvem {
    var guardado = Registro(nome: "Salsa", regas: 3, etiqueta: 1)

    mutating func salvar(_ novo: Registro) throws -> Registro {
        guard novo.etiqueta == guardado.etiqueta else {
            throw MudouNoServidor(doServidor: guardado)
        }
        guardado = novo
        guardado.etiqueta += 1
        return guardado
    }
}

var nuvem = Nuvem()
var noIPhone = nuvem.guardado, noIPad = nuvem.guardado

noIPhone.nome = "Salsa crespa"
noIPhone = try nuvem.salvar(noIPhone)
print("iPhone salvou, etiqueta", noIPhone.etiqueta)

noIPad.regas = 5
do {
    noIPad = try nuvem.salvar(noIPad)
} catch let erro as MudouNoServidor {
    var juntos = erro.doServidor
    juntos.regas = noIPad.regas
    noIPad = try nuvem.salvar(juntos)
    print("iPad juntou:", noIPad.nome, noIPad.regas, "etiqueta", noIPad.etiqueta)
}
```

```text
iPhone salvou, etiqueta 2
iPad juntou: Salsa crespa 5 etiqueta 3
```

O iPad partiu do registro **do servidor** e pôs nele só o que tinha mudado. Assim, o nome novo sobreviveu.

## CloudKit ou servidor próprio

| Se você | Escolha |
| --- | --- |
| Quer sincronizar os aparelhos **da mesma pessoa** | CloudKit |
| Tem versão Android ou web importante | Servidor próprio |
| Precisa olhar os dados, com regras no servidor | Servidor próprio |
| É uma equipe pequena, só na Apple | CloudKit |

> [!sim] Funcione sem iCloud
>
> Nem todos têm conta ativa, e a cota da pessoa pode estar **cheia**. O aplicativo grava no aparelho de qualquer jeito, e avisa, com calma, que a cópia na nuvem parou.

> [!nao] Não prometa “na hora”
>
> O sistema escolhe quando sincronizar, conforme bateria e rede. Escreva “sincroniza com os seus aparelhos”, e não “em tempo real”. Um botão de atualizar pode chamar `fetchChanges(_:)`.

> [!atencao] Trocar de conta
>
> A pessoa pode sair do iCloud e entrar com outra conta. Os dados locais são de quem? O `CKSyncEngine` avisa com `accountChange`. Decida antes: em geral, limpa-se o que era da conta anterior.
