> [!definicao]
>
> **CQRS** (*Command Query Responsibility Segregation*) é usar um caminho para **mudar** dados e outro para **ler**. Cada um com as classes que lhe servem melhor.

> [!analogia] O painel de senhas
>
> Na cozinha, cada pedido tem ingredientes, ponto da carne, alergia, quem está fazendo. No balcão, há um painel: “**41** pronto”. O cliente não quer ver a ficha da cozinha, e a cozinheira não trabalha olhando o painel. São os mesmos pedidos, em **duas formas**, para dois públicos. E o painel às vezes demora uns segundos para mudar. Ninguém morre por isso.

```animacao
painel-de-senhas-java
```

## O problema

A tela “pedidos de hoje” mostra número, cliente e total. Usando o domínio, para cada pedido:

- carregam-se todos os itens
- monta-se um `Pedido` com as suas proteções
- soma-se em Java
- e joga-se quase tudo fora

O domínio foi feito para **proteger mudanças**. Aqui, ninguém muda nada.

## O primeiro passo, e talvez o último

Mesmo programa, mesmo banco. O comando passa pelas regras. A consulta vai **direto** ao SQL:

```java src/main/java/cantina/consulta/PedidosDoBalcao.java
package cantina.consulta;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;

@RestController
class PedidosDoBalcao {
    record Linha(int numero, String cliente, String situacao, int itens, int centavos) { }

    private final JdbcClient banco;
    PedidosDoBalcao(JdbcClient banco) { this.banco = banco; }

    @GetMapping("/balcao")
    List<Linha> hoje() {
        return banco.sql("""
            select p.numero, p.cliente, p.situacao, count(*) as itens, sum(i.quantidade * i.centavos) as centavos
            from pedido p join item i on i.pedido = p.numero
            group by p.numero order by p.numero desc limit 50""").query(Linha.class).list();
    }
}
```

```text saída
comando:  {"numero":41,"total":"R$ 28,50"}
consulta: [{"numero":42,"cliente":"Rui","situacao":"ABERTO","itens":1,"centavos":540},{"numero":41,"cliente":"Bia","situacao":"FECHADO","itens":2,"centavos":2850}]
```

Uma classe, um SQL, um `record` com a cara da tela. Sem porta, sem caso de uso, sem conversor, e **está certo assim**: não há regra a proteger. Isso já é CQRS.

## Os dois lados

| | Comando | Consulta |
| --- | --- | --- |
| Exemplo | Fechar o pedido 41 | Pedidos de hoje |
| Passa pelo domínio | Sim | Não |
| Devolve | O mínimo | O que a tela quiser |
| Pode repetir à vontade | Cuidado | Sim |
| Acelerar | Transação curta | Índice, cache, cópia |

## O segundo passo: uma cópia pronta

Se a conta é pesada e a tela é aberta mil vezes por minuto, guarde o resultado **já calculado**, em outra tabela, e atualize-o a cada mudança:

```java Painel.java
sealed interface Fato { }
record Aberto(int numero, String cliente) implements Fato { }
record ItemPosto(int numero, int centavos) implements Fato { }
record Fechado(int numero) implements Fato { }

record Linha(String cliente, int total, String situacao) { }

static class Painel {                                        // o modelo de leitura
    private final Map<Integer, Linha> linhas = new TreeMap<>();

    void anotar(Fato f) {
        switch (f) {
            case Aberto(var n, var c)     -> linhas.put(n, new Linha(c, 0, "aberto"));
            case ItemPosto(var n, var v)  -> linhas.computeIfPresent(n, (_, l) -> new Linha(l.cliente(), l.total() + v, l.situacao()));
            case Fechado(var n)           -> linhas.computeIfPresent(n, (_, l) -> new Linha(l.cliente(), l.total(), "fechado"));
        }
    }
}

void main() {
    var fatos = List.of(new Aberto(41, "Bia"), new ItemPosto(41, 1600), new Aberto(42, "Rui"), new ItemPosto(41, 1250), new Fechado(41));
    var painel = new Painel();
    for (var f : fatos) {
        painel.anotar(f);
        IO.println(f + "\n     painel: " + painel.linhas);
    }
}
```

Rodando com `java Painel.java`:

```text saída
Aberto[numero=41, cliente=Bia]
     painel: {41=Linha[cliente=Bia, total=0, situacao=aberto]}
ItemPosto[numero=41, centavos=1600]
     painel: {41=Linha[cliente=Bia, total=1600, situacao=aberto]}
Aberto[numero=42, cliente=Rui]
     painel: {41=Linha[cliente=Bia, total=1600, situacao=aberto], 42=Linha[cliente=Rui, total=0, situacao=aberto]}
ItemPosto[numero=41, centavos=1250]
     painel: {41=Linha[cliente=Bia, total=2850, situacao=aberto], 42=Linha[cliente=Rui, total=0, situacao=aberto]}
Fechado[numero=41]
     painel: {41=Linha[cliente=Bia, total=2850, situacao=fechado], 42=Linha[cliente=Rui, total=0, situacao=aberto]}
```

Ler o painel agora é buscar uma linha pronta. O preço é manter as duas cópias em dia, em geral por [eventos](/conceitos/eventos-de-dominio-em-java).

## O atraso

Entre mudar e a cópia ficar pronta, passam milissegundos ou segundos. A Bia fecha o pedido, a tela recarrega, e ele aparece **aberto**. Ela clica de novo. Algumas saídas:

- Depois de mudar, mostre a resposta do **comando**, e não a da consulta
- Escreva “atualizado às 12:03”
- Para quem acabou de mudar, leia do original

## Até onde ir

1. Classes separadas, mesmo banco: **ajuda quase todo mundo**
2. Uma tabela pronta no mesmo banco, ou uma *view* materializada
3. Outro banco, próprio para buscas: só com um problema medido
4. Junto com [event sourcing](/conceitos/event-sourcing-em-java): raro

- [ ] As telas de lista não montam objetos do domínio
- [ ] Os comandos passam pelas regras
- [ ] Só há cópia onde medi lentidão
- [ ] Sei reconstruir a cópia do zero

> [!nao] Não precisa de biblioteca
>
> Muitos exemplos usam um “barramento de comandos”, com uma classe para o comando e outra para quem o trata. Pode ajudar em sistemas grandes. A ideia funciona sem nada disso.

> [!atencao] Regra escondida na consulta
>
> Se o SQL da tela calcula o desconto, a regra ganhou um segundo endereço. A consulta mostra valores que o **comando** gravou.
