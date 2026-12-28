> [!definicao]
>
> O **tamanho do aplicativo** são dois números. O de **download** é o que a pessoa baixa, compactado. O de **instalação** é o que ele ocupa depois de aberto no aparelho. Os dois aparecem para quem decide, em segundos, se vale a pena instalar.

> [!analogia] A mala na balança do aeroporto
>
> Em casa, a mala parecia leve. Na balança, passou do limite. Você abre no meio do saguão e descobre o que pesava: não eram as roupas, eram **três livros** e um secador. Ninguém emagrece uma mala trocando de meia. Primeiro a **balança**, depois tirar o que é grande. E o que só será usado no fim da viagem pode ir **depois**, pelo correio.

```animacao
mala-na-balanca-sw
```

## A balança certa

O arquivo que sai do Xcode contém tudo, para todos os aparelhos. A loja faz o **afinamento** (*app thinning*): cada modelo recebe só as imagens e o código que servem para ele. Por isso, medir o `.app` ou o `.ipa` da sua máquina engana, para mais.

| Onde medir | O que mostra |
| --- | --- |
| **App Store Connect**, no detalhe da versão enviada | O mais exato, por aparelho |
| **Relatório do Xcode** | Uma boa estimativa, antes de enviar |
| O arquivo `.ipa` no Finder | Não serve |

Para o relatório: **Product > Archive**, depois **Distribute App**, escolha uma exportação de desenvolvimento e, em *App Thinning*, **All compatible device variants**. Na pasta gerada há um `App Thinning Size Report.txt`, com esta forma:

```text App Thinning Size Report.txt (exemplo da documentação)
Variant: ExampleApp.ipa
App + On Demand Resources size: 6.7 MB compressed, 18.6 MB uncompressed
App size: 6.7 MB compressed, 18.6 MB uncompressed
```

*Compressed* é o download, e *uncompressed*, a instalação.

## O que pesa

Troque a extensão do `.ipa` afinado para `.zip`, abra e ordene por tamanho. Ou, no terminal:

```bash
unzip -lv MinhaHorta.ipa | sort -k1 -n -r | head -20
```

| Achado comum | Conserto |
| --- | --- |
| PNG grande de foto | HEIC ou JPEG; PNG só para desenho com poucas cores |
| Figuras soltas na pasta | Catálogo de imagens (`Assets.xcassets`), para o afinamento funcionar |
| Vídeo de apresentação | Compactar em HEVC, ou baixar depois |
| Som sem compressão | AAC |
| Fonte com alfabetos que você não usa | Só os pesos usados, ou a fonte do sistema |
| O mesmo arquivo em dois pacotes | Um pacote só, compartilhado |
| Biblioteca enorme para uma função | Escrever a função |

## E o código?

O Release usa otimização, e ela tem dois sabores: por **velocidade** (`-O`) e por **tamanho** (`-Osize`). O maior motivo de o código crescer em Swift são os [generics](/conceitos/generics-em-swift): para ficar rápido, o compilador faz **uma cópia especializada** da função para cada tipo. Compilamos um programa pequeno, com uma função genérica usada com quatro tipos, e olhamos só a parte de código:

| Opção | Código (seção `text`) |
| --- | --- |
| `-Onone`, sem otimizar | 15,5 KB |
| `-O`, por velocidade | 51,9 KB |
| `-Osize`, por tamanho | 50,6 KB |

Foi no Linux (x86_64). O resultado muda de programa para programa: aqui o `-Osize` quase não ajudou, e a versão **sem** otimização foi a menor, porque não fez as cópias. A lição é medir antes de mexer na opção. São dezenas de KB. Uma foto esquecida pesa dezenas de vezes mais.

## Mandar depois

O guia de cultivo da Minha Horta tem 80 vídeos, e cada pessoa vê uns cinco. Eles não precisam ir na mala. O caminho atual é o **Background Assets**: você junta os arquivos em **pacotes** (*asset packs*), e o sistema baixa segundo a regra de cada um.

| Regra | Quando baixa |
| --- | --- |
| Essencial (*essential*) | Junto da instalação, antes de abrir |
| Antecipado (*prefetch*) | Em segundo plano, sem segurar a abertura |
| Sob demanda (*on-demand*) | Só quando o código pede |

A Apple pode hospedar esses pacotes, ou você, no seu servidor. Pedir um vídeo:

```swift Videos.swift
import BackgroundAssets
import System

func abrirVideo(_ especie: String) async throws -> Data {
    let central = AssetPackManager.shared
    let pacotes = try await central.manifest                    // iOS 27
    guard let pacote = pacotes.assetPack(withID: "video-\(especie)") else { throw SemVideo() }
    try await central.ensureLocalAvailability(of: pacote)       // baixa, se ainda não estiver aqui
    return try central.contents(at: FilePath("videos/\(especie).mp4"))
}

struct SemVideo: Error {}
```

Os tutoriais antigos ensinam **On-Demand Resources**, com `NSBundleResourceRequest`. Ele está **obsoleto no iOS 27**, e a própria Apple indica o Background Assets no lugar.

## Os limites

- A loja aceita um aplicativo de iOS com até **4 GB** descompactados, e até 500 MB de código executável.
- Um [App Clip](/conceitos/app-clips-em-swift) tem limites bem menores.
- Na rede do celular, a pessoa pode ter escolhido, nos Ajustes, ser consultada antes de baixar aplicativos grandes. Fique **bem abaixo** disso, e a instalação acontece no ponto de ônibus.

## Atualizações menores

A loja envia só o que mudou entre as versões. Ajude: não regrave arquivos sem motivo e separe o que muda sempre do que nunca muda. Um arquivão único com todos os textos viaja inteiro por causa de uma vírgula.

> [!sim] Pese a cada versão
>
> Anote os dois números a cada envio, junto do seu [orçamento de performance](/conceitos/orcamento-de-performance-no-iphone-em-swift). Crescer 2 MB por mês não chama a atenção de ninguém. Em dois anos, são quase 50.

> [!nao] Não comece pelo código
>
> Desligar bibliotecas e mudar opções do compilador rende pouco e dá trabalho. Os dez maiores arquivos da lista costumam resolver quase tudo.

> [!atencao] O TestFlight pesa mais
>
> A versão de testes leva dados extras que a da loja não tem. Não se assuste com o número dali. Depois da aprovação, a loja ainda acrescenta a proteção contra cópia, e o tamanho muda um pouco.
