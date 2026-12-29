> [!definicao]
>
> **Código limpo** é o que outra pessoa entende **na primeira leitura**. Três coisas fazem quase todo o trabalho: nomes que contam para que servem, métodos curtos e classes com um só assunto.

> [!analogia] A receita da tia apressada
>
> “Põe **aquilo** no **negócio**, espera **um pouco**, junta o resto.” Ela sabe do que fala. Você, não. E daqui a um ano, nem ela. Ninguém ficou mais inteligente escrevendo “farinha” em vez de “aquilo”, e todo mundo consegue fazer o bolo. O computador entende as duas receitas do mesmo jeito. Quem precisa dos nomes são as **pessoas**.

```animacao
receita-da-tia-java
```

## O mesmo programa, duas vezes

```java Confuso.java
double calc(List<Double> l, int t, boolean b) {
    double r = 0;
    for (double x : l) { r += x; }
    if (b) { if (t == 2) { if (r > 100) { r = r * 0.9; } } else { r = r * 0.95; } }
    return r;
}

void main() { IO.println(calc(List.of(80.0, 40.0), 2, true)); }
```

Funciona. O que é `t`? E `2`? Por que 100? Agora o mesmo cálculo:

```java Claro.java
enum Plano { BASICO, OURO }

static final double MINIMO_PARA_DESCONTO_OURO = 100;

double totalComDesconto(List<Double> precos, Plano plano, boolean temCartao) {
    double total = precos.stream().mapToDouble(Double::doubleValue).sum();
    if (!temCartao) return total;

    return switch (plano) {
        case BASICO -> comDesconto(total, 5);
        case OURO   -> total > MINIMO_PARA_DESCONTO_OURO ? comDesconto(total, 10) : total;
    };
}

double comDesconto(double valor, int porcento) { return valor * (100 - porcento) / 100; }

void main() { IO.println(totalComDesconto(List.of(80.0, 40.0), Plano.OURO, true)); }
```

Rodando com `java Claro.java`:

```text saída
108.0
108.0
```

O resultado é igual. Mas, no segundo, dá para **ver** uma pergunta que o primeiro escondia: um cliente ouro que gasta 90 não ganha desconto nenhum, e o básico ganha 5%. É isso mesmo que a Lia queria?

Código claro não é só mais bonito. Ele deixa os **erros de regra** à mostra.

## Nomes

| Em vez de | Escreva | Por quê |
| --- | --- | --- |
| `d` | `diasDeAtraso` | Diz o que é, e a unidade |
| `lista` | `pedidosAbertos` | O tipo já dizia que era lista |
| `processar()` | `enviarNota()` | Processar pode ser qualquer coisa |
| `flag` | `jaPagou` | Lê-se como uma pergunta |
| `Pedido2` | `PedidoCancelado` | Um número não explica a diferença |

Quanto maior o espaço em que o nome vive, mais ele precisa dizer. Um `i` em um laço de duas linhas está ótimo.

Se você não consegue achar um nome, talvez a coisa esteja fazendo **mais do que uma**.

## Métodos

- Se você precisa de um comentário para separar as partes, cada parte é um método
- Dentro de um método, fique em **um nível**: ou conta a história, ou mexe nos detalhes
- Mais de três parâmetros pedem um `record`
- Um `boolean` no parâmetro costuma ser dois métodos grudados

E **saia cedo**. Repare no `if (!temCartao) return total;`. O caso especial foi embora na primeira linha, e o resto não precisou de mais um degrau.

## Comentários

O código já diz **o quê**. O comentário diz **por quê**:

```java
// a prefeitura arredonda para baixo, e não para o mais próximo (lei 1.234)
int imposto = centavos * 5 / 100;
```

- [ ] Leio o método em voz alta, e ele faz sentido
- [ ] Não há número sem nome
- [ ] O caminho principal não está dentro de três `if`
- [ ] Os nomes são os mesmos que a cantina usa quando fala

> [!nao] Tamanho certo
>
> Não existe um número mágico. Vinte linhas que contam uma história são melhores que dez métodos de duas linhas que obrigam a pular de um para outro.

> [!atencao] Limpar por gosto
>
> Trocar todos os nomes do projeto em uma sexta, junto com uma correção, esconde a correção no meio do barulho. Arrume o que você **está mexendo**, em um commit separado.
