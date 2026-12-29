> [!definicao]
>
> Quando algo não dá certo, há dois caminhos: **devolver** um resultado que conta o que houve ou **lançar** uma exceção. O critério é se aquilo **faz parte do dia a dia** de quem chama.

> [!analogia] O garçom e o incêndio
>
> “Acabou o peixe” é coisa que o garçom **diz**, com calma, e sugere o frango. Acontece toda semana. “**Fogo na cozinha!**” ele não diz com calma: **grita**, e todos param de comer. Garçom que grita por causa do peixe assusta à toa. Garçom que comenta baixinho sobre o fogo é ainda pior.

```animacao
garcom-e-incendio-java
```

## As duas formas

```java Garcom.java
sealed interface Pedido { }
record Aceito(String prato) implements Pedido { }
record EmFalta(String prato, String sugestao) implements Pedido { }

class Cozinha {
    boolean pegandoFogo = false;

    Pedido pedir(String prato) {
        if (pegandoFogo) throw new IllegalStateException("Cozinha indisponível");
        if (prato.equals("peixe")) return new EmFalta("peixe", "frango");
        return new Aceito(prato);
    }
}

void main() {
    var cozinha = new Cozinha();
    for (String prato : List.of("frango", "peixe")) {
        IO.println(switch (cozinha.pedir(prato)) {
            case Aceito(var p) -> "Já sai o " + p;
            case EmFalta(var p, var outro) -> "Acabou o " + p + ". Que tal " + outro + "?";
        });
    }
}
```

Rodando com `java Garcom.java`:

```text saída
Já sai o frango
Acabou o peixe. Que tal frango?
```

`Pedido pedir(...)` mostra, já no tipo, que pode faltar o prato. O `switch` **obriga** a pensar nisso. O fogo não aparece ali, e está certo: quem pede um prato não tem o que fazer a respeito.

## Lado a lado

| | Resultado | Exceção |
| --- | --- | --- |
| Quem chama é obrigado a olhar | Sim | Não |
| Aparece na assinatura | Sim | Só se checada |
| Atravessa vários métodos sozinha | Não | **Sim** |
| Diz onde foi, com linha | Não | Sim |
| Bom para | “Sem saldo”, “já existe” | “Banco fora do ar”, defeito |

## Perguntas que decidem

1. **Quem chama já sabe o que fazer?** Oferecer outro prato: resultado
2. **Acontece toda semana?** Resultado
3. **É defeito no código?** Exceção. Não adianta “tratar”, é preciso consertar
4. **Só resolve lá em cima, dez métodos acima?** Exceção: ela sobe sozinha

Uma busca que não acha é o caso mais comum, e tem o seu próprio resultado: `Optional`.

## E em times que usam exceção para tudo?

Muitos projetos com Spring lançam `SaldoInsuficienteException` e tratam em um lugar central. **Também funciona**, e é um padrão conhecido. O que atrapalha é misturar: metade das regras devolve, metade lança, e ninguém sabe qual esperar. Combine com o time e siga.

- [ ] Sei dizer se é peixe ou fogo
- [ ] Regra do dia a dia aparece no tipo
- [ ] O projeto usa um critério só

> [!nao] Devolver null ou -1
>
> É um resultado que **não diz nada**, e que se esquece de conferir. Se vai devolver, devolva algo com nome.

> [!atencao] Exceção custa mais
>
> Ao ser criada, ela anota todo o caminho. Uma por segundo não pesa. Lançar em cada linha de um arquivo de um milhão, sim.
