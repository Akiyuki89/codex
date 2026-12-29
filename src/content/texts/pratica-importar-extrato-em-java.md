> [!definicao]
>
> Bancos deixam baixar o **extrato** em um arquivo CSV. Você vai ler o arquivo, transformar cada linha em um lançamento conferido, somar por mês e gravar o resultado.

> [!analogia] Escolher feijão
>
> A avó despeja o feijão na mesa e vai separando: os bons para a **panela**, as pedrinhas para o **canto**. Ela não joga o saco fora porque achou uma pedra. Também não cozinha a pedra junto, fingindo que não viu. E, no fim, ela **olha o montinho**: se há pedra demais, reclama com quem vendeu.

```animacao
escolher-feijao-java
```

## O arquivo

```text extrato.csv
data;descricao;valor
05/11/2026;Venda do dia;312,40
09/11/2026;Fornecedor de suco;-120,00
31/11/2026;Venda do dia;98,00
15/12/2026;Venda do dia;1.045,90
18/12/2026;Conta de luz;-230,15
20/12/2026;Doces;quarenta
```

Há duas pedrinhas. Consegue vê-las antes do programa?

## O programa

```java Extrato.java
import java.time.format.*;

static final DateTimeFormatter DIA =
    DateTimeFormatter.ofPattern("dd/MM/uuuu").withResolverStyle(ResolverStyle.STRICT);

record Lancamento(LocalDate data, String descricao, BigDecimal valor) { }
record Recusada(int linha, String motivo) { }
record Importacao(List<Lancamento> boas, List<Recusada> recusadas) { }

Lancamento ler(String linha) {
    String[] p = linha.split(";", -1);
    if (p.length != 3) throw new IllegalArgumentException("esperava 3 campos, veio " + p.length);
    return new Lancamento(LocalDate.parse(p[0], DIA), p[1].strip(), dinheiro(p[2]));
}

BigDecimal dinheiro(String texto) {
    try {
        return new BigDecimal(texto.strip().replace(".", "").replace(',', '.'));
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException("valor inválido: \"" + texto + "\"", e);
    }
}

Importacao importar(Path arquivo) throws IOException {
    var boas = new ArrayList<Lancamento>();
    var recusadas = new ArrayList<Recusada>();
    try (var leitor = Files.newBufferedReader(arquivo)) {
        leitor.readLine();
        String linha;
        for (int n = 2; (linha = leitor.readLine()) != null; n++) {
            if (linha.isBlank()) continue;
            try {
                boas.add(ler(linha));
            } catch (DateTimeParseException e) {
                recusadas.add(new Recusada(n, "data inválida: \"" + e.getParsedString() + "\""));
            } catch (IllegalArgumentException e) {
                recusadas.add(new Recusada(n, e.getMessage()));
            }
        }
    }
    return new Importacao(boas, recusadas);
}

Map<YearMonth, BigDecimal> porMes(List<Lancamento> lancamentos) {
    var totais = new TreeMap<YearMonth, BigDecimal>();
    for (var l : lancamentos) totais.merge(YearMonth.from(l.data()), l.valor(), BigDecimal::add);
    return totais;
}

void main() throws IOException {
    var resultado = importar(Path.of("extrato.csv"));

    IO.println(resultado.boas().size() + " lançamentos, " + resultado.recusadas().size() + " recusados");
    resultado.recusadas().forEach(r -> IO.println("  linha " + r.linha() + ": " + r.motivo()));

    var resumo = porMes(resultado.boas()).entrySet().stream()
        .map(e -> e.getKey() + ";" + e.getValue()).toList();
    Files.write(Path.of("resumo.csv"), resumo);
    IO.print(Files.readString(Path.of("resumo.csv")));
}
```

Rodando com `java Extrato.java`:

```text saída
4 lançamentos, 2 recusados
  linha 4: data inválida: "31/11/2026"
  linha 7: valor inválido: "quarenta"
2026-11;192.40
2026-12;815.75
```

Novembro não tem dia 31, e “quarenta” não é um número. O resto entrou.

## As decisões

| Trecho | Por quê |
| --- | --- |
| `split(";", -1)` | Sem o `-1`, campos vazios no fim **somem** |
| `.replace(".", "").replace(',', '.')` | “1.045,90” vira “1045.90”. A **ordem** importa |
| `ResolverStyle.STRICT` | Recusa 31 de novembro em vez de ajeitar |
| `try` **dentro** do laço | Uma pedrinha não joga o saco fora |
| Número da linha | Quem vai consertar acha na hora |
| `YearMonth` | Um tipo pronto para “mês de um ano” |

## Desafios

1. Se mais de 20% das linhas forem recusadas, **não importe nada**: o arquivo deve ser de outro formato
2. Recuse repetidos: mesma data, descrição e valor. É certo? E duas vendas iguais no mesmo dia?
3. Importe em **Windows-1252**, como alguns bancos ainda mandam
4. Rode duas vezes. O resumo dobra? Por que não? E se gravasse em um banco de dados?

O segundo não tem resposta perfeita. Bancos sérios mandam um **código único** por lançamento, justamente por isso.

- [ ] Conferi a soma de um mês à mão
- [ ] Testei arquivo vazio e só com o cabeçalho
- [ ] As recusadas aparecem para alguém

> [!nao] Consertar o dado em silêncio
>
> “31/11? Deve ser 30.” Pode ser que sim, e pode ser que falte um lançamento de outubro. Mostre e deixe uma pessoa decidir.

> [!atencao] Extrato é dado sensível
>
> Ele conta onde a pessoa compra e quanto tem. Não deixe cópias em pastas temporárias nem use o de alguém como exemplo. Este aqui foi inventado.
