> [!definicao]
>
> **Atributos**, também chamados de *campos*, são as variáveis que cada objeto carrega. **Métodos** são as ações dele. Um método de objeto enxerga os atributos **daquele** objeto.

> [!analogia] O cofrinho de porquinho
>
> O porquinho tem algo **dentro**: 12 reais. E sabe **fazer** duas coisas: receber moeda e contar quanto tem. Você não enfia a mão para somar no caderno. Põe a moeda na fenda, e **ele** fica com 13. O porquinho do seu irmão tem a mesma fenda, com outro valor lá dentro.

```animacao
porquinho-java
```

## O porquinho em código

```java Cofre.java
class Cofrinho {
    String dono;
    int moedas;

    void guardar(int quantas) {
        moedas += quantas;
    }

    boolean daPara(int preco) {
        return moedas >= preco;
    }
}

void main() {
    Cofrinho daBia = new Cofrinho();
    daBia.dono = "Bia";
    daBia.guardar(5);
    daBia.guardar(7);

    Cofrinho doRui = new Cofrinho();
    doRui.dono = "Rui";
    doRui.guardar(3);

    IO.println("Bia tem " + daBia.moedas + ", dá para 10? " + daBia.daPara(10));
    IO.println("Rui tem " + doRui.moedas + ", dá para 10? " + doRui.daPara(10));
}
```

Rodando com `java Cofre.java`:

```text saída
Bia tem 12, dá para 10? true
Rui tem 3, dá para 10? false
```

Olhe o `guardar`: ele escreve só `moedas`, sem dizer de quem. E ainda assim acerta. Em `daBia.guardar(5)`, quem está **antes do ponto** é o dono da ação, e `moedas` são as **dele**.

## Atributo ou variável local

| | Atributo | Variável local |
| --- | --- | --- |
| Onde se escreve | Direto na classe | Dentro de um método |
| Quem enxerga | Todos os métodos do objeto | Só aquele método |
| Vive | Enquanto o objeto viver | Até a chave fechar |
| Sem valor inicial | Ganha um padrão | **Nem compila** se for lida |

## Os valores padrão

```java Padrao.java
class Ficha {
    String nome;
    int idade;
    double nota;
    boolean ativa;
}

void main() {
    Ficha f = new Ficha();
    IO.println(f.nome + " | " + f.idade + " | " + f.nota + " | " + f.ativa);
}
```

Rodando com `java Padrao.java`:

```text saída
null | 0 | 0.0 | false
```

Zero para números, `false` para sim ou não, e **`null`** para tudo que é objeto, inclusive texto. Esse null é uma mina enterrada: `f.nome.length()` cai. O próximo artigo resolve, obrigando a informar o nome já na criação.

## Quem tem o dado faz a conta

Compare:

```java
// de fora, mexendo no que é do outro
if (daBia.moedas >= 10) { ... }

// pedindo a quem sabe
if (daBia.daPara(10)) { ... }
```

O segundo é melhor. Se um dia o cofrinho passar a guardar notas também, muda **um** método, e não trinta `if` espalhados. Essa ideia tem um lema em inglês: *tell, don't ask*, “mande, não pergunte”.

**Onde ponho este método?**

```fluxo
De quem são os dados que ele usa?
De um objeto só? Vai na classe dele
De nenhum? Talvez seja um método solto
```

- [ ] Sei quem está antes do ponto
- [ ] Ponho a conta junto dos dados
- [ ] Lembro que atributo de texto começa em `null`

> [!nao] Classe só com dados, e outra só com contas
>
> Funciona, mas a regra fica longe do que ela protege. Comece pondo o comportamento junto.

> [!atencao] Variável local com o nome do atributo
>
> `int moedas = 5;` **dentro** do método cria outra, que some no fim. O atributo não muda, e nada avisa. Se o valor “não gravou”, procure um `int` a mais.
