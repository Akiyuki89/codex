> [!definicao]
>
> Você escreve **código-fonte**, que é texto. O **compilador** transforma esse texto em algo que a máquina executa. O Kotlin tem **várias saídas**: uma para a máquina virtual do Java, uma para o Android, uma para código de máquina e outra para o navegador.

> [!analogia] Uma massa, três formas
>
> A massa do bolo é a mesma. Se você despeja na forma redonda, sai um bolo. Na forminha, saem bolinhos. No tabuleiro, sai uma placa para cortar. A **massa** é o seu código em Kotlin. A **forma** é o destino que você escolhe na hora de compilar.

```animacao
massa-em-tres-formas-kt
```

## A saída mais comum: a JVM

**JVM** é a sigla de *Java Virtual Machine*, máquina virtual do Java. É um programa que finge ser um computador e entende uma língua própria, o **bytecode**. Quem tem a JVM instalada roda o mesmo arquivo no Windows, no Linux ou no Mac.

**Do texto ao resultado**

```fluxo
passeio.kt
kotlinc (compilador)
PasseioKt.class (bytecode)
JVM
Tela
```

Com este arquivo:

```kotlin passeio.kt
fun main() {
    println("Bora passear, Rex!")
}
```

```text
Bora passear, Rex!
```

O comando `kotlinc passeio.kt -d saida` cria o arquivo `PasseioKt.class`. O programa `javap`, que vem com o Java, mostra o bytecode de dentro dele:

```text javap -c PasseioKt (trecho)
public static final void main();
  Code:
     0: ldc           #8    // String Bora passear, Rex!
     2: getstatic     #14   // Field java/lang/System.out:Ljava/io/PrintStream;
     5: swap
     6: invokevirtual #20   // Method java/io/PrintStream.println:(Ljava/lang/Object;)V
     9: return
```

Você não precisa ler isso no dia a dia. Só repare em duas coisas: são passos miúdos, e o Kotlin está chamando o `System.out` **do Java**. É por isso que as duas linguagens convivem tão bem.

## No Android

O celular não tem a JVM. Ele tem o **ART** (*Android Runtime*), que entende outro formato, o **DEX**. Então há uma etapa a mais:

**Do texto ao celular**

```fluxo
Arquivos .kt
Bytecode .class
D8 ou R8
classes.dex
Aplicativo assinado
ART
```

**D8** é a ferramenta que converte bytecode em DEX. **R8** faz o mesmo e ainda [encolhe o aplicativo](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), jogando fora o que ninguém usa. Você não chama nenhuma das duas: o Gradle, que monta o projeto, chama por você.

## Sem máquina virtual

O **Kotlin/Native** gera **código de máquina** direto, usando a **LLVM**, a mesma base de compiladores que o Swift e o Rust usam. É o caminho do iPhone, onde aplicativos comuns não podem compilar código durante o uso, como a JVM faz.

| Destino | O que sai | Quem executa |
| --- | --- | --- |
| **Kotlin/JVM** | Bytecode `.class` | JVM |
| **Android** | DEX | ART |
| **Kotlin/Native** | Código de máquina | O próprio processador |
| **Kotlin/JS** | JavaScript | Navegador ou Node |
| **Kotlin/Wasm** | WebAssembly | Navegador ou outro motor |

O **WebAssembly** é um formato binário que os navegadores executam. A versão para ele virou estável no Kotlin 2.5.0.

## Compilar durante o uso

A JVM começa **interpretando** o bytecode, passo a passo. Quando percebe que um trecho roda muito, ela o compila para código de máquina ali na hora. Isso se chama **JIT** (*just in time*, na hora certa). O ART faz parecido e ainda guarda o resultado para a próxima vez.

A consequência aparece no celular: a **primeira** abertura de um aplicativo recém-instalado tende a ser mais lenta, porque pouca coisa foi compilada. Existe remédio, os [Baseline Profiles](/conceitos/baseline-profiles-em-kotlin), e ele aparece no módulo de performance.

> [!atencao] Uma biblioteca não serve em qualquer forma
>
> Compartilhar a massa tem limite. Uma biblioteca que usa classes do Java só funciona na JVM e no Android. Para rodar também no iPhone, ela precisa ter sido escrita para vários destinos. Antes de adotar uma num projeto [multiplataforma](/conceitos/kotlin-multiplatform), confira na página dela a lista de alvos.
