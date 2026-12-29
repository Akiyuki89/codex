> [!definicao]
>
> Uma **camada anticorrupção** é um conjunto de classes na fronteira que **traduz** as ideias de outro sistema para as suas. O nome é forte de propósito: sem ela, os conceitos do outro **contaminam** o seu domínio.

> [!analogia] A alfândega
>
> O navio chega com caixas marcadas em outra língua, em outra moeda, com medidas em pés. Na alfândega, alguém abre, confere, converte e põe a etiqueta daqui. O que é proibido **não entra**. Da porta para dentro, o comércio só vê metros, reais e português. Imagine sem ela: cada lojista com um dicionário, cada um convertendo do seu jeito, e um deles errando.

```animacao
alfandega-java
```

## O vizinho

A cantina consulta o sistema da prefeitura para saber se um fornecedor está em dia. Ele responde assim:

```json
{ "ENT_07": "PADARIA DO ZE      ", "CD_SIT": "2", "FL_BLQ": "N", "DT_VAL": "31012027", "VL_DEB": "0000012550" }
```

Espaços sobrando, data colada, dinheiro com zeros à esquerda, e `CD_SIT` que ninguém sabe o que é até ler um PDF de 2009.

## O que nós queremos

Antes de olhar para o JSON, escreva a pergunta **da cantina**:

```java
sealed interface Situacao { }
record Liberado(LocalDate ate) implements Situacao { }
record Impedido(String motivo) implements Situacao { }
```

Só isso. Podemos comprar dele, até quando? Se não, por quê?

## A tradução

```java Alfandega.java
import java.time.*;
import java.time.format.*;

sealed interface Situacao { }
record Liberado(LocalDate ate) implements Situacao { }
record Impedido(String motivo) implements Situacao { }

static class Prefeitura {                                        // a camada anticorrupção
    static final DateTimeFormatter COLADA = DateTimeFormatter.ofPattern("ddMMuuuu").withResolverStyle(ResolverStyle.STRICT);

    Situacao traduzir(Map<String, String> r) {
        int debito = Integer.parseInt(r.get("VL_DEB"));
        if (r.get("FL_BLQ").equals("S")) return new Impedido("bloqueado pela prefeitura");
        if (debito > 0)                  return new Impedido("deve R$ %d,%02d".formatted(debito / 100, debito % 100));
        return switch (r.get("CD_SIT")) {
            case "1", "2" -> new Liberado(LocalDate.parse(r.get("DT_VAL"), COLADA));    // 1 ativo, 2 ativo com ressalva
            case "9"      -> new Impedido("cadastro encerrado");
            case String s -> throw new IllegalStateException("situação que não conhecemos: " + s);
        };
    }
}

void main() {
    var p = new Prefeitura();
    IO.println(p.traduzir(Map.of("CD_SIT", "2", "FL_BLQ", "N", "DT_VAL", "31012027", "VL_DEB", "0000000000")));
    IO.println(p.traduzir(Map.of("CD_SIT", "2", "FL_BLQ", "N", "DT_VAL", "31012027", "VL_DEB", "0000012550")));
    for (var estranho : List.of(Map.of("CD_SIT", "5", "FL_BLQ", "N", "DT_VAL", "31012027", "VL_DEB", "0"),
                                Map.of("CD_SIT", "1", "FL_BLQ", "N", "DT_VAL", "31022027", "VL_DEB", "0"))) {
        try { IO.println(p.traduzir(estranho)); }
        catch (RuntimeException e) { IO.println("barrado: " + e.getMessage()); }
    }
}
```

Rodando com `java Alfandega.java`:

```text saída
Liberado[ate=2027-01-31]
Impedido[motivo=deve R$ 125,50]
barrado: situação que não conhecemos: 5
barrado: Text '31022027' could not be parsed: Invalid date 'FEBRUARY 31'
```

Repare que três campos deles viraram **uma** ideia nossa. Não é renomear `FL_BLQ` para `bloqueado`: é responder à **nossa** pergunta.

E o desconhecido foi **barrado**. Situação 5, 31 de fevereiro: melhor parar aqui, com uma mensagem clara, que três telas depois.

## O que mora nela

| Peça | Papel |
| --- | --- |
| O cliente HTTP | Falar com o outro, com tempo limite |
| Os `record` com os nomes deles | Existem **só** neste pacote |
| O tradutor | Uma função sem efeitos, fácil de testar |
| A porta | `Fornecedores.situacao(cnpj)`, com as nossas palavras |

Separe o tradutor da rede. Assim, os casos estranhos viram testes de uma linha, com respostas copiadas do sistema de verdade.

## Para aposentar um sistema

É também a peça que torna possível trocar um sistema velho **aos poucos**. O novo conversa com o antigo pela alfândega, uma função de cada vez muda de lado, e o novo nunca aprende as manias do velho. Um dia, a alfândega fica sem navios, e você a apaga.

## Quando não usar

- O outro sistema é seu e fala a mesma língua: chame direto
- Você só repassa os dados para uma tela, sem decidir nada
- É um serviço bem desenhado, e um [adaptador simples](/conceitos/adapter-e-facade-em-java) basta

Adaptador e camada anticorrupção são parentes. O adaptador muda a **forma** para encaixar. Esta protege o **significado**.

- [ ] Nenhum nome do outro sistema aparece fora da fronteira
- [ ] Valor desconhecido para ali, com mensagem
- [ ] O tradutor é testado com respostas reais
- [ ] Um pacote para cada vizinho

> [!nao] Guarde o original
>
> Registre a resposta crua, sem dados pessoais, quando a tradução falha. Quando o outro sistema mudar sem avisar, e vai mudar, você terá a prova.

> [!atencao] Generosidade demais
>
> “Se vier um código estranho, trate como ativo.” Um dia, o código novo queria dizer *falido*. Na dúvida, não deixe passar.
