> [!definicao]
>
> O **try-with-resources** é um `try` com **parênteses**. O que você abre ali dentro é **fechado sozinho** ao sair, com ou sem erro. Serve para arquivos, conexões e tudo o que precisa ser devolvido.

> [!analogia] A porta com mola
>
> Em casa, você precisa **lembrar** de fechar a porta. Se sai correndo porque o telefone tocou, ela fica aberta, e o gato foge. No hospital, a porta tem **mola**. Você passa devagar, correndo ou carregando uma maca, e ela **se fecha sozinha** atrás de você.

```animacao
porta-com-mola-java
```

## Por que é preciso fechar

O sistema empresta um número limitado de arquivos e conexões abertos. Cada um que você esquece fica **preso**. O programa funciona por horas e, de repente, “*Too many open files*”.

## A mola

```java Mola.java
class Geladeira implements AutoCloseable {
    Geladeira() { IO.println("abriu a geladeira"); }

    void pegar(String o) {
        if (o.equals("leite")) throw new IllegalStateException("acabou o leite");
        IO.println("pegou " + o);
    }

    @Override public void close() { IO.println("fechou a geladeira"); }
}

void main() {
    try (var g = new Geladeira()) {
        g.pegar("suco");
    }
    IO.println("--");
    try (var g = new Geladeira()) {
        g.pegar("leite");
    } catch (IllegalStateException e) {
        IO.println("Puxa, " + e.getMessage());
    }
}
```

Rodando com `java Mola.java`:

```text saída
abriu a geladeira
pegou suco
fechou a geladeira
--
abriu a geladeira
fechou a geladeira
Puxa, acabou o leite
```

Ninguém chamou `close()`. E, na segunda vez, a porta se fechou **antes** de o `catch` rodar.

Para uma classe sua ganhar a mola, basta assinar **`AutoCloseable`**, que tem um método só: `close()`.

## Com um arquivo

```java Arquivo.java
void main() throws IOException {
    var caminho = Path.of("pedidos.txt");
    Files.writeString(caminho, "suco\ncoxinha\nbolo\n");

    try (var leitor = Files.newBufferedReader(caminho)) {
        IO.println("Primeiro: " + leitor.readLine());
    }
}
```

Rodando com `java Arquivo.java`:

```text saída
Primeiro: suco
```

## Dois de uma vez

```java Dois.java
record Porta(String nome) implements AutoCloseable {
    Porta { IO.println("abre " + nome); }

    @Override public void close() { IO.println("fecha " + nome); }
}

void main() {
    try (var casa = new Porta("casa"); var quarto = new Porta("quarto")) {
        IO.println("dormindo");
    }
}
```

Rodando com `java Dois.java`:

```text saída
abre casa
abre quarto
dormindo
fecha quarto
fecha casa
```

Fecha **de dentro para fora**: o último aberto é o primeiro fechado. Assim, ninguém tranca a casa com o quarto aberto.

## Como era antes

```java
BufferedReader leitor = null;
try {
    leitor = Files.newBufferedReader(caminho);
    ...
} finally {
    if (leitor != null) leitor.close();   // e se o close falhar também?
}
```

Além de longo, tinha um furo: se o `close` também falhasse, o erro dele **escondia** o primeiro. A mola guarda os dois: o segundo vem como “*Suppressed*”, abaixo do principal.

| Precisa de mola | Não precisa |
| --- | --- |
| Arquivos, conexões, `Files.lines(...)` | Listas, textos, records |
| `HttpClient`, `ExecutorService` | `Files.readString` (ele fecha) |

- [ ] Tudo que abro está nos parênteses
- [ ] A IDE não mostra aviso de recurso aberto
- [ ] Minhas classes que seguram algo são `AutoCloseable`

> [!nao] Abrir fora e usar dentro
>
> `var l = abrir(); outraCoisa(); try (l) {...}`: se `outraCoisa` falhar, ninguém fecha. Abra **nos parênteses**.

> [!atencao] Devolver algo que depende do recurso
>
> Um método que devolve `Files.lines(...)` aberto dentro do try entrega um stream **já fechado**. Devolva a lista pronta, ou deixe quem chama abrir.
