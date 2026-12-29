> [!definicao]
>
> **`equals`** responde se dois objetos **valem o mesmo**. **`hashCode`** devolve um número usado para **achar rápido** o objeto em coleções como `HashSet`. Objetos iguais precisam ter o mesmo número.

> [!analogia] O achados e perdidos
>
> A escola separa os perdidos em **gavetas por cor**. Você perdeu um casaco azul com um remendo. A moça vai direto à gaveta azul (**hashCode**) e, lá dentro, compara o remendo (**equals**). Agora imagine que alguém guardou o seu casaco azul na gaveta **verde**. Ele está lá, é o seu, e **ninguém nunca vai achar**.

```animacao
achados-e-perdidos-java
```

## O padrão: só o mesmo objeto

```java Gemeas.java
class Moeda {
    int centavos;
    Moeda(int centavos) { this.centavos = centavos; }
}

void main() {
    IO.println(new Moeda(50).equals(new Moeda(50)));
}
```

Rodando com `java Gemeas.java`:

```text saída
false
```

Duas moedas de 50, e “não são iguais”. O `equals` que vem de `Object` só pergunta se é **o mesmo** objeto, como o `==`. Para dizer que o **valor** é o que conta, você o reescreve.

## Só o equals não basta

```java Metade.java
class Moeda {
    int centavos;
    Moeda(int centavos) { this.centavos = centavos; }

    @Override
    public boolean equals(Object outro) {
        return outro instanceof Moeda m && m.centavos == centavos;
    }
}

void main() {
    var cofre = new HashSet<Moeda>();
    cofre.add(new Moeda(50));

    IO.println("equals: " + new Moeda(50).equals(new Moeda(50)));
    IO.println("está no cofre? " + cofre.contains(new Moeda(50)));
}
```

Rodando com `java Metade.java`:

```text saída
equals: true
está no cofre? false
```

É o casaco na gaveta errada. Sem `hashCode`, cada moeda recebe um número qualquer, e a busca abre **outra** gaveta. (O `instanceof Moeda m` pergunta “é uma moeda?” e, se for, já a chama de `m`.)

## Os dois juntos

```java Completa.java
class Moeda {
    private final int centavos;
    private final String pais;

    Moeda(int centavos, String pais) {
        this.centavos = centavos;
        this.pais = pais;
    }

    @Override
    public boolean equals(Object outro) {
        return outro instanceof Moeda m
            && centavos == m.centavos
            && pais.equals(m.pais);
    }

    @Override
    public int hashCode() {
        return Objects.hash(centavos, pais);
    }
}

void main() {
    var cofre = new HashSet<Moeda>();
    cofre.add(new Moeda(50, "Brasil"));
    IO.println(cofre.contains(new Moeda(50, "Brasil")));
    IO.println(cofre.contains(new Moeda(50, "Chile")));
}
```

Rodando com `java Completa.java`:

```text saída
true
false
```

`Objects.hash` recebe os **mesmos** atributos do `equals` e faz a conta.

## O combinado

| Se | Então |
| --- | --- |
| `a.equals(b)` é verdade | `hashCode` **igual**, obrigatoriamente |
| `hashCode` igual | Pode ser coincidência: o `equals` decide |
| Nada mudou no objeto | O `hashCode` também não muda |

A segunda linha é a gaveta azul com três casacos dentro. Normal.

## O caminho curto

Se o objeto **é** os seus valores, use um `record`, do próximo módulo. Ele já vem com os dois:

```java
record Moeda(int centavos, String pais) { }
```

Para classes, a IDE gera: procure *Generate equals() and hashCode()*.

E para algo com **identidade**, como um cliente? Dois homônimos nascidos no mesmo dia são duas pessoas. Compare pelo código do cadastro, e não pelo nome.

- [ ] Escrevi os dois, ou nenhum
- [ ] Usei os mesmos atributos em ambos
- [ ] Testei com um `HashSet`

> [!nao] Escrever equals(Moeda outra)
>
> O parâmetro precisa ser `Object`. Senão é uma **sobrecarga**, e as coleções continuam usando o antigo. O `@Override` denuncia esse engano.

> [!atencao] Mudar depois de guardar
>
> Alterar `centavos` de uma moeda que já está no `HashSet` muda a gaveta dela sem mudá-la de lugar. Está lá dentro, e não se acha mais. Mais um motivo para objetos que não mudam.
