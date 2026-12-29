> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Java 25. Cada bloco leva ao artigo que explica com calma.

> [!analogia] As medidas na porta do armário
>
> Do lado de dentro do armário, a Lia colou um papel: 1 xícara, 240 ml; 1 colher, 15 ml. Ela sabe cozinhar. O papel não ensina. Ele serve para a hora em que as mãos estão sujas e a memória falha em um **número**. Olha, confere e volta para a panela. Quem nunca fez um bolo não aprende por ali.

```animacao
medidas-no-armario-java
```

## O básico

```java Basico.java
void main() {
    int centavos = 1250;
    final double taxa = 0.1;
    var cliente = "Bia";                       // o compilador descobre: String
    long grande = 3_000_000_000L;
    char letra = 'B';
    boolean pago = centavos > 1000 && !cliente.isBlank();

    int[] notas = {7, 9, 10};
    IO.println(notas.length + " notas, a última é " + notas[notas.length - 1]);

    for (int i = 0; i < 3; i++) IO.print(i + " ");
    for (int n : notas) IO.print(n + " ");
    IO.println();

    IO.println(7 / 2 + " " + 7 / 2.0 + " " + 7 % 2);           // inteiro, decimal, resto
    IO.println(pago ? "pago" : "falta");
    IO.println("%s deve R$ %.2f".formatted(cliente, centavos / 100.0));
}
```

Rodando com `java Basico.java`:

```text saída
3 notas, a última é 10
0 1 2 7 9 10 
3 3.5 1
pago
Bia deve R$ 12.50
```

Mais: [variáveis](/conceitos/variaveis-e-constantes-em-java), [tipos](/conceitos/tipos-primitivos-em-java), [operadores](/conceitos/operadores-aritmeticos-em-java), [`for`](/conceitos/for-em-java), [arrays](/conceitos/arrays-em-java), [formatar](/conceitos/formatar-valores-em-java).

## Tipos primitivos

| Tipo | Guarda | Limite |
| --- | --- | --- |
| `byte` | Inteiro | -128 a 127 |
| `short` | Inteiro | Perto de 32 mil |
| `int` | Inteiro, o padrão | Perto de 2,1 bilhões |
| `long` | Inteiro enorme; termine com `L` | 9 quintilhões |
| `double` | Decimal aproximado | 15 algarismos |
| `float` | Decimal menor; termine com `f` | 7 algarismos |
| `char` | Um caractere | |
| `boolean` | `true` ou `false` | |

## Textos

```java Textos.java
void main() {
    var s = "  Bolo de Fubá ";
    IO.println("[" + s.strip() + "] " + s.length());
    IO.println(s.toUpperCase().contains("BOLO") + " " + s.isBlank() + " " + s.indexOf("de"));
    IO.println(s.strip().substring(0, 4) + "|" + s.replace(" ", "") + "|" + "ab".repeat(3));
    IO.println(String.join(", ", List.of("bolo", "suco")) + " " + Arrays.toString("a;b;c".split(";")));
    IO.println("bolo".equals("bolo") + " " + "BOLO".equalsIgnoreCase("bolo") + " " + "a".compareTo("b"));
    IO.println("""
        Cantina
          da Lia""");
    IO.println(Integer.parseInt("42") + 1);
}
```

Rodando com `java Textos.java`:

```text saída
[Bolo de Fubá] 15
true false 7
Bolo|BolodeFubá|ababab
bolo, suco [a, b, c]
true true -1
Cantina
  da Lia
43
```

Mais: [String](/conceitos/string-em-java), [comparar](/conceitos/comparar-textos-em-java), [StringBuilder](/conceitos/stringbuilder-em-java), [blocos de texto](/conceitos/blocos-de-texto-em-java).

## Decidir

```java Decidir.java
sealed interface Pagamento permits Pix, Cartao { }
record Pix(String chave) implements Pagamento { }
record Cartao(String bandeira, int parcelas) implements Pagamento { }

String descrever(Pagamento p) {
    return switch (p) {
        case Pix(var chave) -> "pix para " + chave;
        case Cartao(var b, var n) when n > 1 -> b + " em " + n + " vezes";
        case Cartao c -> c.bandeira() + " à vista";
    };                                                  // cobriu todos: sem default
}

void main() {
    IO.println(descrever(new Pix("lia@cantina")) + "; " + descrever(new Cartao("Azul", 3)));
    Object valor = 42;
    if (valor instanceof Integer n && n > 10) IO.println("número grande: " + n);
    var dia = DayOfWeek.SATURDAY;
    IO.println(switch (dia) { case SATURDAY, SUNDAY -> "fechado"; default -> "aberto"; });
}
```

```text saída
pix para lia@cantina; Azul em 3 vezes
número grande: 42
fechado
```

Mais: [`switch`](/conceitos/switch-como-expressao-em-java), [padrões](/conceitos/switch-com-padroes-em-java), [classes seladas](/conceitos/classes-seladas-em-java).

## Classes

```java Classes.java
interface Vendavel { int centavos(); default boolean caro() { return centavos() > 1000; } }

record Item(String nome, int centavos) implements Vendavel {
    Item { if (centavos <= 0) throw new IllegalArgumentException("preço inválido: " + centavos); }
}

enum Situacao { ABERTO, PAGO; boolean podeMudar() { return this == ABERTO; } }

static class Conta {
    private int saldo;
    private static int abertas;
    Conta(int inicial) { this.saldo = inicial; abertas++; }
    void depositar(int valor) { saldo += valor; }
    @Override public String toString() { return "Conta[" + saldo + "], " + abertas + " aberta"; }
}

void main() {
    var bolo = new Item("bolo", 1250);
    IO.println(bolo + " caro? " + bolo.caro() + " " + bolo.equals(new Item("bolo", 1250)));
    var c = new Conta(100); c.depositar(50); IO.println(c);
    IO.println(Situacao.valueOf("PAGO").podeMudar());
}
```

Rodando com `java Classes.java`:

```text saída
Item[nome=bolo, centavos=1250] caro? true true
Conta[150], 1 aberta
false
```

| Palavra | Quem enxerga |
| --- | --- |
| `public` | Todos |
| `protected` | O pacote e as filhas |
| nada escrito | O pacote |
| `private` | Só a própria classe |

Mais: [classes](/conceitos/classes-e-objetos-em-java), [records](/conceitos/records-em-java), [enums](/conceitos/enums-em-java), [interfaces](/conceitos/interfaces-em-java).

## Erros

```java
try (var leitor = Files.newBufferedReader(Path.of("itens.txt"))) {   // fecha sozinho
    return leitor.readLine();
} catch (NoSuchFileException e) {
    return "sem arquivo";
} catch (IOException | SecurityException e) {
    throw new IllegalStateException("não consegui ler os itens", e);  // leve a causa junto
}
```

Mais: [exceções](/conceitos/try-catch-em-java), [`try` com recursos](/conceitos/try-with-resources-em-java).

## Pegadinhas

| Escreveu | Acontece | Certo |
| --- | --- | --- |
| `a == b` com `String` | Compara o endereço | `a.equals(b)` |
| `0.1 + 0.2` | `0.30000000000000004` | Centavos ou `BigDecimal` |
| `new BigDecimal(0.1)` | O erro entra junto | `new BigDecimal("0.1")` |
| `2_000_000_000 * 2` | Estoura, e fica negativo | `2_000_000_000L * 2` |
| `s.trim();` sozinho | Nada muda | `s = s.trim();` |
| `List.of(...).add(x)` | Exceção: a lista não muda | `new ArrayList<>(...)` |

- [ ] Procurei aqui a forma, e o motivo no artigo
- [ ] Rodei o trecho antes de colar

> [!nao] Sua versão
>
> `IO.println` e o arquivo que começa no `void main()` são do Java 25. Antes dele, use `System.out.println` e `public static void main(String[] args)` dentro de uma classe.

> [!atencao] Decorar a página
>
> Ninguém decora isto. Quem escreve todo dia guarda o que usa, e o resto procura.
