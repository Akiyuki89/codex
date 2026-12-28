> [!definicao]
>
> O Swift é uma linguagem de **uso geral**. O lugar em que ele domina são os **aparelhos da Apple**. Fora dali, ele roda em servidores, no Windows, no Android, no navegador e até em chips minúsculos.

> [!analogia] A mesma chave de fenda
>
> Uma boa chave de fenda aperta o parafuso da cadeira, da tomada e do carrinho de brinquedo. **A ferramenta é a mesma.** O que muda é o móvel. Com o Swift, a língua que você aprende é uma só. O que muda é o conjunto de peças que cada aparelho oferece.

```animacao
chave-de-fenda-sw
```

## O mapa

```ramos
Swift
Aparelhos da Apple -> iPhone, iPad, Mac, Apple Watch, Apple TV, Vision Pro
Servidores -> Linux, contêineres e funções na nuvem
Outros sistemas -> Windows e Android
Navegador -> WebAssembly, um formato que roda ao lado do JavaScript
Chips pequenos -> Embedded Swift, um modo reduzido da linguagem
```

## O que se aproveita entre um e outro

Pense no Minha Horta. A conta de “quando é a próxima rega” não sabe em que aparelho está:

```swift Rega.swift
struct Rega {
    let diaDaUltima: Int
    let intervalo: Int

    func diasAte(hoje: Int) -> Int {
        max(0, diaDaUltima + intervalo - hoje)
    }
}
```

```swift main.swift
let alecrim = Rega(diaDaUltima: 10, intervalo: 4)
print("Faltam \(alecrim.diasAte(hoje: 12)) dias")
print("Faltam \(alecrim.diasAte(hoje: 20)) dias")
```

```text
Faltam 2 dias
Faltam 0 dias
```

Esse pedaço foi compilado e rodado em **Linux** para este artigo. Ele é o mesmo no iPhone, no relógio e no servidor. O que muda é a **tela** e o acesso ao aparelho:

| Peça | Apple | Linux e Windows | Android |
| --- | --- | --- | --- |
| A linguagem e a biblioteca padrão | Sim | Sim | Sim |
| Foundation (datas, arquivos, rede) | Sim | Sim, em versão aberta | Sim, em versão aberta |
| SwiftUI e UIKit (telas) | Sim | Não | Não |
| Câmera, notificações, HealthKit | Sim | Não | Só pelas peças do Android |

É por isso que projetos bem organizados [separam as regras da tela](/conceitos/por-que-separar-em-camadas-em-swift): a parte separada viaja.

## Um exemplo no servidor

A própria Apple usa Swift nos servidores dela. Em 2025, a equipe do serviço que avisa sobre **senhas vazadas** contou que trocou uma versão em Java por uma em Swift. Segundo o relato, o serviço atende bilhões de pedidos por dia, e a troca trouxe cerca de 40% mais vazão, com bem menos memória por máquina. É o número **deles**, no caso deles. Não é uma promessa para o seu.

As ferramentas mais citadas para montar uma API em Swift são **Vapor** e **Hummingbird**.

## O que é comum e o que é aventura

| Uso | Situação em dezembro de 2026 |
| --- | --- |
| Aplicativo de iPhone, iPad, Mac e relógio | O caminho principal, com tudo pronto |
| Servidor em Linux | Maduro, com comunidade menor que a de Java, Go ou Node.js |
| Windows | Compilador e biblioteca oficiais, sem SwiftUI |
| Android | Kit oficial, bom para dividir **regras**. A tela segue em Kotlin |
| Navegador | Kit oficial, uso ainda raro |
| Chips pequenos | Funciona, com parte da linguagem de fora |

> [!sim] Aprenda pensando no iPhone
>
> É onde estão as vagas, os exemplos e a documentação. O resto vem como bônus, porque a língua é a mesma.

> [!nao] Não escolha Swift para ter um código só nos dois celulares
>
> Para dividir também a tela entre Android e iPhone, veja [Flutter](/tecnologias/flutter-dart) ou [React Native](/tecnologias/react-native).

> [!atencao] O mesmo nome pode ter outro recheio
>
> A Foundation do Linux e a do iPhone têm o mesmo nome e quase as mesmas funções, mas há diferenças em detalhes de texto, data e rede. Se as suas regras vão rodar nos dois lugares, rode os testes **nos dois lugares**.
