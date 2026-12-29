> [!definicao]
>
> **`try`** marca um trecho que **pode falhar**. **`catch`** diz o que fazer **se** falhar de certo jeito. **`finally`** é o que se faz **de qualquer maneira**, no fim.

> [!analogia] O trapezista e a rede
>
> O trapezista **tenta** o salto. Se errar a mão, cai na **rede**, e o espetáculo segue. Dando certo ou não, no fim alguém **recolhe** o trapézio. E note: a rede fica embaixo **do salto**, e não do circo inteiro. Ninguém estende rede embaixo do pipoqueiro.

```animacao
trapezista-java
```

## A rede

```java Rede.java
int lerQuantidade(String digitado) {
    try {
        int n = Integer.parseInt(digitado);
        IO.println("virou o número " + n);
        return n;
    } catch (NumberFormatException e) {
        IO.println("\"" + digitado + "\" não é número. Vou usar 1");
        return 1;
    }
}

void main() {
    lerQuantidade("3");
    lerQuantidade("três");
    IO.println("e a cantina segue aberta");
}
```

Rodando com `java Rede.java`:

```text saída
virou o número 3
"três" não é número. Vou usar 1
e a cantina segue aberta
```

Com “três”, a linha do `println` logo abaixo do `parseInt` **não rodou**. No instante da falha, o Java pula direto para o `catch`.

O `e` é o objeto da exceção. `e.getMessage()` dá a mensagem.

## Mais de um jeito de falhar

```java Varios.java
void atender(String quantos, int posicao) {
    var cardapio = List.of("coxinha", "suco");
    try {
        IO.println(Integer.parseInt(quantos) + "x " + cardapio.get(posicao));
    } catch (NumberFormatException e) {
        IO.println("Quantidade inválida");
    } catch (IndexOutOfBoundsException e) {
        IO.println("Não há esse item no cardápio");
    }
}

void main() {
    atender("2", 0);
    atender("dois", 0);
    atender("2", 9);
}
```

Rodando com `java Varios.java`:

```text saída
2x coxinha
Quantidade inválida
Não há esse item no cardápio
```

O Java testa os `catch` de cima para baixo e usa o **primeiro** que serve. Mesma reação para dois tipos? `catch (A | B e)`.

## finally

```java Sempre.java
String cozinhar(boolean queimou) {
    IO.println("acendo o fogo");
    try {
        if (queimou) throw new IllegalStateException("queimou");
        return "pronto";
    } catch (IllegalStateException e) {
        return "peça outro";
    } finally {
        IO.println("apago o fogo");
    }
}

void main() {
    IO.println(cozinhar(false));
    IO.println(cozinhar(true));
}
```

Rodando com `java Sempre.java`:

```text saída
acendo o fogo
apago o fogo
pronto
acendo o fogo
apago o fogo
peça outro
```

O fogo foi apagado **antes** de o `return` sair, nos dois casos. Serve para arrumar a casa: fechar, soltar, desligar. Para arquivos e conexões, há um jeito ainda melhor no próximo artigo.

| Parte | Quantas | Obrigatória? |
| --- | --- | --- |
| `try` | Uma | Sim |
| `catch` | Zero ou mais | Precisa de um `catch` **ou** `finally` |
| `finally` | Zero ou uma | |

- [ ] O `try` tem poucas linhas
- [ ] O `catch` tem o tipo específico
- [ ] Ele **faz** algo útil

> [!nao] catch (Exception e) para garantir
>
> Pega o que você esperava **e** o defeito que você nem conhece. A tela diz “quantidade inválida”, e o problema era outro.

> [!atencao] return dentro do finally
>
> Ele **atropela** tudo: o valor certo, e até a exceção, que some sem deixar rastro. No `finally`, só arrume a casa.
