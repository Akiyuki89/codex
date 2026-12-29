> [!definicao]
>
> **Injeção** acontece quando um texto que veio de fora é **colado** no meio de um comando, e o outro lado não consegue mais separar o que é dado do que é ordem.

> [!analogia] O ditado da professora
>
> A professora dita: “O menino disse dois-pontos **pode guardar o caderno**”. Metade da turma escreve a frase. A outra metade **guarda o caderno**. Ela disse tudo no mesmo tom, e ninguém soube onde acabava o texto e começava a ordem. Se ela entregasse a frase em um **papel**, e desse as ordens com a voz, ninguém se confundiria. São dois caminhos, um para cada coisa.

```animacao
ditado-da-professora-java
```

## Nem precisa de má intenção

Um cliente chamado D'Ávila tenta se cadastrar. O nome dele tem um apóstrofo, que em SQL quer dizer “fim do texto”:

```java src/main/java/cantina/Busca.java
package cantina;

import java.sql.*;

class Busca {
    static final String URL = "jdbc:postgresql://localhost/cantina?user=lia&password=" + System.getenv("BANCO_SENHA");

    static void colando(Connection c, String nome) throws SQLException {
        try (var s = c.createStatement();
             var r = s.executeQuery("select count(*) from cliente where nome = '" + nome + "'")) {
            r.next();
            System.out.println("colando:   " + r.getInt(1));
        } catch (SQLException e) {
            System.out.println("colando:   " + e.getMessage().lines().findFirst().get());
        }
    }

    static void separado(Connection c, String nome) throws SQLException {
        try (var s = c.prepareStatement("select count(*) from cliente where nome = ?")) {
            s.setString(1, nome);
            try (var r = s.executeQuery()) { r.next(); System.out.println("separado:  " + r.getInt(1)); }
        }
    }

    public static void main(String[] args) throws Exception {
        try (var c = DriverManager.getConnection(URL)) {
            colando(c, "D'Ávila");
            separado(c, "D'Ávila");
        }
    }
}
```

```text saída
colando:   Unterminated string literal started at position 50 in SQL select count(*) from cliente where nome = 'D'Ávila'. Expected  char
separado:  1
```

O banco leu o resto do nome **como comando**. Aqui, deu erro. Com um texto escolhido de propósito, não daria: a pessoa completaria o seu comando com o dela.

No segundo jeito, o SQL vai por um caminho, e o nome, por outro. O banco já entendeu o comando **antes** de ver o dado. É o [PreparedStatement](/conceitos/preparedstatement), e JPA, `JdbcClient` e Spring Data fazem isso por baixo, desde que você use `?` ou `:nome`.

## O que não dá para passar por parâmetro

Nome de tabela, de coluna e `asc`/`desc` não podem ir no `?`. Não cole: **escolha** de uma lista sua.

```java
String coluna = switch (pedido) {
    case "preco" -> "centavos";
    case "nome"  -> "nome";
    default      -> throw new IllegalArgumentException("ordem desconhecida");
};
```

O texto que entra no SQL é **seu**. O dele só escolheu entre os seus.

## Programas de fora

O mesmo problema aparece ao chamar outro programa do sistema. O arquivo da vez se chama `cardápio de hoje.txt`:

```java Imprimir.java
import java.io.*;
import java.nio.file.*;

String rodar(String... comando) throws Exception {
    var p = new ProcessBuilder(comando).redirectErrorStream(true).start();
    return new String(p.getInputStream().readAllBytes()).strip();
}

void main() throws Exception {
    String nome = "cardápio de hoje.txt";
    Files.writeString(Path.of(nome), "café\nbolo\n");

    IO.println("texto único: " + rodar("sh", "-c", "wc -l " + nome));
    IO.println("em lista:    " + rodar("wc", "-l", "--", nome));
}
```

O resultado:

```text saída
texto único: wc: cardápio: No such file or directory
  wc: de: No such file or directory
  wc: hoje.txt: No such file or directory
  0 total
em lista:    2 cardápio de hoje.txt
```

Com `sh -c`, quem lê é o **shell**, e para ele o espaço separa coisas. Ele viu três arquivos. Outros sinais, para ele, começam comandos novos. Na lista, cada item chega inteiro, sem shell no meio. O `--` avisa que dali em diante não há opções, caso o nome comece com um traço.

Melhor ainda: não chame programa nenhum. `Files.lines(arquivo).count()` faz o mesmo em Java.

## Expressões

O Spring tem uma pequena linguagem, a **SpEL**, usada em `@PreAuthorize` e `@Value`. Ela consegue chamar métodos. Se o texto de uma pessoa for parar dentro de uma expressão, ela executa código no seu servidor. A regra é curta: **nunca** passe texto de fora para `parseExpression`. O mesmo vale para motores de modelo: o texto da pessoa é um **valor** no modelo, e nunca o modelo.

## O mesmo mal, em outros lugares

| Onde | O dado vira | Cura |
| --- | --- | --- |
| Banco | SQL | Parâmetros |
| Sistema | Comando | Lista de argumentos, ou nenhum programa |
| Página | HTML e script | Codificar na saída: `th:text` |
| Log | Uma linha falsa | Trocar as quebras de linha, ou log em JSON |
| Caminho | Outra pasta | O nome do arquivo é seu |

## Se passar

Uma camada só falha um dia. O usuário do banco que o programa usa não precisa poder apagar tabelas. É o [menor privilégio](/conceitos/menor-privilegio): ele não evita a injeção, e diminui o estrago.

- [ ] Procurei no projeto por `+` perto de `select`, `where` e `from`
- [ ] Nenhum `sh -c` com texto de fora
- [ ] Nenhuma expressão montada com dados
- [ ] O usuário do banco só pode o necessário
- [ ] Uma ferramenta na esteira procura esses padrões

> [!nao] Para achar no código
>
> O **SpotBugs** com o complemento Find Security Bugs, o Semgrep e o CodeQL reconhecem SQL colado em Java. Ligue um deles na esteira.

> [!atencao] Limpar o texto
>
> Tirar apóstrofos e palavras “perigosas” não resolve: sempre falta um caso, e o D'Ávila fica sem conta. Separar é mais simples e funciona para todos.
