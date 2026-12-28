> [!definicao]
>
> O **Core ML** roda modelos de aprendizado de máquina dentro do aparelho. Um **modelo** é um programa que aprendeu com exemplos, em vez de receber regras. O **Vision** é a camada pronta para imagens: ele acha texto, rostos, códigos e objetos, e também sabe usar um modelo seu.

> [!analogia] O jardineiro experiente que olha a folha
>
> O jardineiro velho bate o olho e diz: “isso é **falta de ferro**, quase certeza”. Pergunte como ele sabe, e ele não tem uma lista de regras: tem **mil folhas** na memória. Se a folha está escura na foto, ele diz “hum, pode ser ferro, pode ser sol demais”. O bom jardineiro **avisa** quando está em dúvida. E ele só conhece as plantas que já viu: mostre um coral, e ele vai chamar de samambaia.

```animacao
olho-do-jardineiro-sw
```

## O que já vem pronto

| Quero | Pedido do Vision |
| --- | --- |
| Dizer o que aparece na foto | `ClassifyImageRequest` |
| Ler texto, como a etiqueta da muda | `RecognizeTextRequest` |
| Ler um documento com tabela e parágrafos | `RecognizeDocumentsRequest`, do iOS 26 |
| Separar a planta do fundo | `GenerateForegroundInstanceMaskRequest` |
| Saber se a foto presta | `CalculateImageAestheticsScoresRequest` |
| Avisar que a lente está suja | `DetectLensSmudgeRequest`, do iOS 26 |

Os nomes sem o prefixo `VN` são a versão moderna, do iOS 18 em diante, feita para `async`. Os antigos, como `VNRecognizeTextRequest`, continuam em muito tutorial.

## É mesmo uma planta?

Antes de aceitar uma foto como capa, a Minha Horta confere se há planta nela:

```swift OlharFoto.swift
import Vision

struct Palpite: Sendable {
    let nome: String
    let nota: Float
}

func palpites(da foto: Data) async throws -> [Palpite] {
    let resultados = try await ClassifyImageRequest().perform(on: foto)
    return resultados
        .filter { $0.hasMinimumPrecision(0.1, forRecall: 0.8) }
        .map { Palpite(nome: $0.identifier, nota: $0.confidence) }
}
```

O pedido devolve **todos** os nomes que conhece, cada um com uma nota de 0 a 1. O filtro corta o que não tem chance. Dois termos aparecem ali:

- **Precisão** é, dos que ele disse “planta”, quantos eram planta.
- **Cobertura** (recall) é, das plantas que existiam, quantas ele achou.

Subir uma costuma baixar a outra. Para sugerir uma etiqueta, prefira cobertura. Para apagar algo sozinho, exija precisão.

## O que fazer com a nota

O erro mais comum é pegar o primeiro da lista e afirmar. A nota precisa virar **decisão**, e isso é uma regra sua:

```swift main.swift
struct Palpite { let nome: String; let nota: Double }

enum Decisao: Equatable {
    case afirmar(String)
    case perguntar([String])
    case naoSei
}

func decidir(_ palpites: [Palpite]) -> Decisao {
    let ordem = palpites.sorted { $0.nota > $1.nota }
    guard let primeiro = ordem.first, primeiro.nota >= 0.30 else { return .naoSei }
    let segunda = ordem.dropFirst().first?.nota ?? 0
    if primeiro.nota >= 0.80, primeiro.nota - segunda >= 0.30 { return .afirmar(primeiro.nome) }
    return .perguntar(ordem.prefix(3).filter { $0.nota >= 0.15 }.map(\.nome))
}

let fotos = [
    "nítida": [Palpite(nome: "falta de ferro", nota: 0.91), Palpite(nome: "excesso de sol", nota: 0.06)],
    "escura": [Palpite(nome: "falta de ferro", nota: 0.48), Palpite(nome: "excesso de sol", nota: 0.41)],
    "do gato": [Palpite(nome: "falta de ferro", nota: 0.12), Palpite(nome: "excesso de sol", nota: 0.09)]
]
for (foto, palpites) in fotos.sorted(by: { $0.key < $1.key }) {
    print(foto, "->", decidir(palpites))
}
```

```text
do gato -> naoSei
escura -> perguntar(["falta de ferro", "excesso de sol"])
nítida -> afirmar("falta de ferro")
```

São **duas** condições para afirmar: nota alta e distância do segundo colocado. Os limites, 0,80 e 0,30, são um ponto de partida. Meça com fotos reais, das que as pessoas tiram, com sombra e dedo na frente, e ajuste.

## Um modelo só seu

O Vision conhece “folha”. Ele não conhece “falta de ferro em manjericão”. Para isso, você treina:

1. **Junte exemplos.** Uma pasta por resposta: `falta-de-ferro`, `sol-demais`, `saudavel`. Umas centenas de fotos variadas em cada uma é um bom começo.
2. **Separe uma parte** para a prova. Foto que o modelo já viu não serve para avaliar.
3. **Treine no Create ML**, aplicativo que vem com o Xcode. Arraste as pastas e espere.
4. **Leia a prova.** Onde ele confunde duas doenças? Faltam exemplos dali.
5. **Arraste o `.mlmodel`** para o projeto. O Xcode cria uma classe com o mesmo nome.

```swift Diagnostico.swift
import CoreML
import Vision

actor Diagnostico {
    private var pedido: CoreMLRequest?

    func examinar(_ foto: Data) async throws -> [(nome: String, nota: Float)] {
        let resultado = try await preparar().perform(on: foto)
        let classes = resultado.compactMap { $0 as? ClassificationObservation }
        return classes.prefix(3).map { ($0.identifier, $0.confidence) }
    }

    private func preparar() throws -> CoreMLRequest {
        if let pedido { return pedido }
        let modelo = try DoencasDaFolha(configuration: MLModelConfiguration()).model
        let novo = CoreMLRequest(model: try CoreMLModelContainer(model: modelo))
        pedido = novo
        return novo
    }
}
```

- **`DoencasDaFolha`** é a classe criada pelo Xcode a partir do arquivo do modelo.
- **O `actor`** guarda o modelo carregado e tira o trabalho da tela. Carregar é a parte lenta, e ela acontece uma vez.
- **`MLModelConfiguration`** deixa o sistema escolher entre processador, placa gráfica e o Neural Engine, o circuito feito para isso. O padrão costuma ser o melhor.

## Core ML ou Core AI?

O iOS 27 trouxe outro framework, o **Core AI**, para rodar redes neurais das arquiteturas mais novas, em formato `.aimodel`. O Core ML continua, e a Apple indica cada um para um caso:

| Você tem | Use |
| --- | --- |
| Um classificador do Create ML, uma árvore de decisão, uma tabela | Core ML |
| Uma rede neural recente, convertida do PyTorch, só para iOS 27 | Core AI |
| Vontade de gerar **texto** | [Os modelos da Apple](/conceitos/modelos-da-apple-no-aparelho-em-swift) |

> [!sim] Reduza antes de examinar
>
> O modelo olha uma imagem pequena, muitas vezes com 300 e poucos pontos de lado. O Vision ajusta o tamanho sozinho, mas abrir uma foto de 48 megapixels só para isso gasta memória. Carregue uma versão [no tamanho certo](/conceitos/imagens-no-tamanho-certo-em-swift).

> [!nao] Diga que é um palpite
>
> “Parece falta de ferro. Veja se combina” é honesto. “Diagnóstico: falta de ferro” não é. Isso vale em dobro para saúde, comida e **cogumelo**: ninguém deveria comer algo porque um aplicativo disse que podia.

> [!atencao] Modelo pesa
>
> Ele vai dentro do aplicativo, e todo mundo baixa, até quem não usa. Se passar de alguns megabytes, publique o modelo compilado à parte e baixe na primeira vez.
