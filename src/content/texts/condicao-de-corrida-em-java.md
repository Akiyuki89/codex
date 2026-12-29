> [!definicao]
>
> Uma **condição de corrida** acontece quando o resultado depende da **ordem** em que as threads passam por um trecho, e essa ordem ninguém controla.

> [!analogia] O quadro de pontos
>
> O placar está em um quadro: 7. A Bia e o Rui fazem um ponto cada, no mesmo instante. A Bia **lê** 7, vira para pegar o giz. O Rui **lê** 7, pega o giz. A Bia **escreve** 8. O Rui **escreve** 8. Foram dois pontos, e o quadro só subiu um. Ninguém errou a conta. Eles só fizeram ao mesmo tempo.

```animacao
placar-java
```

## Ver acontecer

Duas threads somam cem mil vezes cada. Devia dar duzentos mil:

```java Placar.java
int pontos = 0;

void main() throws InterruptedException {
    Runnable somar = () -> { for (int i = 0; i < 100_000; i++) pontos++; };

    var bia = Thread.ofPlatform().start(somar);
    var rui = Thread.ofPlatform().start(somar);
    bia.join();
    rui.join();

    IO.println(pontos);
}
```

Rodei três vezes seguidas:

```text saída
153256
149243
164180
```

Cada vez deu um número, e nenhum é o certo. Se você rodar, verá outros. Pode até ver 200000 de vez em quando, e é isso que torna o defeito perigoso: ele **some** quando você procura.

## Por que acontece

`pontos++` parece uma coisa só. São três:

**pontos++ por dentro**

```fluxo
ler o valor -> somar 1 -> gravar de volta
```

Entre ler e gravar, a outra thread pode ler o valor **velho**. Quando as duas gravam, um ponto se perde.

| Momento | Bia | Rui | No quadro |
| --- | --- | --- | --- |
| 1 | lê 7 | | 7 |
| 2 | | lê 7 | 7 |
| 3 | grava 8 | | 8 |
| 4 | | grava 8 | 8 |

## Conferir e depois agir

Há uma versão disfarçada, sem conta nenhuma:

```java
if (estoque > 0) {     // confere
    estoque--;         // age
    vender();
}
```

Duas threads conferem quando resta **um** bolo. As duas veem “tem”. As duas vendem. O estoque fica em -1. Todo “se tem, então pega” com dado dividido é suspeito.

## As três saídas

1. **Não dividir.** Cada thread faz a sua conta em uma variável própria, e no fim alguém soma. É a melhor
2. **Não mudar.** Se o objeto é imutável, como um record, todos podem ler à vontade
3. **Um por vez.** Se precisa dividir **e** mudar, proteja, com `synchronized`, uma trava ou uma variável atômica

Só existe corrida quando as três coisas estão juntas: o dado é **dividido**, ele **muda**, e **não há proteção**. Tire uma, e o problema acaba.

- [ ] Sei quais dados são vistos por mais de uma thread
- [ ] Os que mudam estão protegidos
- [ ] Olhei os “se tem, então pega”

> [!nao] Em servidores web
>
> O campo de uma classe de serviço é dividido por todas as visitas ao mesmo tempo. Um `private int total` ali vira o quadro de pontos. Guarde os dados da visita em variáveis **locais**.

> [!atencao] Rodei dez vezes e deu certo
>
> Rodar não prova nada aqui. A corrida depende da carga e da máquina, e costuma aparecer no dia de mais movimento. Procure **lendo** o código.
