> [!definicao]
>
> **Migração** é levar os dados guardados pelo **desenho antigo** das classes para o **desenho novo**. A pessoa atualiza o aplicativo, mas o banco no aparelho dela ainda é o de ontem. Alguém precisa ligar os dois.

> [!analogia] Passar a agenda velha para a nova
>
> A agenda nova tem um campo que a velha não tinha: “aniversário”. Ele começa **em branco**, sem drama. Mas a coluna “telefone” agora se chama “celular”. Se ninguém avisar que **são a mesma**, você deixa a coluna nova vazia e joga a velha fora. E, onde estava escrito “rua, número e bairro” em uma linha só, agora há três espaços: alguém tem de **ler e separar**, pessoa por pessoa.

```animacao
agenda-velha-e-nova-sw
```

## Três tamanhos de mudança

| Você | O SwiftData |
| --- | --- |
| Cria um campo **opcional** ou com **valor padrão** | Resolve sozinho |
| Cria um `@Model` novo | Resolve sozinho |
| Apaga um campo | Resolve sozinho, e o dado **some** |
| Renomeia um campo | Precisa da dica `originalName` |
| Muda o significado ou junta campos | Precisa do seu código |

As que ele resolve sozinho se chamam **migrações leves**.

## Renomear

```swift Renomear.swift
@Attribute(originalName: "regas") var regasPorSemana: Int
```

Sem `originalName`, o SwiftData vê “um campo sumiu e outro nasceu”. As regas de todo mundo voltariam ao valor padrão, sem nenhuma mensagem de erro.

## Converter valores

A versão 1 guardava `regasPorSemana`. A versão 2 guarda `diasEntreRegas`, que permite “a cada 10 dias”. O dado precisa de **conta**. Primeiro, a regra, fora do banco:

```swift main.swift
func diasEntreRegas(regasPorSemana: Int) -> Int {
    guard regasPorSemana > 0 else { return 7 }
    return max(1, Int((7.0 / Double(regasPorSemana)).rounded()))
}

for regas in [0, 1, 2, 3, 4, 7, 14] {
    print("\(regas) por semana -> a cada \(diasEntreRegas(regasPorSemana: regas)) dia(s)")
}
```

```text
0 por semana -> a cada 7 dia(s)
1 por semana -> a cada 7 dia(s)
2 por semana -> a cada 4 dia(s)
3 por semana -> a cada 2 dia(s)
4 por semana -> a cada 2 dia(s)
7 por semana -> a cada 1 dia(s)
14 por semana -> a cada 1 dia(s)
```

Rodar a regra separada já mostra as perguntas: 2 e 14 por semana **perdem precisão**. Quem rega duas vezes por dia passou para uma. Melhor descobrir isso aqui do que na avaliação de uma estrela.

## O plano

Cada desenho antigo fica **congelado** dentro de um `VersionedSchema`:

```swift Versoes.swift
import SwiftData

enum EsquemaV1: VersionedSchema {
    static let versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Planta.self] }

    @Model final class Planta {
        var nome: String
        var regasPorSemana: Int
        init(nome: String, regasPorSemana: Int) {
            self.nome = nome
            self.regasPorSemana = regasPorSemana
        }
    }
}

enum EsquemaV2: VersionedSchema {
    static let versionIdentifier = Schema.Version(2, 0, 0)
    static var models: [any PersistentModel.Type] { [Planta.self] }

    @Model final class Planta {
        var nome: String
        var regasPorSemana: Int
        var diasEntreRegas: Int = 0
        init(nome: String, regasPorSemana: Int = 0, diasEntreRegas: Int) {
            self.nome = nome
            self.regasPorSemana = regasPorSemana
            self.diasEntreRegas = diasEntreRegas
        }
    }
}

typealias Planta = EsquemaV2.Planta
```

O `typealias` diz ao resto do aplicativo qual é a `Planta` atual. Só ele muda na próxima versão.

```swift Plano.swift
enum PlanoDaHorta: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] { [EsquemaV1.self, EsquemaV2.self] }
    static var stages: [MigrationStage] { [v1ParaV2] }

    static let v1ParaV2 = MigrationStage.custom(
        fromVersion: EsquemaV1.self,
        toVersion: EsquemaV2.self,
        willMigrate: nil,
        didMigrate: { contexto in
            for planta in try contexto.fetch(FetchDescriptor<EsquemaV2.Planta>()) {
                planta.diasEntreRegas = diasEntreRegas(regasPorSemana: planta.regasPorSemana)
            }
            try contexto.save()
        }
    )
}

let armario = try ModelContainer(for: Planta.self, migrationPlan: PlanoDaHorta.self)
```

- **`willMigrate`** roda **antes**, com o desenho antigo. Serve para arrumar a casa: juntar duplicadas antes de um campo virar único, por exemplo.
- **`didMigrate`** roda **depois**, com o novo. É onde os valores são preenchidos.

O truque do exemplo é manter o **campo velho** na versão 2. No `didMigrate`, os dois existem, e a conta lê de um e escreve no outro. A versão 3 apaga `regasPorSemana` com uma etapa `.lightweight(fromVersion:toVersion:)`.

## Quem pula versões

Alguém fica um ano sem atualizar e vai da 1 para a 4. O plano lista **todas** as versões, em ordem, e as etapas rodam em fila. É por isso que não se apaga o `EsquemaV1` do projeto enquanto houver gente nele.

```swift main.swift
struct Etapa { let de: Int; let para: Int; let faz: String }

let etapas = [
    Etapa(de: 1, para: 2, faz: "calcular dias entre regas"),
    Etapa(de: 2, para: 3, faz: "apagar regas por semana"),
    Etapa(de: 3, para: 4, faz: "criar o campo local"),
]

func caminho(desde versao: Int) -> [String] {
    etapas.filter { $0.de >= versao }.map { "\($0.de) → \($0.para): \($0.faz)" }
}

for passo in caminho(desde: 1) { print(passo) }
print("quem está na 3:", caminho(desde: 3))
```

```text
1 → 2: calcular dias entre regas
2 → 3: apagar regas por semana
3 → 4: criar o campo local
quem está na 3: ["3 → 4: criar o campo local"]
```

## Antes de publicar

- [ ] Guarde o arquivo do banco da versão **que está na loja**, com dados de verdade.
- [ ] Instale a versão antiga, use, e atualize por cima com a nova.
- [ ] Teste com um banco **grande**. A migração acontece na abertura, e o iOS encerra o aplicativo que demora demais a abrir.
- [ ] Confira as contagens: quantas plantas antes, quantas depois.

> [!sim] Congele a versão no dia do lançamento
>
> Ao publicar, copie os modelos para um `VersionedSchema`. Meses depois, ninguém lembra como eles eram, e sem o desenho antigo não há de onde migrar.

> [!nao] Não apague o banco quando a abertura falhar
>
> “Se der erro, começo do zero” resolve no seu simulador e **apaga o diário** de alguém. Mostre um aviso, preserve o arquivo e [registre a falha](/conceitos/relatorio-de-falhas-em-producao-em-swift).

> [!atencao] Com iCloud, só dá para acrescentar
>
> Se o banco sincroniza com o [CloudKit](/conceitos/cloudkit-e-sincronizacao-em-swift), depois que o esquema vai para produção não se apagam modelos nem se mudam campos no servidor. E versões antigas do aplicativo, em outros aparelhos da mesma pessoa, continuam lendo os dados. Crie campos novos e deixe os velhos quietos.
