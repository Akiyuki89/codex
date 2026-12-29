> [!definicao]
>
> **Event sourcing** é guardar a **lista de fatos** em vez do estado final. Para saber como algo está, refaz-se o caminho, somando os fatos na ordem.

> [!analogia] O extrato do banco
>
> O seu saldo não é um número escrito em um papel. É o **resultado** do extrato: salário, aluguel, padaria. Se o saldo parece errado, você olha linha por linha e acha. Se houve engano, o banco não apaga a linha: lança outra, “estorno”. Imagine se ele só guardasse o número final. “Está 312.” Por quê? “Não sabemos.”

```animacao
extrato-do-banco-java
```

## Só o saldo ou o extrato

| | Guardar o estado | Guardar os fatos |
| --- | --- | --- |
| No banco | `saldo = 312` | Dez linhas |
| Mudar | `update` | Só `insert` |
| Por que está assim? | Não se sabe | Está tudo ali |
| Como estava em maio? | Não se sabe | Some até maio |
| Ler agora | Imediato | Somar |

## O cartão fidelidade

A Lia quer um cartão de pontos, e quer poder **explicar** qualquer saldo:

```java Cartao.java
sealed interface Fato { int dia(); }
record Ganhou(int dia, int pontos, String porque) implements Fato { }
record Trocou(int dia, int pontos, String por) implements Fato { }
record Corrigiu(int dia, int pontos, String motivo) implements Fato { }

static class Cartao {
    private final List<Fato> novos = new ArrayList<>();
    private int saldo;

    static Cartao refazer(List<Fato> historia) {
        var c = new Cartao();
        historia.forEach(c::aplicar);
        return c;
    }

    void trocar(int dia, int pontos, String por) {                       // decide
        if (pontos > saldo) throw new IllegalStateException("tem " + saldo + ", precisa de " + pontos);
        registrar(new Trocou(dia, pontos, por));
    }

    void registrar(Fato f) { aplicar(f); novos.add(f); }

    private void aplicar(Fato f) {                                       // só atualiza, nunca recusa
        saldo += switch (f) { case Ganhou g -> g.pontos(); case Trocou t -> -t.pontos(); case Corrigiu c -> c.pontos(); };
    }
}

void main() {
    var guardados = new ArrayList<Fato>(List.of(
        new Ganhou(1, 30, "almoço"), new Ganhou(3, 500, "bolo"), new Corrigiu(4, -450, "era 50, digitaram 500")));

    var bia = Cartao.refazer(guardados);
    IO.println("saldo: " + bia.saldo);
    bia.trocar(9, 60, "um suco");
    try { bia.trocar(9, 60, "outro suco"); } catch (IllegalStateException e) { IO.println("recusado: " + e.getMessage()); }
    guardados.addAll(bia.novos);

    IO.println("agora: " + Cartao.refazer(guardados).saldo);
    IO.println("no dia 3: " + Cartao.refazer(guardados.stream().filter(f -> f.dia() <= 3).toList()).saldo);
    guardados.forEach(f -> IO.println("  " + f));
}
```

Rodando com `java Cartao.java`:

```text saída
saldo: 80
recusado: tem 20, precisa de 60
agora: 20
no dia 3: 530
  Ganhou[dia=1, pontos=30, porque=almoço]
  Ganhou[dia=3, pontos=500, porque=bolo]
  Corrigiu[dia=4, pontos=-450, motivo=era 50, digitaram 500]
  Trocou[dia=9, pontos=60, por=um suco]
```

Três coisas para reparar:

- **Decidir** e **aplicar** são separados. A regra vale na hora de decidir. Ao refazer, o fato **já aconteceu**, e recusar não faz sentido
- O erro do dia 3 não sumiu. Há uma correção, com motivo
- “Como estava no dia 3?” foi um `filter`

## No banco

```sql
create table fato (
    cartao  int not null,
    versao  int not null,
    tipo    text not null,
    dados   jsonb not null,
    quando  timestamptz not null default now(),
    primary key (cartao, versao)
);
```

A chave com a `versao` resolve a disputa: se duas pessoas gravam o fato número 5 do mesmo cartão, a segunda recebe um erro, relê e tenta de novo.

Se a lista ficar longa, guarde uma **foto** (*snapshot*) a cada cem fatos e some só os seguintes. Meça antes: somar mil linhas é rápido.

## O que é difícil

- **Mudar o formato.** O fato de 2024 não tem o campo novo, e não se edita o passado. É preciso saber ler versões antigas, para sempre
- **Buscar.** “Quais clientes têm mais de 100 pontos?” Não dá para somar todos. Precisa de uma cópia para leitura: [CQRS](/conceitos/cqrs-em-java)
- **Apagar dados pessoais.** A LGPD dá esse direito, e aqui nada se apaga. Uma saída é guardar os dados pessoais **fora** dos fatos. Outra é cifrá-los com uma chave por pessoa, e apagar a chave
- **Refazer e repetir.** Reler os fatos não pode mandar os e-mails de novo

## Quando vale

| Vale | Não vale |
| --- | --- |
| Dinheiro, pontos, estoque | Cadastro de clientes |
| A lei exige explicar | Configurações |
| “Como estava em maio?” é pergunta comum | Só interessa o agora |

E é escolha de **uma parte** do sistema, e nunca dele todo.

- [ ] A história tem valor para o negócio
- [ ] Os fatos têm nomes da cantina
- [ ] Decidir e aplicar estão separados
- [ ] Há um plano para dados pessoais

> [!nao] Meio-termo
>
> Muitas vezes, basta guardar o estado normalmente **e** uma tabela de histórico. Se ela explica o que você precisa, pare aí. O [Envers](/conceitos/auditoria-no-spring-data) faz isso.

> [!atencao] Confundir com eventos
>
> Publicar `PedidoFechado` em uma fila não é event sourcing. Só é quando os fatos são a **única verdade**, e o estado sai deles.
