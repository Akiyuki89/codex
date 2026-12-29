> [!definicao]
>
> **Otimizar** é mudar um programa para que gaste menos tempo ou memória. **Medir antes** é descobrir, com números, **onde** ele gasta, para mudar só o que faz diferença.

> [!analogia] A goteira do quarto
>
> Pinga em cima da cama. A família compra telha nova para a casa inteira: três dias de obra, muito dinheiro. Na chuva seguinte, **pinga igual**. Era um cano do banheiro de cima. Meia hora com um balde, uma lanterna e alguma paciência teria mostrado. A telha ficou ótima. Só não tinha nada a ver com o problema.

```animacao
goteira-do-quarto-java
```

## Um relatório lento

A Lia reclama: o relatório das vendas demora. O Rui aposta no cálculo dos descontos, “que tem muita conta”. Em vez de apostar, cronometramos cada parte:

```java src/Relatorio.java
import java.sql.*;
import java.util.*;

class Relatorio {
    record Venda(int id, long centavos) { }
    static final Map<String, Long> tempos = new LinkedHashMap<>();

    static <T> T medir(String nome, java.util.concurrent.Callable<T> parte) throws Exception {
        long inicio = System.nanoTime();
        T resultado = parte.call();
        tempos.merge(nome, (System.nanoTime() - inicio) / 1000, Long::sum);
        return resultado;
    }

    static List<Venda> buscar(Connection c) throws SQLException {
        var ids = new ArrayList<Integer>();
        try (var r = c.createStatement().executeQuery("select id from venda order by id")) { while (r.next()) ids.add(r.getInt(1)); }
        var vendas = new ArrayList<Venda>();
        for (int id : ids) {                                                   // uma ida ao banco por venda
            try (var s = c.prepareStatement("select centavos from venda where id = ?")) {
                s.setInt(1, id);
                try (var r = s.executeQuery()) { r.next(); vendas.add(new Venda(id, r.getLong(1))); }
            }
        }
        return vendas;
    }

    static long descontos(List<Venda> vendas) {
        long total = 0;
        for (var v : vendas) for (int regra = 1; regra <= 200; regra++) total += v.centavos() * regra % 97;
        return total;
    }

    static String montar(List<Venda> vendas) {
        var texto = new StringBuilder();
        for (var v : vendas) texto.append(v.id()).append(";").append(v.centavos()).append("\n");
        return texto.toString();
    }

    public static void main(String[] args) throws Exception {
        try (var c = DriverManager.getConnection("jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"))) {
            var vendas = medir("buscar", () -> buscar(c));
            medir("descontos", () -> descontos(vendas));
            medir("montar", () -> montar(vendas));
        }
        long total = tempos.values().stream().mapToLong(Long::longValue).sum();
        tempos.forEach((nome, us) -> System.out.printf("%-10s %6.1f ms  %4.1f%%%n", nome, us / 1000.0, 100.0 * us / total));
        System.out.printf("%-10s %6.1f ms%n", "total", total / 1000.0);
    }
}
```

```text saída
buscar      407.3 ms  98.6%
descontos     4.1 ms   1.0%
montar        1.9 ms   0.5%
total       413.3 ms
```

O Rui estava pronto para passar a tarde nos descontos. Se os deixasse **de graça**, ninguém perceberia.

## A conta que decide

Acelerar uma parte só ajuda na proporção do tamanho dela. É a **lei de Amdahl**, e cabe em uma tabela:

| A parte é | Você a deixa 10 vezes mais rápida | O total melhora |
| --- | --- | --- |
| 1% do tempo | Um dia de trabalho | 0,9% |
| 50% | O mesmo dia | 45% |
| 95% | O mesmo dia | 85,5% |

O mesmo esforço, em lugares diferentes. Antes de discutir **como** acelerar, pergunte **quanto** aquilo pesa.

## Mudar a parte certa

Cinco mil idas ao banco viram uma:

```java
try (var r = c.createStatement().executeQuery("select id, centavos from venda order by id")) {
    while (r.next()) vendas.add(new Venda(r.getInt(1), r.getLong(2)));
}
```

```text saída
buscar       14.0 ms  72.1%
descontos     3.9 ms  19.9%
montar        1.5 ms   8.0%
total        19.4 ms
```

Agora o relatório sai antes de alguém reclamar. E repare: as porcentagens **mudaram de lugar**. A conta dos descontos parece grande, e continua não importando. Por isso se mede de novo depois de cada mudança.

## O roteiro

**Medir, mudar, medir**

```fluxo
combine a meta: “em menos de 1 segundo”
reproduza com dados do tamanho real
meça e ache a parte maior
mude uma coisa
meça igual e compare
chegou à meta? pare
```

O passo mais esquecido é o último. De 300 para 40 milissegundos, a pessoa nota. De 40 para 8, não, e o código ficou mais difícil para sempre.

## Onde olhar primeiro

Em um sistema comum de empresa, a ordem de suspeitos é quase sempre esta:

1. **Consultas**: muitas, ou sem índice
2. **Chamadas a outros serviços**, uma depois da outra
3. **Espera na fila** por conexão ou trava
4. **Memória** apertada, com o coletor trabalhando demais
5. O **seu código**

O item 5 é o que mais se discute, e o que menos aparece.

- [ ] Existe uma meta com número
- [ ] Medi com dados do tamanho do servidor
- [ ] Sei quanto cada parte pesa
- [ ] Guardei o antes e o depois

> [!nao] Isto não é desculpa
>
> Usar um `HashSet` no lugar certo, ou um `StringBuilder` no laço, não é otimização prematura. É escrever direito. O que se adia é **complicar** o código por um ganho que ninguém mediu.

> [!atencao] Na minha máquina está rápido
>
> Com 20 linhas na tabela, tudo é rápido. O problema aparece com dois milhões. Meça com volume.
