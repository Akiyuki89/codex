> [!definicao]
>
> Uma **exceção** é um **objeto** que representa um problema. Quando ela é **lançada**, o método para onde está, e ela **sobe** para quem o chamou, e assim por diante, até alguém tratá-la.

> [!analogia] A bola que cai na escada
>
> Uma bola escapa no **terceiro andar**. Ninguém ali segura? Ela desce para o segundo. Ninguém? Primeiro. Em cada andar, o que as pessoas estavam fazendo **para**. Se ninguém pegar, ela sai pela porta da rua, e a brincadeira acabou. Basta **uma** pessoa esticar a mão em algum andar para tudo continuar.

```animacao
bola-na-escada-java
```

## Vê-la subir

```java Escada.java
void main() {
    IO.println("main: vou fechar a conta");
    fecharConta();
    IO.println("main: conta fechada");
}

void fecharConta() {
    int porPessoa = dividir(40, 0);
    IO.println("fecharConta: deu " + porPessoa);
}

int dividir(int total, int pessoas) {
    return total / pessoas;
}
```

Rodando com `java Escada.java`:

```text saída
main: vou fechar a conta
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Escada.dividir(Escada.java:13)
	at Escada.fecharConta(Escada.java:8)
	at Escada.main(Escada.java:3)
```

Só a primeira linha apareceu. Nem o `fecharConta` nem o `main` terminaram: a exceção passou por eles e os interrompeu.

E as linhas com `at` são os **andares** por onde ela passou, de baixo para cima. Chamam-se *stack trace*.

## O que há dentro dela

| Parte | No exemplo |
| --- | --- |
| **Tipo** | `ArithmeticException` |
| **Mensagem** | `/ by zero` |
| **Caminho** | As linhas `at ...` |
| **Causa** | Outra exceção que provocou esta. Aqui, nenhuma |

## A família

```arvore
Throwable
├── Error
│   ├── OutOfMemoryError
│   └── StackOverflowError
└── Exception
    ├── IOException
    └── RuntimeException
        ├── NullPointerException
        ├── IllegalArgumentException
        └── ArithmeticException
```

- **`Error`**: a casa está pegando fogo. Acabou a memória, por exemplo. Não tente tratar
- **`Exception`**: algo deu errado, e talvez dê para fazer alguma coisa
- **`RuntimeException`**: em geral, um **defeito do código**. Alguém não conferiu algo

## Para que serve cair

Parece um castigo, mas é proteção. Sem exceção, a divisão devolveria um número qualquer, e a conta seguiria errada até o cartão do cliente. Parar **no lugar do problema** é melhor do que continuar com mentira.

- [ ] Leio primeiro o tipo e a mensagem
- [ ] Procuro a primeira linha `at` que é **minha**
- [ ] Sei que os métodos do caminho não terminaram

> [!nao] Achar que exceção é sinônimo de defeito
>
> Um arquivo que não existe ou uma rede fora do ar não são culpa do código. Ele só precisa saber o que fazer nessa hora.

> [!atencao] O programa pode continuar em parte
>
> Se houver mais de uma tarefa rodando, a exceção derruba **aquela**. As outras seguem, e a janela continua aberta como se nada fosse.
