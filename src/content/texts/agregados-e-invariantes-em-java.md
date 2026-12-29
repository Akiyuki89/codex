> [!definicao]
>
> Um **invariante** é uma regra que tem de ser verdade **o tempo todo**. Um **agregado** é o grupo de objetos que precisa mudar **junto** para mantê-la, com uma única entrada: a **raiz**.

> [!analogia] O cacho de uvas
>
> Você pega o cacho pelo **cabo**. As uvas vêm todas, na ordem delas. Ninguém pega uma uva solta do meio e leva a outra casa sem mexer nas vizinhas. O cabo é a raiz: quem quer algo do cacho fala com ele. E há um tamanho bom. Um cacho com mil uvas quebra o cabo, e ninguém consegue levar. Dois cachos pequenos são mais fáceis de carregar **ao mesmo tempo**.

```animacao
cacho-de-uvas-java
```

## Uma regra que envolve vários

A mesa da festa tem **oito lugares**. A regra é da mesa, e não de cada convidado:

```java Mesa.java
static class Mesa {
    record Lugar(int cadeira, String convidado) { }

    private static final int CADEIRAS = 8;
    private final int numero;
    private final List<Lugar> lugares = new ArrayList<>();

    Mesa(int numero) { this.numero = numero; }

    void sentar(String... grupo) {
        if (lugares.size() + grupo.length > CADEIRAS)
            throw new IllegalStateException("mesa " + numero + ": cabem mais " + (CADEIRAS - lugares.size()) + ", e o grupo é de " + grupo.length);
        for (var nome : grupo) lugares.add(new Lugar(lugares.size() + 1, nome));
    }

    int livres() { return CADEIRAS - lugares.size(); }
}

void main() {
    var mesa = new Mesa(3);
    mesa.sentar("Bia", "Rui", "Ana", "Eva", "Caio");
    try { mesa.sentar("Lia", "Nino", "Teo", "Zeca"); }
    catch (IllegalStateException e) { IO.println(e.getMessage()); }
    IO.println("livres: " + mesa.livres());
}
```

Rodando com `java Mesa.java`:

```text saída
mesa 3: cabem mais 3, e o grupo é de 4
livres: 3
```

O grupo de quatro foi recusado **inteiro**. Ninguém ficou sentado pela metade. `Lugar` nem é visto de fora: não existe um `lugar.setConvidado(...)` para furar a regra.

`Mesa` é a **raiz**. `Mesa` e os seus `Lugar` são o **agregado**. “No máximo oito” é o **invariante**.

## As quatro regras de bolso

1. **De fora, só a raiz.** Quem quer mudar um lugar pede à mesa
2. **Uma transação, um agregado.** Salva-se a mesa inteira, e só ela
3. **Um repositório por raiz.** `Mesas`, e nunca `Lugares`
4. **Outros agregados, por número.** `int clienteId`, e não o objeto `Cliente`

A quarta parece estranha no começo. Se `Pedido` guarda o `Cliente` inteiro, mexer no pedido pode mexer no cliente sem querer, e carregar um traz metade do banco.

## O tamanho certo

A tentação é fazer um agregadão: a `Festa`, com todas as mesas e convidados. Veja o que acontece quando duas pessoas trabalham ao mesmo tempo, com [trava otimista](/conceitos/travas-otimista-e-pessimista-no-jpa):

```java Tamanho.java
int recusas(int mesasPorAgregado) {
    var sorteio = new Random(7);
    int recusas = 0;
    for (int rodada = 0; rodada < 10_000; rodada++) {
        int a = sorteio.nextInt(20), b = sorteio.nextInt(20);         // duas pessoas, 20 mesas
        if (a / mesasPorAgregado == b / mesasPorAgregado) recusas++;  // mexeram no mesmo agregado
    }
    return recusas;
}

void main() {
    IO.println("a festa inteira: " + recusas(20) / 100 + "% dos pares se atrapalham");
    IO.println("uma mesa:        " + recusas(1) / 100 + "%");
}
```

Rodando com `java Tamanho.java`:

```text saída
a festa inteira: 100% dos pares se atrapalham
uma mesa:        5%
```

Pergunte: **qual regra** exige que estes objetos estejam juntos? Se não há nenhuma, separe.

## E regras entre agregados?

“Ninguém pode estar em duas mesas.” Isso envolve mesas diferentes. Três saídas, da mais simples à mais trabalhosa:

| Saída | Quando |
| --- | --- |
| Uma trava no banco: `unique (festa, convidado)` | Quase sempre |
| Aceitar por alguns segundos e corrigir depois | A cantina tolera |
| Juntar em um agregado só | A regra é crítica e pouco disputada |

A segunda se chama **consistência eventual**. A vida real a usa muito: companhias aéreas vendem mais lugares do que têm e resolvem no portão.

- [ ] Para cada agregado, sei dizer qual regra ele protege
- [ ] Nada de dentro escapa para fora
- [ ] Cada caso de uso grava um só
- [ ] As referências a outros são por número

> [!nao] Nem tudo é agregado
>
> Uma lista de cidades não protege regra nenhuma. É uma tabela com um repositório simples, e tudo bem.

> [!atencao] Seguir as chaves estrangeiras
>
> O banco liga tudo com tudo. Se cada ligação virar um objeto dentro do outro, o agregado é o sistema inteiro. Quem define o tamanho é a **regra**.
