> [!definicao]
>
> Uma exceção **checada** é a que o **compilador confere**: ou você a trata com `catch`, ou avisa com `throws` que ela pode sair dali. As **não checadas**, filhas de `RuntimeException`, não têm essa cobrança.

> [!analogia] A bula do remédio
>
> Remédio que **pode** dar sono vem com aviso na caixa, por lei. Quem compra **precisa** saber e decidir: não dirijo hoje. Já ninguém escreve na caixa “se você tropeçar nela, pode cair”. Tropeçar é descuido, pode acontecer com **qualquer** objeto, e um aviso em tudo não avisaria nada.

```animacao
bula-do-remedio-java
```

## O Java cobrando

```java Cobra.java
void main() {
    String texto = Files.readString(Path.of("cardapio.txt"));
    IO.println(texto);
}
```

Rodando com `java Cobra.java`:

```text saída
Cobra.java:2: error: unreported exception IOException; must be caught or declared to be thrown
    String texto = Files.readString(Path.of("cardapio.txt"));
                                   ^
1 error
error: compilation failed
```

Tradução: “isto pode dar `IOException`. **Capture** ou **declare**”. Ler arquivo depende do mundo lá fora: ele pode não existir, o disco pode falhar. O código pode estar perfeito, e ainda assim dar errado.

## As duas respostas

```java Trata.java
String lerOuPadrao() {
    try {
        return Files.readString(Path.of("cardapio.txt"));
    } catch (IOException e) {
        return "Cardápio em manutenção";
    }
}

String ler() throws IOException {
    return Files.readString(Path.of("cardapio.txt"));
}

void main() {
    IO.println(lerOuPadrao());
}
```

Rodando com `java Trata.java`:

```text saída
Cardápio em manutenção
```

O primeiro **resolveu**. O segundo só **avisou**, com `throws`, e passou o problema a quem o chamar. O `throws` não trata nada: é a bula.

| | Checada | Não checada |
| --- | --- | --- |
| Herda de | `Exception` | `RuntimeException` |
| O compilador | Cobra | Fica quieto |
| Costuma ser | O mundo lá fora falhou | Alguém errou no código |
| Exemplos | `IOException`, `SQLException` | `NullPointerException`, `IllegalArgumentException` |

## Embrulhar

E se quem chama não tem o que fazer com um `IOException`? É comum trocá-la por uma não checada, **levando a original junto**:

```java Embrulha.java
String ler(String nome) {
    try {
        return Files.readString(Path.of(nome));
    } catch (IOException e) {
        throw new UncheckedIOException("Não consegui ler " + nome, e);
    }
}

void main() {
    ler("cardapio.txt");
}
```

Rodando com `java Embrulha.java`:

```text saída
Exception in thread "main" java.io.UncheckedIOException: Não consegui ler cardapio.txt
	at Embrulha.ler(Embrulha.java:5)
	at Embrulha.main(Embrulha.java:10)
Caused by: java.nio.file.NoSuchFileException: cardapio.txt
	at Embrulha.ler(Embrulha.java:3)
	at Embrulha.main(Embrulha.java:10)
	at jdk.compiler/com.sun.tools.javac.launcher.SourceLauncher.execute(SourceLauncher.java:256)
	at jdk.compiler/com.sun.tools.javac.launcher.SourceLauncher.run(SourceLauncher.java:138)
	at jdk.compiler/com.sun.tools.javac.launcher.SourceLauncher.main(SourceLauncher.java:76)
```

Olhe o **`Caused by`**: é a original, que veio junto porque passamos o `e`. Sem ele, saberíamos que não leu, e nunca o motivo.

## A briga antiga

Há quem ame e quem odeie as checadas. Na prática de hoje, Spring e a maioria das bibliotecas novas usam **não checadas**, por dois motivos: elas não se dão bem com lambdas, e muita gente “resolve” a cobrança com um `catch` vazio, o que é bem pior.

**O compilador cobrou**

```fluxo
Sei o que fazer aqui? catch
Quem chama sabe? throws
Ninguém sabe? Embrulhe em uma não checada, com a causa
```

- [ ] Nunca respondi com `catch` vazio
- [ ] Ao embrulhar, passei a causa
- [ ] Entendo que `throws` é só aviso

> [!nao] throws Exception em tudo
>
> Cala o compilador e transforma a bula em “pode acontecer qualquer coisa”. Serve no `main` de um exemplo, e olhe lá.

> [!atencao] InterruptedException é especial
>
> Ela diz “pediram para você parar”. Se capturar, chame `Thread.currentThread().interrupt()` ou deixe-a passar. Engoli-la faz o programa não encerrar.
