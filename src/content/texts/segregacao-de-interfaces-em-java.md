> [!definicao]
>
> O princípio da **segregação de interfaces** diz que ninguém deve ser obrigado a depender de métodos que **não usa**. Em vez de uma interface grande, várias pequenas, cada uma com um papel.

> [!analogia] O combo obrigatório
>
> Você queria só a internet. “Só temos o pacote: internet, telefone fixo, 200 canais e um seguro.” Você paga por tudo, e, quando os canais mudam de preço, **a sua conta muda**, mesmo sem televisão em casa. Interface grande é esse pacote. Quem só queria um método acaba preso a outros nove, e sente cada mudança neles.

```animacao
combo-obrigatorio-java
```

## O pacotão

```java
interface Funcionario {
    void cozinhar();
    void atenderCaixa();
    void entregar();
}

class Entregador implements Funcionario {
    public void entregar() { ... }
    public void cozinhar() { }                                      // vazio?
    public void atenderCaixa() { throw new UnsupportedOperationException(); }
}
```

Método vazio e erro proposital são o mesmo recado: a promessa é **maior** que a pessoa. E o [princípio de Liskov](/conceitos/substituicao-de-liskov-em-java) já foi embora junto.

## Um papel de cada vez

```java Papeis.java
interface Cozinha { String preparar(String prato); }
interface Entrega { String levar(String prato, String endereco); }

record Rui() implements Cozinha {
    public String preparar(String prato) { return prato + " pronto"; }
}

record Ana() implements Cozinha, Entrega {
    public String preparar(String prato) { return prato + " no capricho"; }
    public String levar(String prato, String endereco) { return prato + " -> " + endereco; }
}

void almoco(Cozinha quem) { IO.println(quem.preparar("bolo")); }
void pedido(Entrega quem) { IO.println(quem.levar("bolo", "Rua das Flores, 7")); }

void main() {
    almoco(new Rui());
    almoco(new Ana());
    pedido(new Ana());
    almoco(prato -> prato + " de mentira, para o teste");
}
```

Rodando com `java Papeis.java`:

```text saída
bolo pronto
bolo no capricho
bolo -> Rua das Flores, 7
bolo de mentira, para o teste
```

- `almoco` pede **só** o que precisa. Serve para o Rui, para a Ana e para quem chegar
- A Ana cumpre dois papéis, e tudo bem
- A última linha é o prêmio: com um método só, o dublê de teste é uma **lambda**

## A interface é de quem usa

Esta é a parte que mais ajuda. Não olhe para a classe grande e pergunte “o que ela faz?”. Olhe para **quem chama** e pergunte “do que ele precisa?”.

A tela de relatórios só **lê** pedidos. Então ela pede isto:

```java
interface LeituraDePedidos { List<Resumo> doDia(LocalDate dia); }
```

E não o repositório inteiro, com `deleteAll()` no pacote. O relatório não apaga pedidos por engano porque **não tem como**. A interface pequena também é uma proteção.

## Quanto dividir

| Sinal | O que fazer |
| --- | --- |
| Métodos vazios ou com erro proposital | Dividir |
| Cada cliente usa um pedaço diferente | Dividir por cliente |
| Todos usam tudo, sempre | Deixar junto |
| Uma interface por método, sem motivo | Juntar de volta |

O próprio Java 21 fez isso: criou `SequencedCollection`, uma promessa pequena com “primeiro” e “último”, que várias coleções já cumpriam sem um nome em comum.

- [ ] Nenhuma implementação tem método vazio
- [ ] Quem só lê não recebe o que apaga
- [ ] Meus dublês de teste cabem em uma linha
- [ ] Os nomes são papéis: `Cozinha`, e não `RuiInterface`

> [!nao] No Spring Data
>
> Você não precisa estender `JpaRepository`, com dezenas de métodos. Estenda `Repository<Pedido, Long>` e declare só os que quer.

> [!atencao] Uma interface por classe
>
> `PedidoService` e `PedidoServiceImpl`, sempre em par, não têm nada a ver com este princípio. Se há uma implementação só e ninguém troca, a classe basta.
