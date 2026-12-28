> [!definicao]
>
> Quando algo não fecha, o **compilador** escreve uma mensagem com o **lugar** e o **motivo**. **Erro** impede o programa de ser criado. **Aviso** (*warning*) deixa passar, mas aponta algo suspeito.

> [!analogia] O recado na margem da prova
>
> A professora não devolve a prova só com um X. Ela circula o ponto exato e escreve na **margem**: “faltou a unidade”. Quem lê o recado conserta em um minuto. Quem só vê o vermelho e desanima refaz a prova inteira. O compilador é essa professora, e corrige na hora.

```animacao
recado-na-margem-kt
```

## Anatomia de uma mensagem

```kotlin Main.kt
fun main() {
    val minutos: Int = "30"
    println(minutos)
}
```

```text
Main.kt:2:22: error: initializer type mismatch: expected 'Int', actual 'String'.
    val minutos: Int = "30"
                     ^
```

Leia em quatro partes:

1. `Main.kt:2:22` é o **endereço**: arquivo, linha 2, coluna 22.
2. `error` é a **gravidade**.
3. Depois vem o **motivo**: o combinado era um `Int`, e chegou um `String`.
4. O `^` marca o ponto da linha onde a conta não fechou. Aqui, o `=` que tenta juntar os dois.

## Os quatro que mais aparecem

**1. Nome que não existe.** Quase sempre é erro de digitação ou `import` faltando:

```kotlin Main.kt
fun main() {
    val nome = "Rex"
    printn(nome)
    println(nmoe)
}
```

```text
Main.kt:3:5: error: unresolved reference 'printn'.
    printn(nome)
    ^^^^^^
Main.kt:4:13: error: unresolved reference 'nmoe'.
    println(nmoe)
            ^^^^
```

*Unresolved reference* quer dizer “procurei esse nome e não achei”.

**2. Tentar trocar o que é fixo:**

```kotlin Main.kt
fun main() {
    val minutos = 30
    minutos = 45
}
```

```text
Main.kt:3:5: error: 'val' cannot be reassigned.
    minutos = 45
    ^^^^^^^
```

Com [val](/conceitos/val-e-var-em-kotlin), o valor não muda. Ou você cria outro nome, ou usa `var`.

**3. Pode estar vazio:**

```kotlin Main.kt
fun main() {
    val apelido: String? = null
    println(apelido.length)
}
```

```text
Main.kt:3:20: error: unsafe call on receiver of nullable type 'String?'. Consider using a safe call '?.' or non-null asserted call '!!.'.
    println(apelido.length)
                   ^
```

O `?` diz que o apelido **pode faltar**. A mensagem já sugere as duas saídas, `?.` e `!!`. A primeira é a boa: veja [chamada segura](/conceitos/chamada-segura-e-operador-elvis-em-kotlin).

**4. Faltou devolver:**

```kotlin Main.kt
fun preco(minutos: Int): Int {
    if (minutos <= 30) {
        return 25
    }
}
```

```text
Main.kt:5:1: error: missing return statement.
}
^
```

A função prometeu um `Int` e, num dos caminhos, não entrega nada.

## Aviso não é enfeite

```kotlin Main.kt
fun main() {
    val nome = "rex"
    nome.uppercase()
    println(nome)
}
```

```text avisos
Main.kt:3:10: warning: unused return value of 'uppercase'.
    nome.uppercase()
         ^^^^^^^^^
```

O programa compila, roda e imprime `rex`, em minúsculas. O autor queria `REX`. A função `uppercase()` **devolve um texto novo**, e ele foi jogado fora. Até a versão 2.4, isso passava calado. No 2.5.0, a conferência de **resultado ignorado** vem ligada.

O conserto é guardar o resultado: `println(nome.uppercase())`.

Quando ignorar for mesmo a intenção, diga em voz alta com `val _ = ...`.

## Muitos erros de uma vez

Uma chave esquecida pode gerar vinte mensagens. Não leia as vinte:

- [ ] Vá para a **primeira**.
- [ ] Conserte só ela.
- [ ] Compile de novo. É comum a lista inteira sumir.
- [ ] Sobrou alguma? Repita.

Se a frase não ajudar, pesquise **o motivo**, sem os seus nomes. “Argument type mismatch kotlin” acha resposta. “Main.kt linha 7 não funciona” não acha.

> [!atencao] Trate aviso como erro no servidor de testes
>
> Projeto com trezentos avisos é projeto em que ninguém lê o próximo. A opção `allWarningsAsErrors = true`, dentro de `kotlin { compilerOptions { } }` no Gradle, faz a montagem falhar quando surge um aviso. Ligue cedo, com a lista zerada. Ligar depois, com trezentos pendentes, só gera briga.
