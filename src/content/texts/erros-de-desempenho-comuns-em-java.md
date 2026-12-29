> [!definicao]
>
> Um **erro de desempenho comum** é um jeito de escrever que funciona e passa nos testes com poucos dados, mas fica caro quando eles crescem.

> [!analogia] As luzes acesas da casa
>
> A conta de luz veio alta. A culpa é de quem? Ninguém vê um culpado. É a luz da varanda, acesa de dia. A geladeira com a porta que não fecha. O ferro ligado enquanto se atende o telefone. Cada coisa, sozinha, não assusta. Elas só precisam que alguém passe de quarto em quarto **sabendo o que procurar**. E a geladeira gasta mais que todas as lâmpadas juntas.

```animacao
luzes-acesas-java
```

## Quatro na mesma tela

```java Luzes.java
import java.util.function.IntSupplier;
import java.util.regex.Pattern;

static final int N = 40_000;
static final Pattern CODIGO = Pattern.compile("[A-Z]{2}-\\d+");

void medir(String nome, IntSupplier s) {
    for (int i = 0; i < 3; i++) s.getAsInt();                      // aquece
    long melhor = Long.MAX_VALUE;
    int r = 0;
    for (int i = 0; i < 3; i++) {
        long t = System.nanoTime();
        r = s.getAsInt();
        melhor = Math.min(melhor, System.nanoTime() - t);
    }
    IO.println(String.format("%-28s %9.2f ms  (%d)", nome, melhor / 1e6, r));
}

void main() {
    var lista = IntStream.range(0, N).boxed().toList();
    var conjunto = new HashSet<>(lista);

    medir("procurar na lista", () -> { int n = 0; for (int i = 0; i < N; i++) if (lista.contains(i)) n++; return n; });
    medir("procurar no conjunto", () -> { int n = 0; for (int i = 0; i < N; i++) if (conjunto.contains(i)) n++; return n; });

    var caixas = new ArrayList<Integer>();
    for (int i = 0; i < 5_000_000; i++) caixas.add(i);
    Collections.shuffle(caixas, new Random(1));
    int[] numeros = caixas.stream().mapToInt(i -> i).toArray();
    medir("somar List<Integer>", () -> { int soma = 0; for (Integer i : caixas) soma += i; return soma; });
    medir("somar int[]", () -> { int soma = 0; for (int i : numeros) soma += i; return soma; });

    medir("montar a expressão sempre", () -> { int n = 0; for (int i = 0; i < N; i++) if (("BO-" + i).matches("[A-Z]{2}-\\d+")) n++; return n; });
    medir("montar uma vez", () -> { int n = 0; for (int i = 0; i < N; i++) if (CODIGO.matcher("BO-" + i).matches()) n++; return n; });

    medir("texto com +", () -> { String s = ""; for (int i = 0; i < N / 4; i++) s += i; return s.length(); });
    medir("texto com StringBuilder", () -> { var s = new StringBuilder(); for (int i = 0; i < N / 4; i++) s.append(i); return s.length(); });
}
```

Rodando com `java Luzes.java`:

```text saída
procurar na lista               429.37 ms  (40000)
procurar no conjunto              0.38 ms  (40000)
somar List<Integer>              42.70 ms  (1642668640)
somar int[]                       1.65 ms  (1642668640)
montar a expressão sempre         5.29 ms  (40000)
montar uma vez                    3.94 ms  (40000)
texto com +                      14.34 ms  (38890)
texto com StringBuilder           0.24 ms  (38890)
```

O número entre parênteses é o resultado, igual nos dois jeitos. Muda o preço. (É um cronômetro caseiro: bom para diferenças enormes como estas. Para as pequenas, use o [JMH](/conceitos/medir-com-jmh).)

| Escrito assim | Troque por |
| --- | --- |
| `lista.contains(x)` dentro de um laço | Um `HashSet` ou `HashMap` antes dele |
| `List<Integer>` com milhões de números | `int[]`, ou um fluxo `IntStream` |
| `texto.matches(...)`, `replaceAll` repetidos | Um `Pattern` em campo `static final` |
| `s += ...` em laço | `StringBuilder` ou `String.join` |

A primeira é a mais traiçoeira. Com mil itens, ninguém nota. Com dez vezes mais itens, ela fica **cem** vezes mais lenta.

## A geladeira

Tudo aquilo é lâmpada, perto disto. Uma ida ao banco ou a outro serviço custa **milissegundos**, o tempo de milhões de contas.

**Buscar um por um.** Cem pedidos, cem consultas. É o [N mais 1](/conceitos/n-mais-1-no-hibernate). Traga todos de uma vez.

**Trazer tudo.** `findAll()` e, depois, um `filter` em Java. O banco filtra melhor, e não manda dois milhões de linhas pela rede.

**Esperar em fila.** Três chamadas que não dependem uma da outra podem ir juntas:

```java Juntas.java
import java.util.concurrent.Executors;

String chamar(String o) throws InterruptedException { Thread.sleep(200); return o; }

void main() throws Exception {
    long t = System.nanoTime();
    chamar("preço"); chamar("estoque"); chamar("frete");
    IO.println("em fila: " + (System.nanoTime() - t) / 1_000_000 + " ms");

    t = System.nanoTime();
    try (var e = Executors.newVirtualThreadPerTaskExecutor()) {
        var preco = e.submit(() -> chamar("preço"));
        var estoque = e.submit(() -> chamar("estoque"));
        var frete = e.submit(() -> chamar("frete"));
        preco.get(); estoque.get(); frete.get();
    }
    IO.println("juntas:  " + (System.nanoTime() - t) / 1_000_000 + " ms");
}
```

Rodando com `java Juntas.java`:

```text saída
em fila: 600 ms
juntas:  207 ms
```

## Remédios que pioram

- **Cache em tudo.** Resolve hoje, e amanhã ninguém sabe por que o preço está velho. Primeiro conserte a consulta
- **`parallelStream()`** em um servidor. Todas as requisições dividem as mesmas poucas threads. Uma lenta trava as outras
- **Aumentar a memória** de um programa que vaza. Ele cai do mesmo jeito, só que na quinta-feira
- **Truques de código** sem medida. A JVM já faz a maioria, e o código ficou difícil

## Exceção não é caminho

Criar uma exceção tira o retrato da pilha inteira, e isso custa milhares de vezes mais que um `if`. Para o que é raro, tudo bem. Para “cliente não encontrado”, que acontece a toda hora, devolva um `Optional`.

- [ ] Nenhuma busca em lista dentro de laço grande
- [ ] Nenhuma consulta dentro de laço
- [ ] Os filtros acontecem no banco
- [ ] Cada cache tem dono, prazo e motivo

> [!nao] Lista pequena é rápida
>
> Para 5 ou 10 itens, percorrer uma lista é tão bom quanto um `HashSet`. O problema é o tamanho crescer sem ninguém olhar.

> [!atencao] Sair trocando tudo
>
> Esta página é para **reconhecer** o culpado, e não para uma faxina. Meça, ache a geladeira e só então mexa.
