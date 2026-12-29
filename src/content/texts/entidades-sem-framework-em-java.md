> [!definicao]
>
> Uma **entidade** é um objeto do negócio com **identidade**: o pedido 41 é o pedido 41, mesmo depois de mudar. Aqui, ela é uma classe Java comum, que guarda os dados **e** as regras sobre eles.

> [!analogia] O violão sem tomada
>
> A Ana toca na varanda, na praia, no ônibus. O violão não precisa de nada além dela. O Rui tem uma guitarra elétrica: sem caixa de som, sem cabo e sem tomada, não sai quase nada. As duas fazem música. Mas, quando **falta luz**, só uma continua. Uma entidade sem framework é o violão: funciona em um teste, em um terminal, no Spring de hoje e no que vier depois.

```animacao
violao-sem-tomada-java
```

## O pedido da cantina

```java src/main/java/cantina/dominio/Pedido.java
package cantina.dominio;

import java.util.ArrayList;
import java.util.List;

public class Pedido {
    public enum Situacao { ABERTO, FECHADO }

    private final int numero;
    private final String cliente;
    private final List<Item> itens;
    private Situacao situacao;

    public Pedido(int numero, String cliente) { this(numero, cliente, List.of(), Situacao.ABERTO); }

    /** Para quem guarda pedidos: devolve um que já existia. */
    public Pedido(int numero, String cliente, List<Item> itens, Situacao situacao) {
        if (cliente == null || cliente.isBlank()) throw new RegraQuebrada("pedido sem cliente");
        this.numero = numero;
        this.cliente = cliente;
        this.itens = new ArrayList<>(itens);
        this.situacao = situacao;
    }

    public void adicionar(Item item) {
        exigirAberto();
        itens.add(item);
    }

    public void fechar() {
        exigirAberto();
        if (itens.isEmpty()) throw new RegraQuebrada("pedido sem itens não fecha");
        situacao = Situacao.FECHADO;
    }

    public Dinheiro total() { return itens.stream().map(Item::total).reduce(Dinheiro.ZERO, Dinheiro::mais); }

    private void exigirAberto() {
        if (situacao == Situacao.FECHADO) throw new RegraQuebrada("o pedido " + numero + " já foi fechado");
    }

    public int numero()        { return numero; }
    public String cliente()    { return cliente; }
    public List<Item> itens()  { return List.copyOf(itens); }
    public Situacao situacao() { return situacao; }
}
```

O único `import` é o do próprio Java. Repare no que **não** há:

- **Anotações.** Nada de `@Entity`, `@Component` ou `@JsonProperty`
- **Setters.** Não existe `setSituacao`. Existe `fechar()`, que confere antes
- **A lista de verdade.** `itens()` devolve uma **cópia**. Quem recebe não consegue mexer por fora

## Ela se defende

```java src/main/java/cantina/Provar.java
package cantina;

import cantina.dominio.*;

class Provar {
    static void tentar(String nome, Runnable acao) {
        try { acao.run(); System.out.println(nome + ": ok"); }
        catch (RuntimeException e) { System.out.println(nome + ": " + e.getMessage()); }
    }

    public static void main(String[] args) {
        var p = new Pedido(41, "Bia");
        tentar("fechar vazio", p::fechar);
        tentar("pôr 2 sucos", () -> p.adicionar(new Item("suco", 2, new Dinheiro(800))));
        tentar("pôr 0 bolos", () -> p.adicionar(new Item("bolo", 0, new Dinheiro(1250))));
        tentar("fechar", p::fechar);
        tentar("pôr mais um", () -> p.adicionar(new Item("bolo", 1, new Dinheiro(1250))));
        tentar("mexer na lista", () -> p.itens().clear());
        tentar("pedido sem dono", () -> new Pedido(42, " "));
        System.out.println(p.situacao() + ", " + p.total());
    }
}
```

Rodando com `java src/main/java/cantina/Provar.java`:

```text saída
fechar vazio: pedido sem itens não fecha
pôr 2 sucos: ok
pôr 0 bolos: quantidade precisa ser 1 ou mais
fechar: ok
pôr mais um: o pedido 41 já foi fechado
mexer na lista: null
pedido sem dono: pedido sem cliente
FECHADO, R$ 16,00
```

Cinco tentativas erradas, cinco recusas. (O `null` é uma recusa do próprio Java, sem explicação: a cópia não aceita mudanças.) Não há ordem de chamadas que produza um pedido **quebrado**. Isso se chama proteger os **invariantes**: o que tem de ser verdade sempre.

E nenhuma biblioteca foi usada. O comando foi só `javac` e `java`.

## Nascer válida

O construtor recusa o que não faz sentido. Assim, se você **tem** um `Pedido` na mão, ele presta. Ninguém precisa conferir de novo, dez camadas depois, se o cliente está em branco.

Há dois construtores, e é de propósito:

| Construtor | Para quem |
| --- | --- |
| `new Pedido(41, "Bia")` | Um pedido **novo**: começa aberto e vazio |
| O de quatro partes | Quem guarda pedidos e precisa **devolver** um que já existia |

## Iguais?

Duas entidades são a mesma se têm a mesma **identidade**, ainda que o resto difira. O pedido 41 de ontem, aberto, e o de hoje, fechado, são o mesmo pedido. Se precisar de `equals`, compare só o número. Já dois objetos de valor se comparam por inteiro, e esse é o [próximo assunto](/conceitos/objetos-de-valor-em-java).

## O que fica de fora

A entidade conhece as **suas** regras. O que depende de outras coisas não é dela:

- “O cliente já tem três pedidos abertos?” exige consultar outros pedidos: é do [caso de uso](/conceitos/casos-de-uso-em-java)
- “Mande um aviso” é uma ação no mundo: também
- “Mostre em vermelho” é da tela

- [ ] O pacote do domínio só importa `java.*`
- [ ] Não há setter público
- [ ] As listas saem como cópia
- [ ] Os métodos são verbos da cantina: `fechar`, `adicionar`

> [!nao] Data e sorteio
>
> `LocalDate.now()` dentro da entidade é uma dependência escondida: o teste de hoje falha amanhã. Receba a data como parâmetro.

> [!atencao] Getters para tudo
>
> Se alguém faz `if (p.situacao() == ABERTO && !p.itens().isEmpty())` do lado de fora, a regra escapou. Traga para dentro: `p.podeFechar()`.
