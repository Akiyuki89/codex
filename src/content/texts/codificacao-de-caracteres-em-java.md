> [!definicao]
>
> Uma **codificação** é a **tabela** que liga cada letra a um ou mais números. **UTF-8** é a tabela usada em quase todo lugar. Se um lado escreve com uma e o outro lê com outra, os acentos quebram.

> [!analogia] O código secreto dos primos
>
> Dois primos trocam bilhetes em código: A é 1, B é 2… Funciona porque os **dois** têm a mesma tabelinha. Um dia, um deles usa a tabela **antiga**, em que o 1 era o Z. O bilhete chega inteiro, sem rasgos, e **não faz sentido**. Nada se perdeu. Só a tabela é outra.

```animacao
codigo-dos-primos-java
```

## Trocar a tabela

```java Tabelas.java
void main() {
    byte[] numeros = "pão".getBytes(StandardCharsets.UTF_8);
    IO.println(Arrays.toString(numeros));

    IO.println(new String(numeros, StandardCharsets.UTF_8));
    IO.println(new String(numeros, StandardCharsets.ISO_8859_1));
}
```

Rodando com `java Tabelas.java`:

```text saída
[112, -61, -93, 111]
pão
pÃ£o
```

Os **mesmos** quatro números. Na segunda leitura, cada um virou uma letra, e o `ã`, que ocupava dois, virou `Ã£`. Guarde essa cara: **dois símbolos no lugar de um acento** é UTF-8 lido como a tabela antiga.

O contrário é o losango com interrogação, `�`: texto antigo lido como UTF-8.

## Ler um arquivo antigo

Sistemas antigos e planilhas no Brasil ainda gravam em **Windows-1252**:

```java Antigo.java
import java.nio.charset.*;

void main() throws IOException {
    var arquivo = Path.of("antigo.csv");
    var tabelaAntiga = Charset.forName("windows-1252");
    Files.writeString(arquivo, "pão;2", tabelaAntiga);

    IO.println(Files.readString(arquivo, tabelaAntiga));
    try {
        Files.readString(arquivo);
    } catch (MalformedInputException e) {
        IO.println("Isto não é UTF-8: " + e.getMessage());
    }
}
```

Rodando com `java Antigo.java`:

```text saída
pão;2
Isto não é UTF-8: Input length = 3
```

`readString` prefere **cair** a inventar letras. Ótimo: você descobre na leitura, e não na nota fiscal impressa.

| Vejo | Aconteceu | Conserto |
| --- | --- | --- |
| `pÃ£o` | UTF-8 lido como antigo | Leia como UTF-8 |
| `p�o` | Antigo lido como UTF-8 | Leia como `windows-1252` |
| `p?o` | Já foi **gravado** sem o acento | Perdeu-se. Volte à origem |

## O padrão

Desde o **Java 18**, tudo é UTF-8 se você não disser nada. Antes, dependia do sistema: funcionava no seu Linux e quebrava no Windows do colega. Em projeto antigo, escreva a tabela em toda leitura.

## Contar letras

```java Contar.java
void main() {
    for (String s : List.of("pao", "pão", "🥐")) {
        IO.println(s + ": length " + s.length() + ", bytes " + s.getBytes(StandardCharsets.UTF_8).length
            + ", símbolos " + s.codePointCount(0, s.length()));
    }
}
```

Rodando com `java Contar.java`:

```text saída
pao: length 3, bytes 3, símbolos 3
pão: length 3, bytes 4, símbolos 3
🥐: length 2, bytes 4, símbolos 1
```

O croissant é **um** símbolo, `length` diz 2 e ele pesa 4 bytes. Se um campo do banco aceita 100 **bytes**, cem letras com acento podem não caber.

- [ ] Tudo meu é UTF-8
- [ ] Ao receber arquivo de fora, pergunto a tabela
- [ ] Testei com `ã`, `ç` e um emoji

> [!nao] Consertar com replace
>
> Trocar `Ã£` por `ã` à mão remenda um caso e esconde a causa. Leia com a tabela certa, e todos se resolvem.

> [!atencao] O BOM
>
> Alguns programas do Windows põem três bytes invisíveis no começo do arquivo. O primeiro campo do CSV fica `\uFEFFnome`, e `equals("nome")` dá falso, com os dois parecendo iguais na tela.
