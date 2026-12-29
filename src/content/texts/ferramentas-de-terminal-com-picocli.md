> [!definicao]
>
> O **Picocli** é uma biblioteca para criar programas de **terminal** em Java. Você anota os campos com o que a pessoa pode digitar, e ele lê, converte, confere e escreve a tela de ajuda.

> [!analogia] O mordomo da casa
>
> “Jantar, às oito, para seis, sem pimenta.” O mordomo entende a **ordem** (jantar) e os **detalhes** (oito, seis, sem pimenta). Se você disser “jatnar”, ele não some para a cozinha com uma cara estranha. Pergunta: “O senhor quis dizer *jantar*?”. Se você pedir para ele se apresentar, mostra tudo o que sabe fazer. E, ao voltar, diz se deu certo.

```animacao
mordomo-da-casa-java
```

## A ferramenta

```java Cantina.java
import java.time.LocalDate;
import java.util.concurrent.Callable;
import picocli.CommandLine;
import picocli.CommandLine.*;

@Command(name = "cantina", mixinStandardHelpOptions = true, version = "cantina 1.0", scope = ScopeType.INHERIT,
         description = "Cuida da cantina pelo terminal.", subcommands = {Cantina.Vendas.class, Cantina.Preco.class})
class Cantina {

    @Command(name = "vendas", description = "Mostra o total de um dia.")
    static class Vendas implements Callable<Integer> {
        @Option(names = {"-d", "--dia"}, description = "O dia, como 2026-12-29. Padrão: hoje.")
        LocalDate dia = LocalDate.now();

        @Option(names = "--csv", description = "Saída para outros programas.")
        boolean csv;

        @Override
        public Integer call() {
            int total = 48_250;                                   // viria do banco
            IO.println(csv ? dia + ";" + total : "Em " + dia + ", vendemos R$ " + total / 100 + "," + total % 100);
            return 0;
        }
    }

    @Command(name = "preco", description = "Muda o preço de um item.")
    static class Preco implements Callable<Integer> {
        @Parameters(index = "0", paramLabel = "ITEM", description = "O nome do item.") String item;
        @Parameters(index = "1", paramLabel = "CENTAVOS", description = "O preço novo.") int centavos;

        @Override
        public Integer call() {
            if (centavos <= 0) {
                System.err.println("O preço precisa ser maior que zero.");
                return 1;
            }
            IO.println(item + " agora custa " + centavos + " centavos");
            return 0;
        }
    }

    public static void main(String[] args) { System.exit(new CommandLine(new Cantina()).execute(args)); }
}
```

Ninguém escreveu a ajuda:

```text saída
$ cantina --help
Usage: cantina [-hV] [COMMAND]
Cuida da cantina pelo terminal.
  -h, --help      Show this help message and exit.
  -V, --version   Print version information and exit.
Commands:
  vendas  Mostra o total de um dia.
  preco   Muda o preço de um item.

$ cantina vendas --help
Usage: cantina vendas [-hV] [--csv] [-d=<dia>]
Mostra o total de um dia.
      --csv         Saída para outros programas.
  -d, --dia=<dia>   O dia, como 2026-12-29. Padrão: hoje.
  -h, --help        Show this help message and exit.
  -V, --version     Print version information and exit.
```

## Usar

```text saída
$ cantina vendas --dia 2026-12-29
Em 2026-12-29, vendemos R$ 482,50

$ cantina preco bolo doze
Invalid value for positional parameter at index 1 (CENTAVOS): 'doze' is not an int

$ cantina venda
Unmatched argument at index 0: 'venda'
Did you mean: cantina vendas?
```

Ele converteu o texto para `LocalDate`, percebeu que “doze” não é um número e adivinhou que `venda` era `vendas`.

- `@Option`: tem nome, e a ordem não importa (`--dia`)
- `@Parameters`: vale pela **posição** (primeiro o item, depois o preço)
- `subcommands`: um programa, várias ordens, como `git commit` e `git push`

## Boas maneiras no terminal

**O código de saída.** Zero quer dizer “deu certo”. Outro número, “não deu”. Quem chama é, muitas vezes, um script, e ele só olha isso:

```text saída
bolo agora custa 1300 centavos
saiu com 0
O preço precisa ser maior que zero.
saiu com 1
```

**Duas saídas.** O resultado vai para a saída comum (`System.out`), e os avisos, para a de erros (`System.err`). Assim, dá para guardar o resultado em um arquivo sem misturar reclamações.

**Fale a língua dos outros programas.** Com `--csv`, uma linha simples, sem enfeite, que qualquer um lê:

```text saída
48250
```

**Pergunte antes do que não tem volta.** E aceite `--sim`, para quem usa em script.

**Senha não vai na linha.** Ela fica no histórico do terminal e aparece para outros usuários da máquina. Use uma opção `interactive = true`, que pergunta sem mostrar, ou uma variável de ambiente.

## Entregar

| Jeito | Bom quando |
| --- | --- |
| Um `.jar` com tudo, e `java -jar` | Quem usa tem Java |
| [Executável nativo](/conceitos/imagem-nativa-com-graalvm) | Quer abrir na hora, sem exigir Java |
| `jpackage` | Precisa de instalador |

Terminal é o melhor caso do executável nativo: abre centenas de vezes por dia, e cada uma dura um segundo. Com o processador `picocli-codegen` no build, a parte de reflexão é declarada sozinha.

- [ ] `--help` explica tudo a quem nunca viu
- [ ] O código de saída diz a verdade
- [ ] Erros vão para a saída de erros
- [ ] Nada perigoso acontece sem confirmação

> [!nao] Completar com Tab
>
> `picocli.AutoComplete` gera um script para bash e zsh. A pessoa digita `cantina ve`, aperta Tab, e o terminal termina.

> [!atencao] Terminal como regra
>
> A classe do comando só lê o que foi digitado e chama o caso de uso. Se a conta do desconto está dentro do `call()`, a API vai precisar copiá-la.
