> [!definicao]
>
> Quase todo tipo no Swift pode ser copiado. Com **`~Copyable`**, que se lê “não copiável”, você retira essa permissão. O valor passa a existir **uma vez só**: pode ser **emprestado** ou **entregue**, e o compilador acompanha com quem ele está.

> [!analogia] O ingresso que o porteiro rasga
>
> Um ingresso de papel vale uma entrada. Você pode **mostrar** a um amigo e guardar de volta. Pode **dar** a ele, e aí você não entra mais. Na porta, o porteiro **rasga**: acabou. Se desse para tirar cópia, a sala lotaria. Aqui, a graça do ingresso é justamente ser **um**.

```animacao
ingresso-rasgado-sw
```

## O problema

Alguns valores não podem ter dois donos: um arquivo aberto, uma conexão, um pagamento que só pode ser enviado uma vez. Com uma struct comum, uma cópia distraída envia duas vezes. Assim, não:

```swift Ingresso.swift
struct Ingresso: ~Copyable {
    let sala: Int

    consuming func entrar() {
        print("entrou na sala", sala)
    }

    deinit { print("ingresso \(sala) encerrado") }
}

func mostrar(_ ingresso: borrowing Ingresso) {
    print("é da sala", ingresso.sala)
}
```

```swift main.swift
func noite() {
    let meu = Ingresso(sala: 3)
    mostrar(meu)
    mostrar(meu)
    meu.entrar()
    print("fim da noite")
}

noite()
```

```text
é da sala 3
é da sala 3
entrou na sala 3
ingresso 3 encerrado
fim da noite
```

- **`borrowing`**: a função **pega emprestado**, lê e devolve. Pode ser feito quantas vezes quiser.
- **`consuming`**: quem recebe **fica com ele**. Depois de `entrar()`, `meu` não existe mais.
- O **`deinit`** rodou logo que ele acabou, antes do “fim da noite”. Uma struct comum não pode ter `deinit`. Esta pode, porque só existe uma.

Usar depois de entregue não compila:

```swift main.swift
func golpe() {
    let meu = Ingresso(sala: 3)
    meu.entrar()
    meu.entrar()
}
```

```text
main.swift:2:9: error: 'meu' consumed more than once
1 | func golpe() {
2 |     let meu = Ingresso(sala: 3)
  |         `- error: 'meu' consumed more than once
3 |     meu.entrar()
  |     `- note: consumed here
4 |     meu.entrar()
  |     `- note: consumed again here
5 | }
6 |
```

A mensagem aponta as duas linhas: onde foi gasto e onde se tentou gastar de novo. O engano não chega a virar programa.

## Entregar

Uma atribuição comum também entrega:

```swift main.swift
struct Ingresso: ~Copyable {
    let sala: Int
}

func trocar() {
    let meu = Ingresso(sala: 3)
    let dela = meu
    print(meu.sala, dela.sala)
}
```

```text
main.swift:6:9: error: 'meu' used after consume
 4 |
 5 | func trocar() {
 6 |     let meu = Ingresso(sala: 3)
   |         `- error: 'meu' used after consume
 7 |     let dela = meu
   |                `- note: consumed here
 8 |     print(meu.sala, dela.sala)
   |           `- note: used here
 9 | }
10 |
```

Com `Int`, `let dela = meu` faria uma cópia. Aqui, o valor **mudou de mão**, e `meu` ficou vazio.

## As três formas de receber

| Parâmetro | Quem chama | Dentro da função |
| --- | --- | --- |
| `borrowing T` | Continua com o valor | Só lê |
| `inout T` | Recebe de volta, talvez alterado | Lê e muda |
| `consuming T` | **Perde** o valor | Faz o que quiser, e ele acaba ali |

Para tipos que não copiam, é **obrigatório** escolher uma. As mesmas palavras existem para tipos comuns, como dica de desempenho, e quase nunca são necessárias.

## Guardar

Uma lista comum exige itens copiáveis, e recusa este ingresso. O Swift 6.4 trouxe coleções que aceitam:

```swift main.swift
func carteira() {
    var bolso = UniqueArray<Ingresso>()
    bolso.append(Ingresso(sala: 1))
    bolso.append(Ingresso(sala: 2))
    print("tenho", bolso.count)

    let ultimo = bolso.removeLast()
    ultimo.entrar()
}

carteira()
```

```text
tenho 2
entrou na sala 2
ingresso 2 encerrado
ingresso 1 encerrado
```

`UniqueArray` é uma lista que **também** não pode ser copiada, e `UniqueBox` guarda um valor só, no heap. Num aplicativo, as duas pedem **iOS 27**. O tipo não copiável em si não pede versão nova.

Um optional também pode guardar um deles, e o método `take()` tira o valor e deixa `nil` no lugar.

## Quando usar

| Situação | Vale? |
| --- | --- |
| Algo que precisa ser fechado **uma** vez: arquivo, conexão, trava | Sim |
| Algo que só pode ser usado uma vez: senha descartável, pagamento | Sim |
| Buffer grande que não pode ser duplicado por engano | Sim |
| Planta, rega, configuração | Não |

Em código de aplicativo, você vai **encontrar** mais do que escrever: `Mutex` e `Atomic`, usados para [proteger dados](/conceitos/mutex-e-atomics-em-swift), são não copiáveis. Agora a mensagem `cannot be copied` ou `used after consume` já tem explicação.

> [!sim] Um recurso que se fecha sozinho
>
> Uma struct `~Copyable` que abre no `init` e fecha no `deinit` garante o fechamento, sem [defer](/conceitos/defer-em-swift) e sem o custo de contar referências de uma classe.

> [!nao] Não use para economizar cópias em dados comuns
>
> Listas e textos já têm a [cópia só quando muda](/conceitos/copia-so-quando-muda-em-swift). Tirar a permissão de copiar espalha `borrowing` e `consuming` pelo projeto inteiro.

> [!atencao] O til não é uma negação completa
>
> `~Copyable` quer dizer “**não suponha** que copia”. Numa função genérica, `<T: ~Copyable>` aceita os que não copiam **e** os que copiam. É um afrouxamento da exigência, e não uma exigência nova. Todo generic comum tem, escondido, um “precisa ser copiável”, e o til o retira.
