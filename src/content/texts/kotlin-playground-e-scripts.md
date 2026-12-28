> [!definicao]
>
> O **Kotlin Playground** é uma página onde você escreve Kotlin e aperta um botão para rodar. Um **script** é um arquivo `.kts` que roda **de cima para baixo**, sem projeto e sem a função `main`. Os dois servem para **experimentar**.

> [!analogia] O guardanapo da ideia
>
> Na lanchonete, alguém pergunta: “caberia uma mesa ali?”. Você pega um **guardanapo** e rabisca. Não abre o programa de plantas da casa para isso. O Playground e os scripts são o guardanapo: rápidos, descartáveis e ótimos para tirar uma dúvida. A planta de verdade vem depois, no projeto.

```animacao
guardanapo-da-ideia-kt
```

## No navegador

Abra `play.kotlinlang.org`. Já há um programa pronto na tela. Troque por este e aperte **Run**:

```kotlin Main.kt
fun main() {
    val caes = listOf("Rex", "Bia", "Thor")
    println("Hoje são ${caes.size} passeios")
    println(caes.sorted())
}
```

```text
Hoje são 3 passeios
[Bia, Rex, Thor]
```

O que o Playground oferece:

- escolher a **versão** do Kotlin, inclusive as de teste;
- escolher o destino, como JVM ou JavaScript;
- usar a biblioteca padrão e as [coroutines](/conceitos/o-que-sao-coroutines-em-kotlin) sem configurar nada;
- **Copy link**, que cria um endereço com o seu código, ótimo para pedir ajuda.

## Num arquivo só

Com o Kotlin [instalado](/conceitos/instalar-o-kotlin-e-o-intellij-idea), um script vira um comando seu:

```kotlin contas.kts
val minutos = listOf(30, 45, 20)
println("Hoje: ${minutos.sum()} minutos")
```

```bash
kotlinr contas.kts
```

```text
Hoje: 95 minutos
```

Repare que **não há `main`**. No script, o próprio arquivo é o programa.

O comando chama-se `kotlinr`, com “r” de *run*. Até a versão 2.4.10 ele se chamava `kotlin`. O nome antigo ainda funciona, com um aviso de que vai deixar de existir:

```text
warning: the 'kotlin' executable is deprecated; use 'kotlinr' instead to avoid ambiguity with the Kotlin toolchain's 'kotlin' command.
```

## Dentro do IntelliJ

O IntelliJ IDEA e o Android Studio têm os **scratches**, folhas de rascunho. Vá em **File → New → Scratch File** e escolha **Kotlin**. O resultado de cada linha aparece **do lado dela**. A vantagem sobre o Playground é poder usar as classes do seu projeto.

## Qual usar

| Situação | Onde |
| --- | --- |
| Primeira aula, computador emprestado | Playground |
| Mostrar um erro para alguém | Playground, com o link |
| Tarefa sua que se repete, como renomear fotos | Script `.kts` |
| Testar uma função do projeto | Scratch |
| Algo que outras pessoas vão usar | Projeto com [Gradle](/conceitos/gradle-em-poucas-palavras-em-kotlin) |

> [!nao] Não cole segredo
>
> O Playground é um site: o código vai para um servidor, e o link é aberto por qualquer pessoa que o receba. Senha, chave de API e código da empresa ficam fora dele.

> [!atencao] O nome do arquivo muda a velocidade
>
> Um `.kts` comum é **compilado toda vez** que roda. Chame o mesmo arquivo de `contas.main.kts` e o Kotlin guarda o resultado da compilação. No laboratório desta trilha, a segunda execução caiu de cerca de 4 segundos para pouco mais de 1. O final `.main.kts` também permite pedir bibliotecas de dentro do próprio script.
