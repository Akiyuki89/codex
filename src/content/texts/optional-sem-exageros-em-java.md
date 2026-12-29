> [!definicao]
>
> O **`Optional`** resolve um problema específico: dizer, no **retorno** de um método, que pode não haver resposta. Usado em todo lugar, ele cansa mais do que ajuda.

> [!analogia] Embrulhar tudo para presente
>
> Embrulhar o presente de aniversário é ótimo. Agora imagine a casa em que **tudo** vem embrulhado: o garfo, o sabonete, o controle remoto. Cada gesto começa com abrir um papel para conferir se há um garfo dentro. Ninguém ganhou uma surpresa. Só perdeu a manhã.

```animacao
tudo-embrulhado-java
```

## Onde ele cabe

| Lugar | Optional? | Em vez disso |
| --- | --- | --- |
| Retorno de uma **busca** | **Sim** | — |
| Parâmetro | Não | Dois métodos |
| Lista | Não | Lista vazia |
| Atributo | Quase nunca | Outro tipo, ou null com cuidado |
| Dentro de coleção | Não | Não ponha o item |

## Em parâmetro

```java
void anotar(String cliente, Optional<String> mesa) { ... }

anotar("Bia", Optional.of("4"));
anotar("Rui", Optional.empty());
```

Quem chama precisa embrulhar. E ainda pode passar `null`, o que dá **três** casos. Com sobrecarga:

```java Dois.java
void anotar(String cliente, String mesa) { IO.println(cliente + " na mesa " + mesa); }

void anotarParaViagem(String cliente) { IO.println(cliente + " vai levar"); }

void main() {
    anotar("Bia", "4");
    anotarParaViagem("Rui");
}
```

Rodando com `java Dois.java`:

```text saída
Bia na mesa 4
Rui vai levar
```

E ganhou um nome que diz o que “sem mesa” **significa**.

## Lista

```java Lista.java
List<String> pedidosDe(String cliente) {
    return cliente.equals("Bia") ? List.of("suco") : List.of();
}

void main() {
    for (String p : pedidosDe("Zé")) IO.println(p);
    IO.println(pedidosDe("Zé").size() + " pedidos");
}
```

Rodando com `java Lista.java`:

```text saída
0 pedidos
```

O laço deu zero voltas, sem nenhum cuidado especial. `Optional<List<...>>` obrigaria a perguntar duas vezes: há lista? Ela tem algo?

## O if disfarçado

```java Disfarce.java
void main() {
    Optional<String> nome = Optional.of(" bia ");

    String a;
    if (nome.isPresent()) {
        a = nome.get().strip().toUpperCase();
    } else {
        a = "VISITANTE";
    }

    String b = nome.map(String::strip).map(String::toUpperCase).orElse("VISITANTE");

    IO.println(a + " " + b);
}
```

Rodando com `java Disfarce.java`:

```text saída
BIA BIA
```

`isPresent` com `get` é o velho `!= null` de roupa nova. A versão com `map` e `orElse` diz a mesma coisa em uma linha.

## Atributo

Um `Pedido` com `Optional<String> mesa` tem dois problemas: ferramentas de banco e de JSON tropeçam nele, e a pergunta certa era outra. Se há pedidos **com** mesa e pedidos **para viagem**, são dois tipos. Uma interface selada diz isso melhor.

Quando um valor opcional é só um detalhe, guarde `null` **por dentro** e devolva a caixa **por fora**:

```java
private final String apelido;   // pode ser null

Optional<String> apelido() { return Optional.ofNullable(apelido); }
```

- [ ] Está só em retornos
- [ ] Coleção vazia, e não Optional de coleção
- [ ] Sem `isPresent` seguido de `get`

> [!nao] Trocar todo null do sistema
>
> Não vale a pena reescrever o que funciona. Use nos métodos novos e nas buscas que mais dão problema.

> [!atencao] Optional em um laço apertado
>
> Cada caixa é um objeto. Em milhões de repetições, pesa. É raro, e só a medição dirá.
