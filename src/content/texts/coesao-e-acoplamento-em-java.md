> [!definicao]
>
> **Coesão** é o quanto as partes de uma classe têm a ver **entre si**. **Acoplamento** é o quanto uma classe depende dos detalhes de **outra**. Você quer muito da primeira e pouco do segundo.

> [!analogia] Os fones embolados
>
> Você tira o fone do bolso, e vêm junto o carregador, a chave e um elástico. Puxar um puxa todos. Isso é **acoplamento**. Agora abra uma caixa de costura: linhas, agulhas, tesoura, botões. Coisas diferentes, e todas servem para **costurar**. Isso é **coesão**. Uma gaveta com agulha, pilha e molho de tomate não tem nenhuma das duas virtudes.

```animacao
fones-embolados-java
```

## Vasculhar

```java Antes.java
class Carteira { double saldo = 50; }
class Cliente { Carteira carteira = new Carteira(); }
class Pedido { Cliente cliente = new Cliente(); double total = 30; }

void main() {
    var pedido = new Pedido();
    if (pedido.cliente.carteira.saldo >= pedido.total) {
        pedido.cliente.carteira.saldo -= pedido.total;
        IO.println("pago, restam " + pedido.cliente.carteira.saldo);
    }
}
```

Esse `main` sabe **demais**: que há um cliente, que ele tem uma carteira, que ela tem um saldo. Se amanhã a carteira passar a guardar centavos, ele quebra. Ele e todos os outros lugares que fizeram o mesmo.

No caixa do mercado, ninguém enfia a mão no seu bolso. A pessoa **pede**, e você paga.

## Pedir

```java Depois.java
class Carteira {
    private int centavos = 5000;
    boolean pagar(int valor) {
        if (valor > centavos) return false;
        centavos -= valor;
        return true;
    }
}

class Cliente {
    private final Carteira carteira = new Carteira();
    boolean pagar(int valor) { return carteira.pagar(valor); }
}

void main() {
    var bia = new Cliente();
    IO.println("30 reais: " + bia.pagar(3000));
    IO.println("mais 30:  " + bia.pagar(3000));
}
```

Rodando com `java Depois.java`:

```text saída
pago, restam 20.0

30 reais: true
mais 30:  false
```

A carteira **já guarda** centavos, e o `main` nem ficou sabendo. A regra “não pode ficar negativo” mora junto do dado que ela protege. Coesão subiu, acoplamento caiu: costuma ser a mesma mudança.

Se você vê `a.getB().getC().getD()`, alguém está vasculhando bolsos.

## Os graus

Do mais apertado ao mais solto:

| Ligação | Exemplo |
| --- | --- |
| Mexe por dentro | Campo público alterado por fora |
| Herda | `extends` |
| Conhece a classe | `new Email()` |
| Conhece a promessa | Uma interface `Avisos` |
| Só conhece a mensagem | [Eventos](/conceitos/eventos-no-spring) |

Mais solto não é sempre melhor. Com eventos, ninguém enxerga a ordem das coisas lendo o código. Use o grau **mais simples** que ainda deixa cada parte mudar sozinha.

## Como medir sem ferramenta

Olhe o histórico do Git. Quando você muda a regra de desconto, quantos arquivos entram no commit?

- **Um ou dois:** está bom
- **Nove, sempre os mesmos:** eles são uma coisa só, espalhada. Junte
- **Um arquivo que aparece em todos os commits:** ele faz coisas demais. Separe

- [ ] Os campos são privados
- [ ] A regra está ao lado do dado que ela usa
- [ ] Nenhuma classe se chama `Utils` com assuntos misturados
- [ ] Posso trocar uma parte sem abrir as outras

> [!nao] Pacotes também
>
> A mesma ideia vale para pastas. Um pacote `pedidos` com tudo de pedidos é mais coeso que um pacote `services` com cinquenta serviços sem relação.

> [!atencao] Desacoplar tudo
>
> Uma interface para cada classe, com uma só implementação, não solta nada: muda sempre junto, e agora são dois arquivos.
