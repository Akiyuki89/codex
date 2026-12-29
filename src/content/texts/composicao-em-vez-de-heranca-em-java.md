> [!definicao]
>
> **Composição** é montar um objeto a partir de **outros objetos**, guardados como atributos. Em vez de “o carro **é** um motor”, “o carro **tem** um motor”.

> [!analogia] O boneco de montar
>
> Um boneco vem inteiro, colado: quer outro chapéu, compre **outro boneco**. O de montar tem encaixes. Chapéu de pirata, capacete ou coroa: você **troca a peça**. Com três chapéus e três roupas, são seis peças, e nove bonecos possíveis. No colado, seriam nove caixas na estante.

```animacao
boneco-de-montar-java
```

## A explosão de classes

A cantina vende café, que pode ter leite, chocolate ou os dois, e ser quente ou gelado. Com herança:

`Cafe`, `CafeComLeite`, `CafeComChocolate`, `CafeComLeiteEChocolate`, `CafeGelado`, `CafeGeladoComLeite`…

Cada opção nova **dobra** a família.

## Com peças

```java Cafe.java
interface Extra {
    String nome();
    int preco();
}

class Leite implements Extra {
    public String nome() { return "leite"; }
    public int preco() { return 2; }
}

class Chocolate implements Extra {
    public String nome() { return "chocolate"; }
    public int preco() { return 3; }
}

class Cafe {
    private final List<Extra> extras = new ArrayList<>();

    Cafe com(Extra extra) {
        extras.add(extra);
        return this;
    }

    String conta() {
        int total = 4;
        String texto = "café";
        for (Extra extra : extras) {
            total += extra.preco();
            texto += " + " + extra.nome();
        }
        return texto + " = R$ " + total;
    }
}

void main() {
    IO.println(new Cafe().conta());
    IO.println(new Cafe().com(new Leite()).conta());
    IO.println(new Cafe().com(new Leite()).com(new Chocolate()).conta());
}
```

Rodando com `java Cafe.java`:

```text saída
café = R$ 4
café + leite = R$ 6
café + leite + chocolate = R$ 9
```

Canela? Uma classe pequena, e ela já combina com todas as outras. (`List` é uma lista que cresce, assunto de um módulo próximo. Aqui, leia como “os extras deste café”.)

## A herança que engana

Um caso famoso, para contar quantas músicas já entraram em uma lista:

```java Contadora.java
class ListaContadora extends ArrayList<String> {
    int adicionadas = 0;

    @Override public boolean add(String s) {
        adicionadas++;
        return super.add(s);
    }

    @Override public boolean addAll(Collection<? extends String> varias) {
        adicionadas += varias.size();
        return super.addAll(varias);
    }
}

void main() {
    var lista = new ListaContadora();
    lista.addAll(List.of("samba", "forró"));
    lista.addFirst("frevo");
    IO.println("Contou " + lista.adicionadas + ", mas há " + lista.size());
}
```

Rodando com `java Contadora.java`:

```text saída
Contou 2, mas há 3
```

Alguém usou `addFirst`, que a classe **herdou** e o autor nem lembrava. Ao herdar, você recebe **todas** as portas da mãe, e as que ela ganhar em versões futuras.

Com composição, a lista fica **dentro**, `private`, e só existe a porta que você abrir:

```java
class Playlist {
    private final List<String> musicas = new ArrayList<>();
    private int adicionadas = 0;

    void adicionar(String musica) {
        musicas.add(musica);
        adicionadas++;
    }
}
```

## Quando cada uma

| Pergunta | Se sim |
| --- | --- |
| É mesmo **um tipo de**, em todos os casos? | Herança pode servir |
| Quero só **aproveitar** código? | Composição |
| Vai mudar com o programa rodando? | Composição |
| A mãe é de uma biblioteca de outra pessoa? | Composição |

O conselho não é “nunca herde”. É: comece por **ter**, e só passe a **ser** com um bom motivo.

- [ ] Procurei a peça antes de procurar a mãe
- [ ] As peças são `private`
- [ ] Peças trocáveis têm uma interface

> [!nao] Herança e composição são inimigas
>
> Não são. `Bebida extends Produto`, com uma lista de `Extra` dentro, usa as duas, cada uma no seu lugar.

> [!atencao] Repassar tudo
>
> Se a classe tem vinte métodos que só chamam a peça de dentro, talvez a peça devesse ser entregue direto a quem precisa.
