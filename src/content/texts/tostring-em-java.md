> [!definicao]
>
> **`toString`** devolve um **texto** que descreve o objeto. O Java o chama sozinho quando você imprime o objeto ou o junta a um texto com `+`.

> [!analogia] O crachá
>
> Numa reunião, chega alguém com um crachá: “**51b279c9**”. Ajudou? O outro tem “**Bia, 5º ano, representante**”. Pronto, você já sabe com quem fala. Toda pessoa recebe um crachá na entrada. Se ninguém escreve nada, vem o número de série.

```animacao
cracha-java
```

## O número de série

```java Serie.java
class Pedido {
    String cliente = "Bia";
    int total = 21;
}

void main() {
    IO.println(new Pedido());
}
```

```bash
java Serie.java
```

```text conversa
Serie$Pedido@51b279c9
```

`Serie$Pedido` é o nome da classe, que aqui mora dentro do arquivo `Serie`. Depois da arroba vem um número, e ele pode mudar cada vez que você roda. Não diz nada sobre a Bia.

## O crachá escrito

```java Cracha.java
class Pedido {
    String cliente = "Bia";
    int total = 21;

    @Override
    public String toString() {
        return "Pedido de " + cliente + ", R$ " + total;
    }
}

void main() {
    Pedido p = new Pedido();
    IO.println(p);
    IO.println("Entrou: " + p);
    IO.println(List.of(p, p));
}
```

Rodando com `java Cracha.java`:

```text saída
Pedido de Bia, R$ 21
Entrou: Pedido de Bia, R$ 21
[Pedido de Bia, R$ 21, Pedido de Bia, R$ 21]
```

Ninguém escreveu `p.toString()`, e ele foi chamado nas três linhas. Até a lista, ao se mostrar, pede o texto de cada um.

## Para quem ele é

Para **quem programa**. Ele aparece nas mensagens de erro, nos registros do sistema (os *logs*) e no depurador, quando você para o programa para olhar os valores. Um bom `toString` economiza minutos toda semana.

Para o **cliente**, faça outro método, com nome: `paraRecibo()`. Assim você muda o recibo sem estragar os logs, e o contrário também.

| Bom | Ruim |
| --- | --- |
| Tipo e valores que identificam | Só “Pedido” |
| Uma linha | Dez linhas |
| Só lê | Calcula, grava ou busca na internet |

## O que nunca entra

Log é lido por muita gente e guardado por meses. **Senha, número de cartão, CPF** e endereço não aparecem no `toString`:

```java Seguro.java
class Login {
    String usuario = "bia";
    String senha = "girassol-7";

    @Override
    public String toString() {
        return "Login[usuario=" + usuario + ", senha=***]";
    }
}

void main() {
    IO.println("Falhou: " + new Login());
}
```

Rodando com `java Seguro.java`:

```text saída
Falhou: Login[usuario=bia, senha=***]
```

## Quem já traz um bom

`record`, `enum`, listas e datas. Arrays, não: para eles, `Arrays.toString(...)`. Nas suas classes, a IDE gera em dois cliques.

- [ ] Meus objetos principais têm `toString`
- [ ] Não há dado sensível nele
- [ ] O texto para o cliente é outro método

> [!nao] Guiar o programa pelo texto
>
> `if (p.toString().contains("Bia"))` quebra quando alguém melhorar a frase. Pergunte ao atributo.

> [!atencao] Dois que se apontam
>
> O pedido mostra o cliente, que mostra seus pedidos, que mostram o cliente… até `StackOverflowError`. Mostre só o **nome** do outro lado.
