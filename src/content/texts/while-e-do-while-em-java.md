> [!definicao]
>
> `while` quer dizer **enquanto**. O bloco se repete **enquanto** a pergunta der `true`. Cada repetição se chama **volta**, ou *iteração*, e o conjunto se chama **laço**, ou *loop*.

> [!analogia] Mexer o brigadeiro
>
> A receita não diz “mexa 247 vezes”. Diz: “**enquanto** estiver grudando na panela, **mexa**”. Você mexe, olha, mexe, olha. Soltou do fundo? Para. E se o fogo estiver **apagado**? Você vai mexer até o fim dos tempos, porque nada muda. Todo laço precisa de um fogo aceso.

```animacao
mexer-o-brigadeiro-java
```

## Enquanto

```java Brigadeiro.java
void main() {
    int bandeja = 3;

    while (bandeja > 0) {
        IO.println("Restam " + bandeja);
        bandeja = bandeja - 1;
    }
    IO.println("Acabou!");
}
```

Rodando com `java Brigadeiro.java`:

```text saída
Restam 3
Restam 2
Restam 1
Acabou!
```

Siga com o dedo:

**A volta do while**

```fluxo
Restam mais de zero? Sim
Mostra e tira um
Volta à pergunta
Não? Sai e segue adiante
```

A linha `bandeja = bandeja - 1` é o **fogo aceso**. Tire-a, e a resposta será sim para sempre.

## O laço infinito

Se o terminal começar a cuspir a mesma linha sem parar, respire e aperte **Ctrl + C**. Isso interrompe o programa. Acontece com todo mundo, e nada estraga.

Depois procure: **o que deveria mudar** a cada volta? Mudou mesmo?

## Zero voltas também vale

Se `bandeja` começar em 0, a pergunta já dá não, e o bloco **nunca** acontece. Isso é bom: sem brigadeiro, nada para contar.

## Fazer primeiro, perguntar depois

Às vezes, a primeira vez é obrigatória. Para pedir uma quantidade até vir uma válida:

```java Quantidade.java
void main() {
    int quantidade;

    do {
        quantidade = Integer.parseInt(IO.readln("Quantas coxinhas (1 a 20)? "));
    } while (quantidade < 1 || quantidade > 20);

    IO.println("Anotado: " + quantidade);
}
```

Digitando **0**, depois **50**, depois **4**:

```text conversa
Quantas coxinhas (1 a 20)? 0
Quantas coxinhas (1 a 20)? 50
Quantas coxinhas (1 a 20)? 4
Anotado: 4
```

Você precisa **ler** antes de saber se serve. É a cara do `do while`. Leia: “faça isto enquanto a quantidade estiver fora da faixa”.

| | `while` | `do while` |
| --- | --- | --- |
| Pergunta | Antes | Depois |
| Mínimo de voltas | Zero | **Uma** |
| Boa para | “Enquanto houver” | “Peça até acertar” |

Atenção ao **ponto e vírgula** no fim do `do while`. Só ele tem.

## Menu que se repete

```java Menu.java
void main() {
    String opcao = "";
    int pedidos = 0;

    while (!opcao.equals("sair")) {
        opcao = IO.readln("pedir ou sair? ").strip();
        if (opcao.equals("pedir")) {
            pedidos++;
        }
    }
    IO.println("Pedidos: " + pedidos);
}
```

Digitando **pedir**, **pedir** e **sair**, ele mostra:

```text saída
Pedidos: 2
```

Muitos programas de terminal são exatamente isso: um `while` em volta de um menu.

- [ ] Sei dizer o que muda a cada volta
- [ ] Sei interromper com Ctrl + C
- [ ] Uso `do while` quando a primeira vez é obrigatória

> [!nao] Ponto e vírgula depois do while
>
> `while (bandeja > 0);` repete **nada**, para sempre. O programa congela em silêncio, sem erro.

> [!atencao] Se você sabe quantas voltas são
>
> Contar de 1 a 10 fica mais claro com o [for](/conceitos/for-em-java), que junta o começo, a pergunta e o passo na mesma linha.
