> [!definicao]
>
> Um **ambiente** é um conjunto de lugares com que o aplicativo conversa: o servidor, o banco, os avisos, os relatórios. O de **produção** é o de verdade, com gente dentro. O de **homologação** (*staging*) é a cópia para testar. O **arquivo de configuração** (`.xcconfig`) diz qual conjunto vai em cada montagem.

> [!analogia] O cartucho do videogame
>
> O videogame é o mesmo: a mesma televisão, o mesmo controle. Você tira um **cartucho**, encaixa outro, e muda o mundo inteiro na tela. Ninguém abre o aparelho com chave de fenda para trocar de jogo. O aplicativo é o console. O ambiente é o cartucho: encaixa num lugar só, e nada mais precisa saber dele.

```animacao
cartucho-do-videogame-sw
```

## O acidente que isto evita

Numa sexta, alguém testa a função “apagar todas as plantas”. O endereço do servidor de verdade estava escrito no código, com um comentário ao lado: `// trocar antes de publicar`. Naquele dia, ninguém trocou.

A regra é tirar a escolha da memória das pessoas. Quem escolhe é a **montagem**.

## O que muda de um para outro

| Coisa | Homologação | Produção |
| --- | --- | --- |
| Identificador | `br.com.exemplo.horta.teste` | `br.com.exemplo.horta` |
| Nome na tela | Horta teste | Minha Horta |
| Ícone | Outra cor | O de verdade |
| Servidor | `homologacao.exemplo.br` | `api.exemplo.br` |
| Relatório de falhas | Outro projeto | O de verdade |
| Compras | Contas de teste da Apple | Dinheiro |

O **identificador** diferente é o mais importante. Com ele, o iPhone trata os dois como aplicativos separados, lado a lado, cada um com os seus dados, as suas permissões e o seu [Keychain](/conceitos/keychain-em-swift).

Como criar a configuração, o arquivo e o scheme no Xcode está em [targets, schemes e configurações](/conceitos/targets-schemes-e-configuracoes-em-swift). Aqui, vamos ao que se escreve dentro e ao que dá errado.

## Três arquivos

```text Comum.xcconfig
PREFIXO = br.com.exemplo
PRODUCT_BUNDLE_IDENTIFIER = $(PREFIXO).horta$(SUFIXO)
MARKETING_VERSION = 2.5.0
API_HOST = nao-configurado
```

```text Homologacao.xcconfig
#include "Comum.xcconfig"
SUFIXO = .teste
NOME_NA_TELA = Horta teste
API_HOST = homologacao.exemplo.br
```

```text Producao.xcconfig
#include "Comum.xcconfig"
SUFIXO =
NOME_NA_TELA = Minha Horta
API_HOST = api.exemplo.br
```

- `#include` traz o comum, e o que vem **depois** ganha.
- `$(NOME)` usa o valor de outro ajuste. O comum monta o identificador com um `SUFIXO` que cada ambiente define.
- O `nao-configurado` é uma armadilha de propósito: se alguém criar um terceiro ambiente e esquecer o servidor, o erro tem nome.

## Um leitor para enxergar

O Xcode não mostra o resultado de um arquivo sozinho. Este leitor pequeno faz as três coisas, incluir, substituir e cortar comentário, e revela a pegadinha mais famosa:

```swift Leitor.swift
import Foundation

struct Leitor {
    let arquivos: [String: String]

    func valores(de nome: String) -> [String: String] {
        var achados: [String: String] = [:]
        for linhaCrua in arquivos[nome, default: ""].split(separator: "\n") {
            if let incluido = linhaCrua.firstMatch(of: /#include\??\s*"(.+)"/) {
                achados.merge(valores(de: String(incluido.1))) { _, novo in novo }
                continue
            }
            let linha = linhaCrua.split(separator: "//", maxSplits: 1, omittingEmptySubsequences: false)[0]
            let lados = linha.split(separator: "=", maxSplits: 1, omittingEmptySubsequences: false)
            guard lados.count == 2 else { continue }
            achados[lados[0].trimmingCharacters(in: .whitespaces)] = lados[1].trimmingCharacters(in: .whitespaces)
        }
        return achados
    }
    func montado(_ nome: String) -> [String: String] {
        let crus = valores(de: nome)
        func abrir(_ texto: String, _ fundo: Int = 0) -> String {
            guard fundo < 10 else { return texto }
            return texto.replacing(/\$\((\w*)\)/) { abrir(crus[String($0.1)] ?? "", fundo + 1) }
        }
        return crus.mapValues { abrir($0) }
    }
}
```

```swift main.swift
let leitor = Leitor(arquivos: [
    "Comum.xcconfig": """
        PREFIXO = br.com.exemplo
        PRODUCT_BUNDLE_IDENTIFIER = $(PREFIXO).horta$(SUFIXO)
        API_HOST = nao-configurado
        """,
    "Homologacao.xcconfig": """
        #include "Comum.xcconfig"
        SUFIXO = .teste
        API_HOST = homologacao.exemplo.br
        AJUDA = https://exemplo.br/ajuda
        AJUDA_CERTA = https:/$()/exemplo.br/ajuda
        """,
    "Demonstracao.xcconfig": """
        #include "Comum.xcconfig"
        SUFIXO = .demo
        """,
])
for nome in ["Homologacao.xcconfig", "Demonstracao.xcconfig"] {
    print(nome)
    for (chave, valor) in leitor.montado(nome).sorted(by: { $0.key < $1.key }) { print("  \(chave) = \(valor)") }
}
```

```text
Homologacao.xcconfig
  AJUDA = https:
  AJUDA_CERTA = https://exemplo.br/ajuda
  API_HOST = homologacao.exemplo.br
  PREFIXO = br.com.exemplo
  PRODUCT_BUNDLE_IDENTIFIER = br.com.exemplo.horta.teste
  SUFIXO = .teste
Demonstracao.xcconfig
  API_HOST = nao-configurado
  PREFIXO = br.com.exemplo
  PRODUCT_BUNDLE_IDENTIFIER = br.com.exemplo.horta.demo
  SUFIXO = .demo
```

Veja a `AJUDA`: num `.xcconfig`, **duas barras começam um comentário**, e o endereço foi cortado em `https:`. Há duas saídas. Guardar só o domínio e montar o `https://` no código, que é a mais limpa. Ou separar as barras com `$()`, uma variável sem nome que não vale nada, como na linha de baixo.

E a demonstração herdou o `nao-configurado`. É o próximo passo que vai pegá-la.

## Um tipo só responde

O valor entra no aplicativo pelo `Info.plist` (`$(API_HOST)`) e é lido **uma vez**. O resto do código recebe um `Ambiente` pronto e não sabe de onde ele veio:

```swift Ambiente.swift
import Foundation

struct Ambiente: Equatable, Sendable {
    enum Nome: String { case homologacao, producao }
    enum Falha: Error, Equatable {
        case falta(String)
        case hostSuspeito(String)
        case misturado(id: String, host: String)
    }
    let nome: Nome
    let api: URL

    init(info: [String: Any]) throws(Falha) {
        guard let id = info["CFBundleIdentifier"] as? String else { throw .falta("CFBundleIdentifier") }
        guard let host = info["APIHost"] as? String, !host.isEmpty else { throw .falta("APIHost") }
        guard host.contains("."), let url = URL(string: "https://\(host)") else { throw .hostSuspeito(host) }

        nome = id.hasSuffix(".teste") ? .homologacao : .producao
        let hostDeTeste = host.hasPrefix("homologacao.")
        guard hostDeTeste == (nome == .homologacao) else { throw .misturado(id: id, host: host) }
        api = url
    }
}
```

```swift AmbienteTests.swift
import Testing

@Suite("Ambiente", .serialized) struct AmbienteTests {
    let loja = "br.com.exemplo.horta"

    @Test("produção") func producao() throws {
        let ambiente = try Ambiente(info: ["CFBundleIdentifier": loja, "APIHost": "api.exemplo.br"])
        #expect(ambiente.nome == .producao)
        #expect(ambiente.api.absoluteString == "https://api.exemplo.br")
    }
    @Test("esqueceram o servidor") func esquecido() {
        #expect(throws: Ambiente.Falha.hostSuspeito("nao-configurado")) {
            try Ambiente(info: ["CFBundleIdentifier": loja, "APIHost": "nao-configurado"])
        }
    }
    @Test("o aplicativo da loja falando com o teste") func trocado() {
        let host = "homologacao.exemplo.br"
        #expect(throws: Ambiente.Falha.misturado(id: loja, host: host)) {
            try Ambiente(info: ["CFBundleIdentifier": loja, "APIHost": host])
        }
    }
}
```

```text
✔ Test "produção" passed after 0.001 seconds.
✔ Test "esqueceram o servidor" passed after 0.001 seconds.
✔ Test "o aplicativo da loja falando com o teste" passed after 0.001 seconds.
✔ Suite "Ambiente" passed after 0.001 seconds.
✔ Test run with 3 tests in 1 suite passed after 0.001 seconds.
```

A última conferência é a que vale mais: **o aplicativo da loja se recusa a falar com o servidor de teste, e vice-versa**. Na abertura, um erro desses deve parar tudo com uma mensagem clara. É defeito de montagem, e o primeiro a abrir o aplicativo no escritório o encontra.

## O que não vai no arquivo

Tudo o que está no `.xcconfig` e passa pelo `Info.plist` **vai dentro do aplicativo**. Quem baixar abre e lê. Endereço pode; chave que dá poder, [não pode](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-swift).

Sobra um caso honesto: o valor de cada **desenvolvedor**, como o código do time ou o endereço do servidor na própria máquina. Ponha num arquivo fora do Git:

```text Homologacao.xcconfig, no fim
#include? "Local.xcconfig"
```

A interrogação faz o Xcode não reclamar se o arquivo não existir. Acrescente `Local.xcconfig` ao `.gitignore` e guarde um `Local.exemplo.xcconfig` com as chaves sem valor.

## Trocar sem montar de novo

Quem testa às vezes quer mudar de servidor na hora. Um menu escondido resolve, com dois cuidados: ele só existe na homologação, por [`#if`](/conceitos/targets-schemes-e-configuracoes-em-swift), e a troca **apaga a sessão e o banco local**. Dados de um servidor misturados com o do outro produzem defeitos que não existem.

Ligar uma função para poucas pessoas é outro assunto, e o nome é [feature flag](/conceitos/feature-flags-em-swift).

> [!sim] Escreva o ambiente na tela
>
> Uma faixa com “homologação” no topo. A captura de tela que chega no grupo já diz de onde veio.

> [!sim] Mande a produção para o TestFlight
>
> A última rodada de testes usa **o arquivo que vai para a loja**, com o servidor de verdade. O que só foi testado na homologação ainda não foi testado.

> [!nao] Não use `#if DEBUG` para escolher o servidor
>
> O TestFlight recebe a montagem de Release. Com essa regra, quem testa ali já está no servidor de verdade, sem saber.

> [!atencao] Os avisos também têm ambiente
>
> As [notificações](/conceitos/notificacoes-push-em-swift) usam um servidor da Apple para desenvolvimento e outro para TestFlight e loja. Um código de aparelho não serve no outro, e o erro parece “o aviso não chega”.
