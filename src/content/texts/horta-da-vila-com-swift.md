> [!definicao]
>
> Na trilha, o Minha Horta era de uma pessoa só. Agora a **vila inteira** cuida dos mesmos vasos. A Bia rega de manhã, no quintal, onde o sinal não chega. O Caio renomeia uma planta à tarde. À noite, os celulares se falam, e todos precisam ver **a mesma horta**. Quem guarda as mensagens no caminho é um servidor em que ninguém precisa confiar.

> [!analogia] A colcha de retalhos
>
> Várias costureiras fazem uma colcha juntas, cada uma **na sua casa**. Nenhuma espera a outra: cada uma costura os seus retalhos e escreve um **número** no verso. No sábado, elas juntam tudo. Se todas seguirem a **mesma regra de montagem**, a colcha sai igual em qualquer mesa, não importa quem chegou primeiro. Faltou o retalho 7? Todo mundo vê o buraco, e sabe de quem ele é.

```animacao
colcha-de-retalhos-sw
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Duas mãos no mesmo vaso | Ela arranca, ele rega, e nenhum dos dois sabia do outro | Regras que dão o mesmo resultado em qualquer ordem |
| Carta perdida, repetida ou fora de ordem | Uma rega some, ou conta duas vezes | Páginas numeradas por autor, como em um caderno |
| Servidor curioso | Quem cuida do servidor lê a sua rotina, ou troca uma letra | Cartas fechadas e assinadas, com chaves que só os vizinhos têm |
| Morte no meio | O iOS encerra o aplicativo entre dois passos | Tudo o que anda junto é gravado junto |
| Volume | Dois anos de vila são 60 mil páginas | Retrato do estado, lotes e tela que só mexe no que mudou |

Cada ideia já apareceu na trilha. O difícil é que uma **atrapalha** a outra. Fechar cada rega em uma carta protege, e deixa a sincronização lenta. Juntar cem regas por carta acelera, e perder uma carta passa a doer cem vezes mais.

## O caminho de uma rega

**Do toque à casa do vizinho**

```fluxo
A Bia toca em Regar | sem internet
As regras conferem e escrevem a página 42 da Bia
A página vai para o disco | só aqui a rega vale, e a tela muda
O sinal volta: o carteiro fecha a carta e a envia
O servidor guarda bytes que não entende
O celular do Caio busca, confere a assinatura e abre
A página 42 entra no lugar dela, e uma linha da tela muda
```

## Os três papéis

| Quem | O que faz | O que consegue ler |
| --- | --- | --- |
| **Vizinho** | Escreve no próprio caderno e lê os dos outros | Tudo da vila |
| **Zeladora** | É um vizinho que também diz quem entra e quem sai | Tudo da vila |
| **Servidor** | Guarda as cartas e as devolve em ordem | Os nomes no quadro, e de quem é, o tamanho e a hora de cada carta |

Chamamos de **caderno** a lista de páginas que cada aparelho tem no disco, de **carta** um pacote de páginas fechado, e de **quadro** a lista, assinada pela zeladora, de quem é da vila.

## As pastas

```arvore
HortaDaVila/
├── Package.swift  # as peças e quem conhece quem
├── Sources/
│   ├── Dominio/  # as regras: página, vaso, horta
│   ├── Aplicacao/  # escrever, enviar e receber
│   ├── Infra/  # SQLite, criptografia e rede
│   ├── Tela/  # o que a tela mostra, sem SwiftUI
│   ├── servidor/  # a caixa postal
│   └── provas/  # morte de verdade e medição
├── Tests/
│   └── HortaTests/  # regras, disco, cofre, caos, tela e rede
└── App/  # os arquivos do iPhone, que entram no Xcode
```

`Sources` é um [pacote do Swift](/conceitos/swift-package-manager). A pasta `App` fica de fora dele: são as telas em SwiftUI, o Keychain e a câmera, que só existem nas ferramentas da Apple.

```swift Package.swift
// swift-tools-version: 6.2
import PackageDescription

let grdb = Target.Dependency.product(name: "GRDB", package: "GRDB.swift")
// No iPhone e no Mac, o CryptoKit já vem no sistema. No Linux, a mesma API vem neste pacote.
let cripto = Target.Dependency.product(name: "Crypto", package: "swift-crypto", condition: .when(platforms: [.linux]))

let package = Package(
    name: "HortaDaVila",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: [.library(name: "HortaDaVila", targets: ["Dominio", "Aplicacao", "Infra", "Tela"])],
    dependencies: [
        .package(url: "https://github.com/groue/GRDB.swift.git", exact: "7.12.1"),
        .package(url: "https://github.com/apple/swift-crypto.git", exact: "5.4.0"),
        .package(url: "https://github.com/apple/swift-nio.git", exact: "2.106.1"),
    ],
    targets: [
        .target(name: "Dominio"),
        .target(name: "Aplicacao", dependencies: ["Dominio"]),
        .target(name: "Infra", dependencies: ["Aplicacao", grdb, cripto]),
        .target(name: "Tela", dependencies: ["Aplicacao"]),
        .executableTarget(name: "servidor", dependencies: [
            grdb, cripto,
            .product(name: "NIOCore", package: "swift-nio"),
            .product(name: "NIOPosix", package: "swift-nio"),
            .product(name: "NIOHTTP1", package: "swift-nio"),
        ]),
        .executableTarget(name: "provas", dependencies: ["Infra", "Tela"]),
        .testTarget(name: "HortaTests", dependencies: ["Infra", "Tela", grdb]),
    ]
)
```

O que olhar:

- **`Dominio` não tem dependência nenhuma.** É a regra pura.
- **`condition: .when(platforms: [.linux])`** só **usa** o pacote de criptografia onde ela falta. No iPhone, o [CryptoKit](/conceitos/cryptokit-em-swift) já está no sistema, com os mesmos nomes.
- **`exact`** prende a versão. Em um aplicativo, atualizar biblioteca é uma decisão, e não um acidente.
- **`servidor` está no mesmo pacote**, mas não conhece `Dominio`. Ele não teria o que fazer com as regras.

## Os comandos

Com todos os arquivos no lugar, no Mac ou no [Linux](/conceitos/swift-fora-do-mac):

```bash
swift test                                  # regras, disco, cofre, caos e tela
swift run -c release provas matar           # mata o programa dez vezes
swift run -c release provas medir           # mede
CAIXA=caixa.sqlite swift run servidor       # a caixa postal, em 127.0.0.1:30610
SERVIDOR=http://127.0.0.1:30610 swift test --filter Rede
```

No Linux, o GRDB pede a biblioteca do SQLite instalada. No Ubuntu, o pacote se chama `libsqlite3-dev`.

## Aonde queremos chegar

Medimos o nosso jeito contra o jeito que quase todo mundo escreve primeiro. Foi em um **notebook com Linux**, e não em um iPhone:

| Situação, com 60 mil páginas | Ingênua | Nossa |
| --- | --- | --- |
| Abrir a horta | 160 ms, relendo tudo | 5,5 ms, com retrato |
| Um toque em Regar | uns 85 ms, e 3,4 MB regravados | 0,3 ms, uma linha |
| Receber 2.000 páginas | 2.000 gravações, 680 ms | 20 gravações, 47 ms |
| Mandar 2.000 páginas | 2.000 cartas, 621 KB | 20 cartas, 165 KB |

Na tela, uma rega que chega de longe mexe em **uma** linha entre trezentas. E o número que mais importa: matamos o programa **dez vezes** com `kill -9`, que não avisa nem dá tempo para nada. Nenhuma página garantida na tela se perdeu. [O último artigo](/conceitos/horta-da-vila-com-swift-desempenho-e-entrega) mostra como medir e o que **não** melhorou.

> [!nao] Começar pela sincronização
>
> A tentação é gravar o vaso inteiro, `{nome, ultimaRega}`, e depois “ver como sincroniza”. Aí já é tarde: duas cópias do vaso não contam **o que aconteceu**, só como ele ficou. A decisão de guardar os acontecimentos, e não o resultado, vem antes da primeira tela.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos que faltam. Os testes e a medição aparecem em trechos. O pacote inteiro foi compilado e testado no Linux, com o servidor de pé. As telas de `App` passaram só por conferência de sintaxe e de nomes na documentação da Apple. **Elas não rodaram em iPhone nem em simulador**, e o texto avisa onde isso importa.
