> [!definicao]
>
> **Objective-C** é uma linguagem dos anos 1980: C com objetos por cima. Ela foi a língua do Mac e dos primeiros anos do iPhone. O **Swift** ocupou o lugar dela, e as duas **funcionam juntas** no mesmo aplicativo.

> [!analogia] A avó e a neta na cozinha
>
> A avó cozinha há quarenta anos e tem um caderno cheio de receitas que funcionam. A neta usa balança digital e cronômetro. Elas dividem **a mesma cozinha e as mesmas panelas**. A neta não joga o caderno fora: ela lê, usa e, quando sobra tempo, passa uma receita a limpo.

```animacao
avo-e-neta-sw
```

## A mesma ficha, nas duas

Uma planta em Objective-C usa dois arquivos. O primeiro diz o que existe, e o segundo faz:

```text Planta.h e Planta.m
@interface Planta : NSObject
@property (nonatomic, copy) NSString *nome;
@property (nonatomic) NSInteger dias;
- (instancetype)initWithNome:(NSString *)nome dias:(NSInteger)dias;
@end

@implementation Planta
- (instancetype)initWithNome:(NSString *)nome dias:(NSInteger)dias {
    self = [super init];
    if (self) {
        _nome = [nome copy];
        _dias = dias;
    }
    return self;
}
@end
```

Em Swift:

```swift Planta.swift
struct Planta {
    var nome: String
    var dias: Int
}
```

As duas não são idênticas por dentro. A de cima é uma [classe](/conceitos/classes-em-swift), e a de baixo é uma [struct](/conceitos/structs-em-swift). Para uma ficha simples de dados, a struct é o caminho comum no Swift.

## Como ler Objective-C sem medo

Quatro sinais resolvem quase tudo:

| No código antigo | Leia como |
| --- | --- |
| `[planta regar]` | `planta.regar()` |
| `[planta regarCom:200 ml:YES]` | `planta.regar(com: 200, ml: true)` |
| `@"Alecrim"` | `"Alecrim"` |
| `NSString *nome` | `var nome: String` |

O colchete é um **recado** mandado ao objeto. O asterisco diz que a variável guarda o **endereço** do objeto. `NS` no começo do nome vem de NeXTSTEP, o sistema que deu origem ao do Mac.

## A diferença que mais importa: a falta

Em Objective-C, qualquer objeto pode ser `nil`, a palavra para “nada aqui”. Mandar um recado para `nil` **não faz nada**, e também não avisa. O aplicativo segue, com a tela vazia, e você passa a tarde procurando.

O Swift põe a falta no tipo:

```swift main.swift
let vazia: Planta = nil
```

```text
main.swift:1:21: error: 'nil' cannot initialize specified type 'Planta'
1 | let vazia: Planta = nil
  |            |        `- error: 'nil' cannot initialize specified type 'Planta'
  |            `- note: add '?' to form the optional type 'Planta?'
2 |
```

Para aceitar a falta, você escreve `Planta?`, com interrogação, e o compilador passa a cobrar o tratamento. Veja [o que é um optional](/conceitos/o-que-e-um-optional-em-swift).

## As duas no mesmo projeto

**Do antigo para o novo.** O Xcode oferece criar um arquivo chamado `MinhaHorta-Bridging-Header.h`, o **cabeçalho de ponte**. Você lista ali os arquivos antigos:

```text MinhaHorta-Bridging-Header.h
#import "Planta.h"
```

A partir daí, a classe antiga aparece em qualquer arquivo Swift do aplicativo, sem `import`.

**Do novo para o antigo.** O Objective-C só enxerga o que você marca, e só o que ele entende, como classes derivadas de `NSObject`:

```swift Lembrete.swift
import Foundation

@objc class Lembrete: NSObject {
    @objc func tocar() {
        print("Hora de regar")
    }
}
```

O Xcode gera um arquivo `MinhaHorta-Swift.h`, e o lado antigo o importa. Structs, enums com dados e generics do Swift **não atravessam** essa ponte.

## Preciso aprender Objective-C?

> [!sim] Aprenda a ler
>
> Você vai encontrá-la em projeto com mais de dez anos, em respostas antigas de fórum e em nomes da própria Apple. Ler basta.

> [!nao] Não comece projeto novo nela
>
> As novidades de tela da Apple, como o SwiftUI, só existem para Swift.

> [!nao] Não reescreva tudo de uma vez
>
> Troque um arquivo por vez, começando pelos que você já ia mexer. A receita está em [migrar um projeto antigo](/conceitos/migrar-um-projeto-antigo-aos-poucos-em-swift).

> [!atencao] Tipos com exclamação vêm da ponte
>
> Quando um arquivo antigo não diz se algo pode ser `nil`, o Swift o mostra como `String!`. Essa exclamação quer dizer “ninguém me garantiu nada”. Se vier vazio e você usar direto, o aplicativo fecha. O conserto é no lado antigo: escreva `nullable` ou `nonnull` no cabeçalho, e o Swift passa a enxergar `String?` ou `String`.
