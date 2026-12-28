> [!definicao]
>
> **`AsyncImage`** é uma view que **baixa** uma imagem de um endereço e a mostra quando chega. Enquanto isso, ela mostra outra coisa no lugar, o *placeholder*. Existe desde o iOS 15.

> [!analogia] O prego à espera do quadro
>
> Você encomendou um quadro e já **marcou a parede**: um prego e um retângulo a lápis, do tamanho certo. O sofá foi posto contando com ele. Quando o quadro chega, ocupa o lugar, e **nada na sala precisa mudar**. Sem a marca, o quadro chegaria e alguém teria de arrastar o sofá, com a visita sentada.

```animacao
prego-e-quadro-sw
```

## A forma curta

```swift Foto.swift
AsyncImage(url: planta.fotoURL) { foto in
    foto
        .resizable()
        .scaledToFill()
} placeholder: {
    Color.gray.opacity(0.2)
}
.frame(width: 80, height: 80)
.clipShape(.rect(cornerRadius: 12))
```

O tropeço clássico: escrever `.resizable()` **no `AsyncImage`** não compila. Ele é um recipiente, e não a imagem. Quem se redimensiona é a `foto`, que você recebe no bloco.

O `frame` fica **por fora**, e vale para as duas situações. Essa é a marca na parede: com ou sem foto, a linha tem a mesma altura.

## Tratar a falha

A forma curta mostra o mesmo retângulo cinza para “chegando” e para “deu errado”. Com as fases, dá para separar:

```swift FotoComFases.swift
struct FotoDaPlanta: View {
    let endereco: URL?

    var body: some View {
        AsyncImage(url: endereco, transaction: Transaction(animation: .easeOut)) { fase in
            switch fase {
            case .empty:
                ProgressView()
            case .success(let foto):
                foto.resizable().scaledToFill().transition(.opacity)
            case .failure:
                Image(systemName: "leaf")
                    .foregroundStyle(.secondary)
            @unknown default:
                Color.clear
            }
        }
        .frame(width: 80, height: 80)
        .clipped()
    }
}
```

`@unknown default` é exigido porque a Apple pode criar outra fase no futuro.

## Ela esquece?

Depende da versão, e isso muda decisões:

- **Até o iOS 26**, o `AsyncImage` não promete guardar as fotos. Em uma lista, rolar para baixo e voltar pode baixar tudo de novo. As fotos piscam, e o plano de dados paga.
- **A partir do iOS 27**, ele guarda o que baixou, obedecendo às instruções que o servidor manda. Também dá para passar uma sessão sua, com regras próprias:

```swift Sessao.swift
let configuracao = URLSessionConfiguration.default
configuracao.urlCache = URLCache(memoryCapacity: 20_000_000, diskCapacity: 200_000_000)
let sessaoDeFotos = URLSession(configuration: configuracao)

GradeDeFotos(fotos: fotos)
    .asyncImageURLSession(sessaoDeFotos)
```

Se o seu aplicativo atende ao iOS 26 ou anterior e mostra muitas fotos, faça um carregador próprio com cache, ou use uma biblioteca. O assunto continua em [Cache HTTP e de imagens](/conceitos/cache-http-e-de-imagens-em-swift).

## A foto de 12 megapixels em 80 pontos

O arquivo pode ter 2 MB, mas na memória a conta é outra. Aberta, uma foto gasta 4 bytes **por ponto**:

```swift main.swift
func memoria(_ largura: Int, _ altura: Int) -> String {
    let mb = Double(largura * altura * 4) / 1_000_000
    return "\((mb * 100).rounded() / 100) MB"
}

print("original 4032 x 3024:", memoria(4032, 3024))
print("miniatura 240 x 240: ", memoria(240, 240))
print("trinta originais:    ", memoria(4032 * 30, 3024))
```

```text
original 4032 x 3024: 48.77 MB
miniatura 240 x 240:  0.23 MB
trinta originais:     1463.13 MB
```

Oitenta pontos em uma tela de três pixels por ponto são 240 pixels. Peça **esse tamanho** ao servidor, por exemplo com `?w=240` no endereço, se ele aceitar. Trinta originais na tela podem fazer o sistema fechar o aplicativo.

> [!sim] Sempre reserve o lugar
>
> Largura e altura fixas, ou `.aspectRatio(4/3, contentMode: .fit)` por fora. Uma lista que pula enquanto a pessoa lê faz o dedo acertar a linha errada.

> [!nao] Não use para fotos que são da pessoa
>
> Foto tirada no aparelho fica em um [arquivo local](/conceitos/arquivos-e-filemanager-em-swift). Ela precisa aparecer sem internet, e não passar por um `AsyncImage`.

> [!atencao] O download para quando a linha some
>
> A foto é pedida quando a view aparece. Rolando depressa, muitos pedidos são cancelados no meio, e a fase pode vir como **falha**. Não mostre um ícone de erro grande demais: na próxima vez que a linha aparecer, ela tenta de novo.
