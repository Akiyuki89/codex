> [!definicao]
>
> `var` é um atalho para criar variáveis **sem escrever o tipo**. O Java olha o valor à direita e descobre sozinho. Existe desde a versão 10.

> [!analogia] A caixa transparente
>
> Numa caixa de papelão fechada, a etiqueta “**pratos**” faz falta. Agora pegue uma caixa **transparente**, cheia de pratos à vista. Precisa de etiqueta? Não, dá para ver. Mas atenção: ela continua sendo a caixa **dos pratos**. Não é porque está sem etiqueta que alguém pode jogar terra dentro.

```animacao
caixa-transparente-java
```

## Os dois jeitos

```java Atalho.java
void main() {
    int coxinhas = 10;
    var sucos = 5;
    var cliente = "Bia";
    var total = 38.5;

    IO.println(coxinhas + sucos);
    IO.println(cliente + " gastou " + total);
}
```

Rodando com `java Atalho.java`:

```text saída
15
Bia gastou 38.5
```

| Escrito | O Java entende |
| --- | --- |
| `var sucos = 5` | `int`, porque 5 é inteiro |
| `var cliente = "Bia"` | `String`, por causa das aspas |
| `var total = 38.5` | `double`, por causa do ponto |

## O tipo continua valendo

Em algumas linguagens, `var` quer dizer “cabe qualquer coisa”. Aqui, **não**:

```java Teimoso.java
void main() {
    var sucos = 5;
    sucos = "cinco";
}
```

Rodando com `java Teimoso.java`:

```text saída
Teimoso.java:3: error: incompatible types: String cannot be converted to int
    sucos = "cinco";
            ^
1 error
error: compilation failed
```

`sucos` nasceu `int` e será `int` até o fim. O aviso é o mesmo que você teria escrevendo `int`.

## Onde brilha

Quando o nome do tipo é comprido e **já está escrito** do outro lado:

```java
HashMap<String, Integer> estoque = new HashMap<String, Integer>();
var estoque = new HashMap<String, Integer>();
```

As duas fazem o mesmo. Não se assuste com `HashMap`: é uma lista de pares que vem no módulo de coleções. O ponto é que a segunda não repete tudo.

## Onde atrapalha

| Linha | Dá para saber o que é? |
| --- | --- |
| `var nome = "Bia";` | Sim |
| `var pedidos = new ArrayList<Pedido>();` | Sim |
| `var x = calcular();` | **Não.** Calcula o quê? |

Na terceira, ou escreva o tipo, ou dê um nome melhor: `var totalDoPedido = calcular();`.

## Onde nem funciona

- Sem valor: `var total;` não compila. Não há o que olhar
- Com `null`: `var cliente = null;` também não
- Fora de métodos, nos **atributos** de uma classe, que você vai conhecer adiante

**Regra de bolso**

```fluxo
Quem lê vê o tipo de relance? var
Ficou em dúvida? Escreva o tipo
```

- [ ] Sei que `var` não muda o tipo depois
- [ ] Uso quando o tipo está à vista
- [ ] No começo, escrevo o tipo para treinar

> [!nao] Trocar tudo por var
>
> Quem está aprendendo ganha muito escrevendo o tipo: obriga a pensar no que cada coisa é. Deixe o atalho para quando você já souber a resposta.

> [!atencao] Um ponto muda tudo
>
> `var preco = 7;` cria um `int`. Depois, `preco = 7.5;` não compila. Se vai ter centavos, comece com `7.0`, ou, melhor, com BigDecimal.
