> [!definicao]
>
> **`defer`** guarda um bloco de código para o momento da **saída**. Não importa por onde se saia do trecho, por `return`, por erro ou pelo fim: o bloco roda.

> [!analogia] O bilhete na porta
>
> Ao abrir a torneira do quintal, você cola um bilhete **na porta de saída**: “fechar a torneira”. Aí vai cuidar da horta. Pode terminar com calma, pode sair correndo porque o telefone tocou. De todo jeito, você **passa pela porta** e lê o bilhete. Quem deixa para lembrar no fim, um dia sai correndo e alaga o quintal.

```animacao
bilhete-na-porta-sw
```

## O problema

Esta função tem três saídas, e cada uma precisa fechar a torneira:

```swift Antes.swift
func regarTudo(litros: Int, temPressa: Bool) -> String {
    print("torneira aberta")
    if litros == 0 {
        print("torneira fechada")
        return "sem água"
    }
    if temPressa {
        return "fica para depois"
    }
    print("torneira fechada")
    return "tudo regado"
}
```

Achou o vazamento? A saída do meio esqueceu. Com `defer`, a limpeza é combinada **uma vez**, ao lado da abertura:

```swift main.swift
func regarTudo(litros: Int, temPressa: Bool) -> String {
    print("torneira aberta")
    defer { print("torneira fechada") }

    if litros == 0 { return "sem água" }
    if temPressa { return "fica para depois" }
    return "tudo regado"
}

print(regarTudo(litros: 10, temPressa: true))
print("--")
print(regarTudo(litros: 10, temPressa: false))
```

```text
torneira aberta
torneira fechada
fica para depois
--
torneira aberta
torneira fechada
tudo regado
```

Quem criar a quarta saída amanhã não precisa lembrar de nada.

## Funciona com erro também

```swift main.swift
struct SemAgua: Error {}

func encher(litros: Int) throws {
    print("abrindo o registro")
    defer { print("fechando o registro") }

    guard litros > 0 else { throw SemAgua() }
    print("enchendo \(litros) litros")
}

do {
    try encher(litros: 0)
} catch {
    print("deu erro:", error)
}
```

```text
abrindo o registro
fechando o registro
deu erro: SemAgua()
```

Em outras linguagens esse papel é do `finally`. O `defer` tem uma vantagem: fica **junto** de quem abriu, e não vinte linhas abaixo.

## Vários, em ordem inversa

```swift main.swift
func montar() {
    print("1 estende a lona")
    defer { print("1 dobra a lona") }

    print("2 põe os vasos")
    defer { print("2 tira os vasos") }

    print("3 trabalha")
}

montar()
```

```text
1 estende a lona
2 põe os vasos
3 trabalha
2 tira os vasos
1 dobra a lona
```

O último a entrar é o primeiro a sair, como pratos empilhados. Faz sentido: não dá para dobrar a lona com os vasos em cima.

## Vale para o trecho, não só para a função

O `defer` é do **bloco** em que está. Dentro de um `for`, ele roda ao fim de cada volta. Dentro de um `if`, ao fim do `if`:

```swift main.swift
for vaso in ["Salsa", "Alecrim"] {
    defer { print("  próximo") }
    if vaso == "Salsa" { continue }
    print("regando", vaso)
}
```

```text
  próximo
regando Alecrim
  próximo
```

O `continue` pulou a rega, e não pulou o `defer`.

## Onde se usa

- Fechar arquivo, conexão ou transação de banco.
- Desligar o indicador de “carregando”, tenha dado certo ou não.
- Devolver um cadeado que foi trancado para mexer num dado.

Desde o Swift 6.4, o bloco pode ter `await` dentro de uma [função assíncrona](/conceitos/funcoes-assincronas-em-swift). Antes, isso não compilava.

> [!sim] Escreva logo depois de abrir
>
> Abriu na linha 3, `defer` na linha 4. Se uma saída antecipada ficar entre os dois, o bilhete ainda não foi colado, e a limpeza **não** acontece.

> [!nao] Não faça nada importante ali
>
> O `defer` é para arrumar a casa. Mudar o resultado ou dar um `return` de dentro dele confunde quem lê, e o `return` nem compila.

> [!atencao] O retorno é calculado antes
>
> Em `defer { contador += 1 }; return contador`, a função devolve o valor **antigo**. Primeiro o Swift calcula o que vai devolver, depois roda o `defer`. É o truque por trás de funções que entregam um número e já deixam o próximo pronto.
