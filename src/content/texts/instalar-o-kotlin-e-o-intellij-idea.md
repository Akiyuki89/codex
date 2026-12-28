> [!definicao]
>
> Para escrever Kotlin no computador você precisa de duas coisas: um **JDK**, que são as ferramentas do Java, e um **editor** que entenda a linguagem. O **IntelliJ IDEA** é o editor da mesma empresa que criou o Kotlin, e já traz o compilador dentro.

> [!analogia] Montar a bancada da oficina
>
> Antes do primeiro móvel, o marceneiro arruma a bancada. A **mesa** firme é o editor. A **energia elétrica** que move as máquinas é o JDK. A **serra** é o compilador, e ela já vem parafusada na mesa. Você monta a bancada uma vez e trabalha nela por anos.

```animacao
bancada-da-oficina-kt
```

## O que é cada peça

| Peça | O que faz | Precisa instalar? |
| --- | --- | --- |
| **JDK** (*Java Development Kit*) | Executa e monta programas da JVM | Sim, e o IntelliJ baixa para você |
| **IDE** (*ambiente de desenvolvimento*) | Editor que completa, colore e aponta erro | Sim |
| **Compilador do Kotlin** | Transforma texto em programa | Já vem na IDE |
| **Gradle** | Monta o projeto e baixa bibliotecas | Vem com cada projeto |

## O caminho recomendado

1. Baixe o **IntelliJ IDEA** em `jetbrains.com/idea`. Hoje existe um instalador só: a parte básica é gratuita e dá conta desta trilha, e recursos avançados pedem assinatura.
2. Abra e escolha **New Project**.
3. Em **Language**, marque **Kotlin**. Em **Build system**, marque **Gradle**. Em **Gradle DSL**, marque **Kotlin**.
4. Em **JDK**, escolha **Download JDK** e pegue uma versão **LTS**. LTS (*long-term support*) é a versão que recebe correções por anos. A mais nova é a **25**.
5. Aperte **Create** e espere. Na primeira vez ele baixa bastante coisa.
6. Abra o `Main.kt` e clique no triângulo verde ao lado de `fun main()`.

Se um texto apareceu na parte de baixo da janela, a bancada está pronta.

## Já sei que quero Android

Instale o **Android Studio** no lugar do IntelliJ. Ele é construído sobre o IntelliJ, com emulador, editor de telas e o kit do Android. Traz o Kotlin e um JDK. O passo a passo está em [Android Studio e o primeiro aplicativo](/conceitos/android-studio-e-o-primeiro-aplicativo).

Os primeiros módulos desta trilha funcionam bem em qualquer um dos dois.

## Pelo terminal, se você gosta dele

No Linux e no Mac, o **SDKMAN!** instala e troca versões:

```bash
sdk install java
sdk install kotlin
```

No Mac, também serve `brew install kotlin`. No Windows, a documentação recomenda baixar o `kotlin-compiler-2.5.0.zip` da página de versões no GitHub e pôr a pasta `kotlinc/bin` no `PATH`, que é a lista de lugares onde o terminal procura comandos.

Confira:

```bash
java -version
kotlinc -version
```

```text
openjdk version "25.0.5.1" 2026-11-17 LTS
OpenJDK Runtime Environment Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS)
OpenJDK 64-Bit Server VM Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS, mixed mode, sharing)
info: kotlinc-jvm 2.5.0 (JRE 25.0.5.1+2-LTS)
```

Os números do seu computador podem ser outros. O que importa é os **dois** comandos responderem.

## E o VS Code?

Existe a extensão oficial **Kotlin by JetBrains**, ainda em fase **Alpha**. Ela completa código, mostra erros e renomeia. Para aprender e para projetos de servidor, dá para usar. Para Android, a própria documentação aponta o IntelliJ e o Android Studio como a melhor experiência.

## Quando não funciona

- **`kotlinc: command not found`**: a pasta `bin` não está no `PATH`. Abra um terminal novo depois de instalar.
- **`JAVA_HOME is not set`**: alguma ferramenta procura o JDK por essa variável. Aponte-a para a pasta do JDK, e não para a pasta `bin` de dentro dela.
- **O compilador recusa o Java antigo**: a partir do Kotlin 2.5.0 o compilador precisa rodar em JDK **17 ou mais novo**.
- **Tudo vermelho na IDE, e o projeto roda**: o índice da IDE se perdeu. Use **File → Invalidate Caches**.

> [!atencao] Dois JDKs, papéis diferentes
>
> O JDK que **roda** o compilador e a versão de Java para a qual você **gera** código são escolhas separadas. Dá para usar o JDK 25 e gerar bytecode para Java 17, com `kotlinc -jvm-target 17`. No Android isso importa: quem define o limite é a ferramenta do Android, e não o Java instalado na sua máquina.
