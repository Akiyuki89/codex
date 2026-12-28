> [!definicao]
>
> Um **ciclo de referência** acontece quando dois objetos se **seguram um ao outro**. A conta dos dois nunca chega a zero, e a memória fica ocupada até o aplicativo fechar. **`weak`** e **`unowned`** são referências que **apontam sem segurar**.

> [!analogia] Dois amigos na porta
>
> “Depois de você.” “Não, **depois de você**.” Cada um segura a porta para o outro, com toda a educação, e ninguém entra. Ficariam ali até a noite. Não é que um esteja errado: é a **combinação** que trava. Basta um dos dois não segurar a porta, e a fila anda.

```animacao
dois-na-porta-sw
```

## O ciclo

O vaso conhece a planta. A planta quer saber em que vaso está:

```swift main.swift
final class Vaso {
    var planta: Planta?
    deinit { print("vaso apagado") }
}

final class Planta {
    var vaso: Vaso?
    deinit { print("planta apagada") }
}

func montar() {
    let vaso = Vaso()
    let planta = Planta()
    vaso.planta = planta
    planta.vaso = vaso
    print("montados")
}

montar()
print("a função acabou")
```

```text
montados
a função acabou
```

Nenhum dos dois `deinit` rodou. As variáveis da função sumiram, e mesmo assim o vaso é segurado pela planta, e a planta, pelo vaso. Ninguém mais no programa alcança os dois. É um **vazamento de memória**.

## Soltar um lado

Decida quem é o **dono**. O vaso contém a planta, então ele segura. A planta só aponta de volta:

```swift main.swift
final class Vaso {
    var planta: Planta?
    deinit { print("vaso apagado") }
}

final class Planta {
    weak var vaso: Vaso?
    deinit { print("planta apagada") }
}

func montar() -> Planta {
    let vaso = Vaso()
    let planta = Planta()
    vaso.planta = planta
    planta.vaso = vaso
    print("tem vaso?", planta.vaso != nil)
    return planta
}

let planta = montar()
print("e agora?", planta.vaso != nil)
```

```text
tem vaso? true
vaso apagado
e agora? false
```

O `weak` não entrou na conta do vaso. Ele foi apagado ao fim da função, e a referência fraca virou **`nil` sozinha**. Por isso um `weak` é sempre optional: o objeto pode sumir a qualquer momento.

## unowned: tenho certeza de que ele existe

`unowned` também não segura, e não é optional. Você promete que o objeto **vive mais** do que quem aponta:

```swift main.swift
final class Horta {
    let nome = "Varanda"
}

final class Relatorio {
    unowned let horta: Horta
    init(horta: Horta) { self.horta = horta }
    func titulo() -> String { "Relatório: \(horta.nome)" }
}

var horta: Horta? = Horta()
let relatorio = Relatorio(horta: horta!)
print(relatorio.titulo())

horta = nil
print(relatorio.titulo())
```

```text
Relatório: Varanda
Fatal error: Attempted to read an unowned reference but object 0x5a79fba7eea0 was already destroyed
```

A promessa foi quebrada, e o programa parou. É parecido com a [exclamação](/conceitos/o-perigo-da-exclamacao-em-swift): prático enquanto é verdade.

## Qual escolher

| | Forte | `weak` | `unowned` |
| --- | --- | --- | --- |
| Segura o objeto? | Sim | Não | Não |
| Quando ele some | Não some | Vira `nil` | Derruba ao usar |
| É optional | Você escolhe | Sempre | Não precisa ser |
| Use para | Dono → parte | Parte → dono, avisos, telas | Parte que não existe sem o dono |

Na dúvida entre os dois últimos, `weak`. O preço é um `?`, e o do outro é uma queda.

## Onde os ciclos aparecem

```ramos
Ciclos comuns
Pai e filho -> o filho guarda o pai com força
Delegate -> a tela segura o objeto, e ele segura a tela pelo aviso
Closure guardada -> o objeto guarda a closure, e ela usa self
Timer -> o relógio segura a tela que o criou
```

O terceiro é o campeão, e tem artigo próprio: [closures que prendem objetos](/conceitos/closures-que-prendem-objetos-em-swift).

> [!sim] Desenhe setas
>
> Num papel, um círculo por objeto e uma seta por referência forte. Se der para sair de um círculo e **voltar a ele** seguindo as setas, há um ciclo. Troque a seta que aponta “para cima”, da parte para o dono.

> [!nao] Não ponha weak em tudo
>
> Se **ninguém** segurar com força, o objeto morre logo depois de nascer. `weak var sensor = Sensor()` já é `nil` na linha seguinte, e o compilador avisa.

> [!atencao] Struct não faz ciclo, mas participa
>
> Um ciclo precisa de objetos de classe. Só que uma struct ou um array **no meio do caminho** não o desfaz: a tela guarda uma lista, a lista guarda closures, e uma closure segura a tela. Siga as setas também por dentro das coleções.
