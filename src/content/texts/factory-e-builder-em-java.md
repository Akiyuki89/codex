> [!definicao]
>
> Uma **factory** (fábrica) é um método que cria objetos e tem um **nome** que explica. Um **builder** (montador) recebe as partes **uma a uma** e entrega o objeto pronto no final.

> [!analogia] A lanchonete que monta o sanduíche
>
> Você pode pedir “um **número 3**”: alguém já decidiu o que vai dentro. É a fábrica. Ou pode ir pela vitrine: pão integral, queijo, sem cebola, com molho... e, no fim, **“pode fechar”**. É o builder. Ninguém pede gritando nove coisas de uma vez, na ordem certa, torcendo para não trocar o “sim” da cebola com o “sim” do picles.

```animacao
sanduiche-na-vitrine-java
```

## O grito de nove itens

```java
new Pedido("Bia", "suco", 2, true, false, null, null, true, 0);
```

O que é o segundo `true`? E o `null`? Trocar dois deles de lugar compila do mesmo jeito.

## A fábrica com nome

```java Fabrica.java
record Temperatura(double celsius) {
    static final Temperatura GELADO = new Temperatura(4);

    static Temperatura emCelsius(double c) { return new Temperatura(c); }
    static Temperatura emFahrenheit(double f) { return new Temperatura((f - 32) * 5 / 9); }
    static Temperatura daGeladeira() { return GELADO; }
}

void main() {
    IO.println(Temperatura.emFahrenheit(212));
    IO.println(Temperatura.daGeladeira() == Temperatura.daGeladeira());
}
```

Rodando com `java Fabrica.java`:

```text saída
Temperatura[celsius=100.0]
true
```

Três vantagens sobre o `new`:

- **Tem nome.** Dois construtores com um `double` cada nem poderiam existir
- **Pode reaproveitar.** O `true` mostra que é o mesmo objeto
- **Pode escolher.** `List.of()` devolve classes diferentes conforme o tamanho, e você nem nota

O Java usa isso em toda parte: `LocalDate.of`, `Optional.empty`, `Duration.ofMinutes`.

## O montador

```java Montador.java
record Pedido(String cliente, List<String> itens, String observacao, boolean viagem) {

    static Montador para(String cliente) { return new Montador(cliente); }

    static class Montador {
        private final String cliente;
        private final List<String> itens = new ArrayList<>();
        private String observacao = "";
        private boolean viagem;

        private Montador(String cliente) { this.cliente = cliente; }

        Montador com(String item) { itens.add(item); return this; }
        Montador observacao(String texto) { observacao = texto; return this; }
        Montador paraViagem() { viagem = true; return this; }

        Pedido fechar() {
            if (itens.isEmpty()) throw new IllegalStateException("pedido sem itens");
            return new Pedido(cliente, List.copyOf(itens), observacao, viagem);
        }
    }
}

void main() {
    IO.println(Pedido.para("Bia").com("suco").com("bolo").observacao("sem gelo").paraViagem().fechar());
    try { Pedido.para("Rui").fechar(); }
    catch (IllegalStateException e) { IO.println("recusado: " + e.getMessage()); }
}
```

Rodando com `java Montador.java`:

```text saída
Pedido[cliente=Bia, itens=[suco, bolo], observacao=sem gelo, viagem=true]
recusado: pedido sem itens
```

Cada método devolve `this`, e por isso dá para emendar. O que é **obrigatório** entra em `para(...)`, e não há como esquecer. O que é opcional tem um valor padrão. E o objeto final é um `record`, que não muda mais.

## Qual usar

| Situação | Use |
| --- | --- |
| Até três ou quatro campos, todos obrigatórios | O construtor |
| Várias formas de criar, a partir de coisas diferentes | Fábrica com nome |
| Muitos opcionais | Builder |
| Dados de teste | Builder com valores padrão |
| Escolher **qual classe** criar | Fábrica com `switch` |

O [Lombok](/conceitos/lombok) gera o builder com `@Builder`. Funciona, mas a conferência do `fechar()` e o obrigatório de `para(...)` ficam por sua conta.

- [ ] O objeto pronto não muda
- [ ] O que é obrigatório não pode ser esquecido
- [ ] A conferência está no fim
- [ ] Não criei um builder para dois campos

> [!nao] Factory Method e Abstract Factory
>
> Os nomes do livro clássico falam de subclasses que decidem o que criar. No Java de hoje, um `Supplier<Pedido>` recebido como parâmetro quase sempre resolve.

> [!atencao] Montador guardado
>
> Reusar o mesmo montador para dois pedidos mistura os itens. Um para cada pedido.
