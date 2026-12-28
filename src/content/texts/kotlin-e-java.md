> [!definicao]
>
> **Java** é uma linguagem de 1995, muito usada em empresas e no começo do Android. **Kotlin** nasceu depois, para rodar **no mesmo lugar**. As duas se transformam no mesmo tipo de arquivo, e por isso uma chama o código da outra **sem tradutor**.

> [!analogia] Vizinhos que dividem o quintal
>
> Duas casas, dois estilos de decoração, um **quintal só**. O churrasco de uma serve na mesa da outra, porque o quintal é o mesmo. Você pode reformar um cômodo por vez, sem derrubar nada. O quintal é a **JVM**, a máquina virtual do Java, que executa os dois.

```animacao
vizinhos-do-quintal-kt
```

## A mesma ficha, nas duas

Uma ficha de cão em Java, do jeito que você vai achar em projeto antigo:

```java CaoJava.java
public class CaoJava {
    private final String nome;
    private final int minutos;

    public CaoJava(String nome, int minutos) {
        this.nome = nome;
        this.minutos = minutos;
    }

    public String getNome() { return nome; }
    public int getMinutos() { return minutos; }
}
```

Em Kotlin:

```kotlin Cao.kt
data class Cao(val nome: String, val minutos: Int)
```

A versão de uma linha ainda faz **mais**: já sabe se imprimir, se comparar e se copiar.

Seja justo com o Java: desde a versão 16 ele tem os `record`, que resolvem este caso também em uma linha. O Java evolui, e boa parte do código que está nas empresas é anterior a isso.

## As duas juntas

Kotlin usa a classe Java como se fosse sua:

```kotlin Main.kt
fun main() {
    val antigo = CaoJava("Rex", 30)
    val novo = Cao(antigo.nome, antigo.minutos)

    println(antigo.nome)
    println(novo)
}
```

```text
Rex
Cao(nome=Rex, minutos=30)
```

Repare em `antigo.nome`. O Java só tem o método `getNome()`, e o Kotlin deixa você escrever como **propriedade**. É a mesma chamada, com menos sinais.

## O que muda no dia a dia

| Assunto | Java | Kotlin |
| --- | --- | --- |
| Fim de linha | `;` obrigatório | Sem `;` |
| Valor ausente | Qualquer objeto pode ser `null` | Só o tipo com `?` pode ser `null` |
| Criar objeto | `new Cao("Rex", 30)` | `Cao("Rex", 30)` |
| Texto com valores | `"Olá, " + nome` | `"Olá, $nome"` |
| Comparar conteúdo | `a.equals(b)` | `a == b` |
| Função solta | Só dentro de classe | Pode ficar fora de classe |
| Exceção verificada | O compilador obriga a tratar | Não existe |
| Tarefas simultâneas | Threads e threads virtuais | [Coroutines](/conceitos/o-que-sao-coroutines-em-kotlin) e as mesmas threads |

A linha do `null` é a que mais evita quedas de aplicativo. Ela tem um [módulo inteiro](/conceitos/tipos-que-aceitam-null-em-kotlin) nesta trilha.

## Preciso aprender Java antes?

Não. Comece por Kotlin. Um pouco de leitura de Java ajuda depois, por três motivos:

- O **Android** foi escrito com muita coisa em Java, e a documentação ainda mostra exemplos nela.
- Muitas **bibliotecas** são Java por dentro.
- **Projetos antigos** misturam as duas.

O IntelliJ IDEA e o Android Studio têm um conversor: cole código Java num arquivo Kotlin, e ele oferece a tradução. O resultado funciona, só que costuma ficar com sotaque. Leia e ajuste.

## Quando ficar no Java

Se a equipe domina Java, o sistema está estável e ninguém pediu recursos novos, trocar tudo de uma vez é risco sem ganho. O caminho seguro é escrever **o próximo arquivo** em Kotlin e deixar os velhos como estão. Veja [Kotlin e Java no mesmo projeto](/conceitos/kotlin-e-java-no-mesmo-projeto).

> [!atencao] A fronteira tem um buraco
>
> A segurança do Kotlin contra `null` vale para o código Kotlin. Um método de Java pode devolver `null` sem avisar, e o compilador não tem como saber. Esses tipos vindos de fora merecem conferência na entrada: veja [tipos que vêm do Java](/conceitos/tipos-que-vem-do-java-em-kotlin).
