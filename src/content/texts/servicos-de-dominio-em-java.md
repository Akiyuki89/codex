> [!definicao]
>
> Um **serviço de domínio** é uma classe, sem memória, que guarda uma **regra do negócio** que não pertence a um objeto só, em geral porque envolve dois ou mais.

> [!analogia] A gangorra
>
> De quem é o equilíbrio da gangorra? Não é da Bia nem do Caio. Pese só um, e a pergunta nem faz sentido. É algo que existe **entre** os dois. Você poderia dizer “a Bia sabe se equilibrar com o Caio”, mas por que ela, e não ele? O equilíbrio merece um lugar próprio: a gangorra. Já o **peso** da Bia é dela, e ninguém precisa de gangorra para isso.

```animacao
gangorra-java
```

## De quem é a regra?

A cantina junta entregas: dois pedidos vão na mesma viagem se os endereços ficam perto **e** o que é frio não viaja com o que é quente. Isso é do pedido A ou do B?

```java Viagem.java
record Entrega(int pedido, int km, int graus) {
    boolean longe() { return km > 8; }                         // só olha para si: fica aqui
}

static class JuntarEntregas {                                  // olha para as duas: serviço
    static final int DISTANCIA = 2, DIFERENCA_DE_GRAUS = 20;

    boolean podemIrJuntas(Entrega a, Entrega b) {
        return Math.abs(a.km() - b.km()) <= DISTANCIA
            && Math.abs(a.graus() - b.graus()) <= DIFERENCA_DE_GRAUS;
    }

    List<List<Integer>> viagens(List<Entrega> entregas) {
        var viagens = new ArrayList<List<Entrega>>();
        for (var e : entregas)
            viagens.stream().filter(v -> v.stream().allMatch(x -> podemIrJuntas(x, e))).findFirst()
                .ifPresentOrElse(v -> v.add(e), () -> viagens.add(new ArrayList<>(List.of(e))));
        return viagens.stream().map(v -> v.stream().map(Entrega::pedido).toList()).toList();
    }
}

void main() {
    var sopa = new Entrega(41, 3, 70);
    var sorvete = new Entrega(42, 4, -5);
    var feijao = new Entrega(43, 5, 65);
    IO.println("sopa e sorvete? " + new JuntarEntregas().podemIrJuntas(sopa, sorvete));
    IO.println("viagens: " + new JuntarEntregas().viagens(List.of(sopa, sorvete, feijao)));
    IO.println("longe? " + sopa.longe());
}
```

Rodando com `java Viagem.java`:

```text saída
sopa e sorvete? false
viagens: [[41, 43], [42]]
longe? false
```

`longe()` usa só os dados da entrega, e **fica nela**. `podemIrJuntas` precisa das duas, e ganhou uma casa.

O nome também veio da conversa: a Lia diz “**juntar** entregas”. `EntregaDomainService` não diria nada.

## Dois tipos de serviço

A palavra “serviço” é usada para tudo, e isso confunde:

| | Serviço de domínio | Caso de uso |
| --- | --- | --- |
| Faz | Decide | Coordena |
| Contém | Regra da cantina | Passos |
| Conhece o banco? | Não | Pela porta |
| Abre transação? | Não | Sim |
| Exemplo | `JuntarEntregas` | `PlanejarEntregas` |

O segundo busca as entregas do dia, **pergunta** ao primeiro como juntar, grava as viagens e avisa o Rui.

## Quando precisa de um dado de fora

“O preço depende da cotação do dia.” A regra é do domínio, e a cotação vem da internet. O domínio declara o que precisa, em uma interface com nome do negócio:

```java
public interface Cotacao { BigDecimal doDia(LocalDate dia); }
```

O adaptador cumpre. Outra saída, mais simples: o caso de uso **busca antes** e passa o valor pronto. Prefira esta quando der.

## Antes de criar um

Faça estas perguntas, nesta ordem:

1. Isto usa só os dados de **um** objeto? Então é um método dele
2. É uma conta com valores? Talvez falte um [objeto de valor](/conceitos/objetos-de-valor-em-java)
3. É um passo a passo? É um caso de uso
4. Sobrou? É um serviço de domínio

Em um sistema de tamanho comum, sobram **poucos**.

- [ ] O nome é uma ação que a cantina conhece
- [ ] A classe não tem estado
- [ ] Não há banco, web nem relógio escondido
- [ ] As entidades continuam com as suas próprias regras

> [!nao] Pode ser uma lambda
>
> Se a regra tem versões, como “juntar no inverno” e “juntar no verão”, ela pode ser uma [estratégia](/conceitos/strategy-com-lambdas-em-java) com nome.

> [!atencao] O domínio anêmico disfarçado
>
> `PedidoDomainService.calcularTotal(pedido)` usa só o pedido. Se tudo mora em serviços, as entidades voltaram a ser sacos de dados.
