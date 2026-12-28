> [!definicao]
>
> Um parâmetro **`inout`** entra com um valor, pode ser **alterado** pela função e **volta** para a variável de quem chamou. O nome vem do inglês: entra (*in*) e sai (*out*).

> [!analogia] O caderno para corrigir
>
> Você pode dar ao professor uma **cópia** da redação. Ele rabisca à vontade, e o seu caderno continua igual. Ou pode entregar **o próprio caderno**: “corrija aqui”. Ele volta com as marcas. Enquanto está com o professor, você não escreve nele. O `&` é o gesto de entregar o caderno.

```animacao
caderno-para-corrigir-sw
```

## Os dois jeitos

```swift main.swift
struct Vaso {
    var planta: String
    var umidade: Int
}

func regado(_ vaso: Vaso) -> Vaso {
    var copia = vaso
    copia.umidade += 30
    return copia
}

func regar(_ vaso: inout Vaso) {
    vaso.umidade += 30
}

var alecrim = Vaso(planta: "Alecrim", umidade: 20)

let depois = regado(alecrim)
print(alecrim.umidade, depois.umidade)

regar(&alecrim)
print(alecrim.umidade)
```

```text
20 50
50
```

`regado` devolveu **outro** vaso. `regar` mexeu **neste**. O `&` na chamada é obrigatório, para quem lê saber que `alecrim` pode sair diferente dali.

## O que pode entrar

```swift main.swift
func dobrar(_ numero: inout Int) { numero *= 2 }

let fixo = 5
dobrar(&fixo)
dobrar(&10)
```

```text
main.swift:4:8: error: cannot pass immutable value as inout argument: 'fixo' is a 'let' constant
1 | func dobrar(_ numero: inout Int) { numero *= 2 }
2 |
3 | let fixo = 5
  | `- note: change 'let' to 'var' to make it mutable
4 | dobrar(&fixo)
  |        `- error: cannot pass immutable value as inout argument: 'fixo' is a 'let' constant
5 | dobrar(&10)
6 |

main.swift:5:8: error: cannot pass immutable value as inout argument: literals are not mutable
3 | let fixo = 5
4 | dobrar(&fixo)
5 | dobrar(&10)
  |        `- error: cannot pass immutable value as inout argument: literals are not mutable
6 |
```

Precisa ser um lugar que guarda valor e aceita mudança: uma `var`, um campo de uma `var` (`&vaso.umidade`) ou uma posição de lista (`&alturas[0]`).

O exemplo mais conhecido da biblioteca troca dois itens de lugar:

```swift main.swift
var fila = ["Salsa", "Hortelã", "Alecrim"]
fila.swapAt(0, 2)
print(fila)

var a = 1, b = 2
swap(&a, &b)
print(a, b)
```

```text
["Alecrim", "Hortelã", "Salsa"]
2 1
```

## Um de cada vez

Enquanto o professor está com o caderno, ninguém mais escreve nele. O compilador confere:

```swift main.swift
func passar(_ ml: Int, de origem: inout Int, para destino: inout Int) {
    origem -= ml
    destino += ml
}

func ensaio() {
    var regador = 500
    passar(100, de: &regador, para: &regador)
    print(regador)
}
```

```text
main.swift:8:37: error: inout arguments are not allowed to alias each other
 6 | func ensaio() {
 7 |     var regador = 500
 8 |     passar(100, de: &regador, para: &regador)
   |                     |               `- error: inout arguments are not allowed to alias each other
   |                     `- note: previous aliasing argument
 9 |     print(regador)
10 | }
```

A regra se chama **exclusividade**. Sem ela, o resultado dependeria da ordem das linhas lá dentro. Quando o compilador não consegue provar, a conferência é feita com o programa rodando, e a infração derruba o aplicativo.

## Quando usar

| Situação | Prefira |
| --- | --- |
| Produzir um valor novo | Devolver com `return` |
| O tipo é seu e a mudança faz parte dele | Um [método `mutating`](/conceitos/metodos-que-modificam-em-swift): `alecrim.regar()` |
| Mexer em um valor de outro tipo, passo a passo | `inout` |
| Várias partes do aplicativo olhando o mesmo objeto | [Classe](/conceitos/struct-ou-classe-em-swift) |

> [!sim] Comece devolvendo
>
> Função que recebe e devolve é mais fácil de testar e de encadear. Vá para o `inout` quando ele deixar a chamada **mais** clara, e não por achar que é mais rápido.

> [!nao] Não use com tarefas que ficam para depois
>
> Uma [closure que escapa](/conceitos/closures-que-escapam-em-swift) não pode guardar um `inout`. O caderno já terá voltado para o dono quando ela resolver escrever.

> [!atencao] O & não é um endereço
>
> Quem vem de C pensa em ponteiro. A definição do Swift é outra: o valor entra, é alterado e **volta** no fim da função. Se a variável tiver um [observador](/conceitos/propriedades-e-observadores-em-swift), o `didSet` dispara **uma vez**, na volta, mesmo que a função mexa cinco vezes, e mesmo que não mexa em nada.
