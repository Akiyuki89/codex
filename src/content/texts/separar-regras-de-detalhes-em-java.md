> [!definicao]
>
> **Regra de negócio** é o que a cantina decidiu e valeria até com caderno e lápis: “pedido fechado não muda”. **Detalhe** é o meio usado hoje para cumprir a regra: o banco, a web, o framework.

> [!analogia] O xadrez e o tabuleiro
>
> O bispo anda na diagonal. É assim no tabuleiro de madeira, no de plástico, no celular e na praça, com peças gigantes. Perdeu uma peça? Use uma tampinha, e o jogo **continua o mesmo**. As regras não sabem de que material são as peças. Agora imagine um manual que diz: “o bispo desliza sobre a **madeira**”. No dia do celular, seria preciso reescrever o xadrez.

```animacao
xadrez-e-tabuleiro-java
```

## O teste do caderno

Para cada coisa que o sistema faz, pergunte: **se a cantina usasse só papel, isso ainda existiria?**

| Coisa | Existe no papel? | É |
| --- | --- | --- |
| Pedido sem itens não fecha | Sim | Regra |
| Estudante tem 10% de desconto | Sim | Regra |
| Responder 404 | Não | Detalhe |
| A coluna se chama `vl_total` | Não | Detalhe |
| Tentar de novo se a rede cair | Não | Detalhe |
| Avisar a cozinha | Sim | Regra: **que** se avisa |
| Avisar por RabbitMQ | Não | Detalhe: **como** se avisa |

As duas últimas linhas são as que mais confundem. A mesma frase tem uma parte de cada.

## Tudo junto

```java
@PostMapping("/pedidos/{id}/fechar")
ResponseEntity<?> fechar(@PathVariable int id) {
    var linha = jdbc.queryForMap("select * from pedido where id = ?", id);
    if ("F".equals(linha.get("st"))) return ResponseEntity.status(422).build();
    int total = jdbc.queryForObject("select sum(qt * vl) from item where pedido = ?", Integer.class, id);
    if (total > 10000) total = total * 90 / 100;
    jdbc.update("update pedido set st = 'F', total = ? where id = ?", total, id);
    rabbit.convertAndSend("cozinha", "pedido " + id);
    return ResponseEntity.ok(Map.of("total", total));
}
```

Funciona, e é curto. Agora responda: **quais são as regras** da cantina? Elas estão aí, três delas, espremidas entre SQL e códigos de HTTP. E, para testar o desconto, é preciso ligar o banco, a fila e a web.

## Separado

```java Regras.java
static class Pedido {
    private final List<Integer> itens = new ArrayList<>();
    private boolean fechado;

    void adicionar(int centavos) { itens.add(centavos); }

    int fechar() {
        if (fechado) throw new IllegalStateException("já foi fechado");
        if (itens.isEmpty()) throw new IllegalStateException("sem itens não fecha");
        fechado = true;
        int soma = itens.stream().mapToInt(Integer::intValue).sum();
        return soma > 10_000 ? soma * 90 / 100 : soma;
    }
}

void main() {
    long antes = System.nanoTime();
    int certos = 0;
    for (int i = 0; i < 10_000; i++) {
        var p = new Pedido();
        p.adicionar(6_000);
        p.adicionar(5_000);
        if (p.fechar() == 9_900) certos++;
    }
    long ms = (System.nanoTime() - antes) / 1_000_000;
    IO.println(certos + " pedidos conferidos em " + (ms < 1000 ? "menos de um segundo" : ms + " ms"));
}
```

Rodando com `java Regras.java`:

```text saída
10000 pedidos conferidos em menos de um segundo
```

Aqui, dá para **ler** as regras: fechado não fecha de novo, sem itens não fecha, acima de cem reais tem desconto. Dez mil conferências, e nenhum banco ligado.

## O que se ganha

- **Entender.** Quem chega lê as regras em um lugar
- **Testar.** Rápido, sem ligar nada
- **Trocar.** Um framework novo não obriga a reescrever a cantina
- **Adiar.** Dá para começar pelas regras e escolher o banco depois

## E o que custa

Mais arquivos, mais nomes e alguma cópia de dados de um lado para o outro. Em um sistema que só guarda e mostra uma lista, quase não há regras para proteger, e o custo não volta. [Um artigo inteiro](/conceitos/quando-a-arquitetura-limpa-nao-compensa-em-java) fala disso.

- [ ] Sei dizer três regras do meu sistema sem falar de tecnologia
- [ ] Sei em que arquivo cada uma mora
- [ ] Consigo testar uma regra sem ligar o banco

> [!nao] Pergunte à Lia
>
> A melhor forma de achar as regras é ouvir quem trabalha ali. Se ela entende a frase, é regra. Se faz cara de dúvida, é detalhe.

> [!atencao] Trocar de banco não é o motivo
>
> “E se um dia mudarmos de banco?” Quase nunca acontece. O ganho de todo dia é **ler** e **testar**. A troca é um brinde.
