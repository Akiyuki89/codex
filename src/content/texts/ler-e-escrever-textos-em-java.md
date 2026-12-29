> [!definicao]
>
> Para textos que cabem na memória, **`Files.readString`** lê tudo de uma vez e **`Files.writeString`** escreve tudo. Eles abrem e fecham o arquivo sozinhos.

> [!analogia] O caderno de recados
>
> Para ler o recado, você pega o caderno e lê. Para escrever, há **duas** maneiras: começar uma **página limpa**, jogando fora a de ontem, ou escrever **embaixo** do último recado. As duas são normais. O desastre é fazer a primeira achando que era a segunda.

```animacao
caderno-de-recados-java
```

## Escrever e ler

```java Caderno.java
void main() throws IOException {
    var caderno = Path.of("recados.txt");

    Files.writeString(caderno, "Comprar leite\n");
    Files.writeString(caderno, "Ligar para a Bia\n");
    IO.print(Files.readString(caderno));
}
```

Rodando com `java Caderno.java`:

```text saída
Ligar para a Bia
```

Cadê o leite? O segundo `writeString` começou uma **página limpa**. Para escrever embaixo:

```java Embaixo.java
import static java.nio.file.StandardOpenOption.*;

void main() throws IOException {
    var caderno = Path.of("recados.txt");
    Files.writeString(caderno, "Comprar leite\n");
    Files.writeString(caderno, "Ligar para a Bia\n", APPEND);

    int numero = 1;
    for (String linha : Files.readAllLines(caderno)) {
        IO.println(numero++ + ". " + linha);
    }
}
```

Rodando com `java Embaixo.java`:

```text saída
1. Comprar leite
2. Ligar para a Bia
```

| Opção | Faz |
| --- | --- |
| Nenhuma | Cria, ou **apaga e recomeça** |
| `APPEND` | Acrescenta. O arquivo precisa existir |
| `CREATE, APPEND` | Acrescenta, criando se preciso |
| `CREATE_NEW` | Só se **não** existir; senão, cai |

O `\n` no fim é você quem põe. Sem ele, os recados grudam na mesma linha.

## Várias linhas

```java Linhas.java
void main() throws IOException {
    var arquivo = Path.of("cardapio.txt");
    Files.write(arquivo, List.of("coxinha;7", "suco;5", "bolo;6"));

    int total = Files.readAllLines(arquivo).stream()
        .mapToInt(l -> Integer.parseInt(l.split(";")[1]))
        .sum();
    IO.println(total);
}
```

Rodando com `java Linhas.java`:

```text saída
18
```

`Files.write` com uma lista põe a quebra de linha em cada item.

## E se faltar luz no meio?

Gravar direto por cima tem um risco: se o programa cair na metade, ficou **meio** arquivo novo e nenhum antigo. A saída é escrever **ao lado** e trocar no fim:

```java Troca.java
void salvar(Path destino, String conteudo) throws IOException {
    Path rascunho = destino.resolveSibling(destino.getFileName() + ".novo");
    Files.writeString(rascunho, conteudo);
    Files.move(rascunho, destino, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
}

void main() throws IOException {
    salvar(Path.of("precos.txt"), "coxinha;8\n");
    IO.print(Files.readString(Path.of("precos.txt")));
}
```

Rodando com `java Troca.java`:

```text saída
coxinha;8
```

`ATOMIC_MOVE` faz a troca de uma vez: quem ler vê o arquivo antigo **ou** o novo, e nunca um pedaço.

- [ ] Sei se quero apagar ou acrescentar
- [ ] O arquivo cabe na memória
- [ ] O que é importante, gravo ao lado e troco

> [!nao] Abrir e fechar a cada linha
>
> `writeString` com `APPEND` dentro de um laço de cem mil voltas abre o arquivo cem mil vezes. Use um `BufferedWriter`, do próximo artigo.

> [!atencao] Dois programas no mesmo arquivo
>
> Um grava por cima do outro, e some dado sem aviso. Arquivo não é banco de dados. Se há mais de um escrevendo, está na hora de usar um.
