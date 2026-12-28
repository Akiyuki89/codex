> [!definicao]
>
> **Liquid Glass** (vidro líquido) é o material visual da Apple desde o **iOS 26**. Barras, abas e botões viram peças de vidro que **flutuam** sobre o conteúdo, borram o que está atrás e reagem ao toque.

> [!analogia] O tampo de vidro sobre as fotos
>
> Você já viu uma mesa com fotos embaixo do tampo? O que interessa são **as fotos**. O vidro fica por cima, protege, reflete um pouco a luz, e os objetos de uso vão **sobre ele**. Agora imagine um vidro sobre cada foto, outro sobre cada grupo de fotos e mais um por cima de tudo. Ninguém veria mais nada.

```animacao
tampo-de-vidro-sw
```

## Quase tudo já vem pronto

`NavigationStack`, `TabView`, `.toolbar`, `.sheet`, `Toggle` e `Slider` já usam o vidro. Ao compilar com o Xcode atual, a sua tela ganha a aparência nova **sem código**.

A primeira tarefa, então, costuma ser **apagar**: fundos coloridos que você pôs nas barras, sombras e linhas de separação. Eles brigam com o vidro.

## Duas camadas

| Camada | Exemplos | Material |
| --- | --- | --- |
| **Controles**, por cima | Barras, abas, botão flutuante | Liquid Glass |
| **Conteúdo**, por baixo | Lista, fotos, cartões, texto | Cor lisa ou materiais comuns, como `.regularMaterial` |

A orientação da Apple é direta: **não ponha Liquid Glass na camada de conteúdo**. Vidro sobre vidro perde o sentido, porque ele só funciona quando há algo para ver atrás.

## Em um botão

```swift Botoes.swift
Button("Fotografar", systemImage: "camera") { fotografar() }
    .buttonStyle(.glass)

Button("Regar todas") { regarTodas() }
    .buttonStyle(.glassProminent)
```

São estilos prontos, e resolvem a maioria dos casos.

## Em uma peça sua

```swift Flutuante.swift
struct AcoesDaFoto: View {
    @State private var aberto = false
    @Namespace private var vidro

    var body: some View {
        GlassEffectContainer(spacing: 16) {
            HStack(spacing: 16) {
                if aberto {
                    Button("Girar", systemImage: "rotate.right") { girar() }
                        .padding()
                        .glassEffect(.regular.interactive(), in: .circle)
                        .glassEffectID("girar", in: vidro)
                }
                Button("Mais", systemImage: aberto ? "xmark" : "ellipsis") {
                    withAnimation(.bouncy) { aberto.toggle() }
                }
                .padding()
                .glassEffect(.regular.interactive(), in: .circle)
                .glassEffectID("mais", in: vidro)
            }
            .labelStyle(.iconOnly)
        }
    }
}
```

- **`glassEffect`** aplica o vidro. Sem dizer a forma, é uma cápsula. Ele vai **por último**, depois dos ajustes que mudam a aparência.
- **`.interactive()`** faz a peça responder ao dedo, como os botões do sistema.
- **`.tint(.green)`** dá cor. Reserve para a ação principal.
- **`GlassEffectContainer`** junta peças de vidro vizinhas. O desempenho melhora, e elas podem se **fundir** como gotas.
- **`glassEffectID`** diz quem é quem durante a animação, para uma gota sair de dentro da outra.

Há ainda a variante `.clear`, mais transparente, para botões sobre fotos e vídeos. Ela não garante leitura sobre fundo claro.

## Quem usa um iOS mais antigo

O vidro não existe antes do iOS 26, e o código precisa de outra saída:

```swift Compativel.swift
extension View {
    @ViewBuilder
    func fundoFlutuante() -> some View {
        if #available(iOS 26, *) {
            glassEffect()
        } else {
            background(.regularMaterial, in: .capsule)
        }
    }
}
```

Aqui o `if` não causa o problema de [identidade](/conceitos/identidade-das-views-em-swift): a versão do sistema não muda com o aplicativo aberto.

## Dá para desligar?

Havia uma chave no `Info.plist`, `UIDesignRequiresCompatibility`, que mantinha o visual antigo. A Apple a descreve como **temporária**, e o sistema a **ignora** em aplicativos compilados para o iOS 27 ou mais novo. Quem ainda depende dela precisa arrumar a tela.

> [!sim] Teste com quem enxerga diferente
>
> Em **Ajustes**, **Acessibilidade**, ligue “Reduzir Transparência” e “Aumentar Contraste”. O vidro do sistema se adapta sozinho. Um texto que você pôs por cima, com cor fixa, pode sumir.

> [!nao] Não faça cartões de vidro
>
> Uma lista em que cada linha é uma peça de vidro cansa a vista e custa caro para desenhar. Cartão é conteúdo: use cor lisa ou `.background.secondary`.

> [!atencao] O conteúdo passa por baixo
>
> A lista rola **atrás** das barras. Se você fixou uma altura para “desviar” da barra, vai sobrar um vão. Ponha a sua barra própria com `.safeAreaBar(edge: .bottom)`, do iOS 26: o conteúdo ganha a folga certa, e a borda recebe o mesmo efeito das barras do sistema.
