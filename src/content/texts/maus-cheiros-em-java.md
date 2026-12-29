> [!definicao]
>
> Um **mau cheiro** (*code smell*) é uma característica do código que **costuma** indicar um problema de projeto. O programa funciona. Mas ali perto, quase sempre, há algo que vai dar trabalho.

> [!analogia] O cheiro na geladeira
>
> Você abre a porta e sente algo. Pode ser o queijo caro, que é **assim mesmo**. Pode ser o frango de terça. O cheiro não diz qual, e só avisa: **olhe**. Quem ignora por um mês não acha mais a origem, porque tudo pegou o cheiro. E quem joga a geladeira fora a cada cheirinho passa fome.

```animacao
cheiro-na-geladeira-java
```

## Texto e número fazendo papel de tudo

```java Trocado.java
void transferir(String de, String para, int valor) { IO.println(de + " -> " + para + ": " + valor); }

void main() {
    String bia = "conta-1", rui = "conta-2";
    transferir(rui, bia, 50);       // era da Bia para o Rui
}
```

Compila, roda, e o dinheiro foi para o lado errado. Para o Java, duas `String` são iguais. Dê um **tipo** a cada ideia:

```java Certo.java
record Origem(String conta) { }
record Destino(String conta) { }
record Reais(int centavos) {
    Reais { if (centavos <= 0) throw new IllegalArgumentException("valor precisa ser positivo"); }
}

void transferir(Origem de, Destino para, Reais valor) {
    IO.println(de.conta() + " -> " + para.conta() + ": " + valor.centavos());
}

void main() {
    transferir(new Origem("conta-1"), new Destino("conta-2"), new Reais(50));
}
```

E quem trocar a ordem nem consegue compilar:

```text saída
conta-2 -> conta-1: 50
conta-1 -> conta-2: 50
trocando a ordem -> Errado.java:4: error: incompatible types: Destino cannot be converted to Origem
```

## O mesmo switch por toda parte

Um `switch` no tipo do cliente para calcular o desconto. Outro para o frete. Outro para a cor da etiqueta. Chegou um tipo novo, e alguém esquece um dos três.

Se o que varia é só um valor, ponha dentro do [enum](/conceitos/enums-com-comportamento-em-java). Se é um comportamento inteiro, use [Strategy](/conceitos/strategy-com-lambdas-em-java). E, com classes seladas, o compilador avisa cada `switch` que ficou incompleto.

## A lista

| Cheiro | O que se vê | Primeiro remédio |
| --- | --- | --- |
| Método longo | Precisa rolar a tela | Extrair métodos |
| Classe deus | `PedidoService` com 2 mil linhas | [Separar por motivo](/conceitos/responsabilidade-unica-em-java) |
| Muitos parâmetros | `criar(a, b, null, true, 3)` | Um `record` |
| Inveja | Um método que só usa dados de **outra** classe | Mudar para lá |
| Cirurgia espalhada | Uma regra, dez arquivos | Juntar |
| Herança pela metade | A filha lança `UnsupportedOperationException` | [Composição](/conceitos/composicao-em-vez-de-heranca-em-java) |
| `null` que viaja | `if (x != null)` em todo lugar | Recusar na entrada, ou `Optional` |
| Código morto | Ninguém chama | Apagar |

## Por onde começar

O projeto tem duzentos cheiros. Não comece pelo pior: comece pelo que você **mais altera**. O Git conta quais arquivos mudam toda semana:

```bash
git log --since="6 months ago" --name-only --pretty=format: -- '*.java' | grep . | sort | uniq -c | sort -rn | head
```

Um arquivo feio e muito alterado cobra juros todo dia. Um feio e parado, não.

- [ ] Ideias do negócio têm tipo próprio
- [ ] O mesmo `switch` não aparece duas vezes
- [ ] Nenhum método usa mais os dados dos outros que os seus
- [ ] Olho primeiro os arquivos que mais mudam

> [!nao] Ferramentas
>
> SonarQube, PMD e a própria IDE apontam vários desses. Use como lista de perguntas, e não como lista de ordens.

> [!atencao] Nota como meta
>
> Quando “zero avisos” vira obrigação, as pessoas passam a calar a ferramenta com `@SuppressWarnings`. O objetivo é mudar o código com facilidade, e não agradar o painel.
