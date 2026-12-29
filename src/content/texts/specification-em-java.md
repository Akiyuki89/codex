> [!definicao]
>
> Uma **Specification** (especificação) é uma regra de **sim ou não** guardada em um objeto com **nome**. Várias podem ser **combinadas** para formar regras maiores.

> [!analogia] As peneiras da areia
>
> A obra precisa de areia fina, seca e sem pedra. Há uma peneira para **cada** coisa. Precisa das três? Empilhe. Amanhã é só para aterro, e basta tirar pedra? Use uma. Ninguém fabrica uma peneira nova para cada obra. E, se a areia não passou, dá para ver **em qual** ela parou.

```animacao
peneiras-da-areia-java
```

## A regra repetida

“Cliente fiel” aparece no desconto, no convite da festa e no relatório. Em cada lugar, alguém reescreve `pedidos > 10 && !devendo`. No quarto, esquecem o `!devendo`.

## Com nome e com encaixe

O Java já tem a peça: `Predicate`, com `and`, `or` e `negate`.

```java Peneiras.java
record Cliente(String nome, int pedidos, int devendo, int idade) { }

class Regras {
    static final Predicate<Cliente> FREQUENTE = c -> c.pedidos() >= 10;
    static final Predicate<Cliente> EM_DIA    = c -> c.devendo() == 0;
    static final Predicate<Cliente> CRIANCA   = c -> c.idade() < 12;

    static final Predicate<Cliente> FIEL = FREQUENTE.and(EM_DIA);

    static Predicate<Cliente> comMaisDe(int pedidos) { return c -> c.pedidos() > pedidos; }
}

void mostrar(String nome, List<Cliente> clientes, Predicate<Cliente> regra) {
    IO.println(nome + " " + clientes.stream().filter(regra).map(Cliente::nome).toList());
}

void main() {
    var todos = List.of(new Cliente("Bia", 12, 0, 9), new Cliente("Rui", 30, 500, 40), new Cliente("Caio", 2, 0, 8));

    mostrar("fiéis:             ", todos, Regras.FIEL);
    mostrar("festa das crianças:", todos, Regras.CRIANCA.or(Regras.FIEL));
    mostrar("cobrar:            ", todos, Predicate.not(Regras.EM_DIA));
    mostrar("mais de 20:        ", todos, Regras.comMaisDe(20));
}
```

Rodando com `java Peneiras.java`:

```text saída
fiéis:              [Bia]
festa das crianças: [Bia, Caio]
cobrar:             [Rui]
mais de 20:         [Rui]
```

“Fiel” agora mora em **um** lugar. Mudou para quinze pedidos? Uma linha, e os três usos acompanham. E a regra se testa sozinha.

## E por que não?

Um `false` é mudo. No balcão, a pergunta seguinte é sempre “por quê?”. Aí vale uma interface sua:

```java Motivos.java
record Cliente(String nome, int pedidos, int devendo) { }

interface Regra {
    List<String> faltando(Cliente c);

    static Regra de(Predicate<Cliente> teste, String motivo) { return c -> teste.test(c) ? List.of() : List.of(motivo); }

    default Regra e(Regra outra) {
        return c -> Stream.concat(faltando(c).stream(), outra.faltando(c).stream()).toList();
    }
}

void main() {
    Regra fiel = Regra.de(c -> c.pedidos() >= 10, "menos de 10 pedidos")
              .e(Regra.de(c -> c.devendo() == 0, "tem conta aberta"));

    for (var c : List.of(new Cliente("Bia", 12, 0), new Cliente("Rui", 3, 500)))
        IO.println(c.nome() + ": " + (fiel.faltando(c).isEmpty() ? "fiel" : fiel.faltando(c)));
}
```

Rodando com `java Motivos.java`:

```text saída
Bia: fiel
Rui: [menos de 10 pedidos, tem conta aberta]
```

## No banco é outra história

Com cem mil clientes, trazer todos para a memória e filtrar ali é um desastre. A regra precisa virar **SQL**, e uma lambda não vira: o Java não sabe olhar para dentro dela.

Para isso existe a [Specification do Spring Data](/conceitos/projecoes-e-especificacoes-no-spring), que se combina do mesmo jeito e gera o `where`. O preço é ter a regra em **duas** formas, se ela também roda em memória. Um teste que passa os mesmos casos pelas duas evita que se separem.

## Quando usar

| Situação | Use |
| --- | --- |
| Uma regra, em um lugar | Um método: `cliente.fiel()` |
| Regras combinadas de formas diferentes | Specification |
| Filtros opcionais em uma tela de busca | A do Spring Data |
| Regras que o usuário monta | Uma ferramenta de regras, com cuidado |

A primeira linha resolve a maioria dos casos. Se “fiel” só depende do cliente, o lugar dela é **dentro** do cliente.

- [ ] Cada regra tem um nome do negócio
- [ ] Há um teste para o “sim” e outro para o “não”
- [ ] A pessoa recebe o motivo da recusa
- [ ] Não estou filtrando na memória o que era do banco

> [!nao] Curto-circuito
>
> `and` para na primeira que falha, como o `&&`. Ponha antes as baratas. Já a versão com motivos confere **todas**, para mostrar tudo de uma vez.

> [!atencao] Regra que faz coisas
>
> Uma especificação só responde. Se ela grava, avisa ou consulta outro sistema, combinar várias passa a ter efeitos que ninguém espera.
