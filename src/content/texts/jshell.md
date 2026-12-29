> [!definicao]
>
> O **JShell** é uma conversa com o Java. Você digita **uma linha**, aperta Enter, e ele responde. Vem com o JDK, sem instalar nada.

> [!analogia] Provar o molho
>
> A dona Lia não assa vinte lasanhas para descobrir se o molho está salgado. Ela mergulha a **colher**, prova, põe uma pitada de orégano, prova de novo. Quando fica bom, aí sim vai para a travessa. O JShell é a colher. O arquivo é a travessa.

```animacao
provar-o-molho-java
```

## Entrar e conversar

No terminal, digite `jshell`. O começo da linha muda para `jshell>`: ele está esperando.

```text conversa
jshell> 2 + 3
$1 ==> 5
jshell> int coxinha = 7
coxinha ==> 7
jshell> coxinha * 4
$3 ==> 28
jshell> "pastel".toUpperCase()
$4 ==> "PASTEL"
```

Traduzindo:

- `2 + 3` deu **5**. Como você não deu nome ao resultado, ele deu: `$1`
- `int coxinha = 7` guardou o 7 em uma caixinha chamada `coxinha`
- `coxinha * 4` usou a caixinha
- `toUpperCase()` pôs o texto em maiúsculas

Repare: sem `main`, sem chaves, sem ponto e vírgula. Ele completa por você.

## Errar é de graça

```text conversa
jshell> int suco = "cinco"
|  Error:
|  incompatible types: java.lang.String cannot be converted to int
|  int suco = "cinco";
|             ^-----^
jshell> int suco = 5
suco ==> 5
jshell> suco / 0
|  Exception java.lang.ArithmeticException: / by zero
|        at (#2:1)
jshell> suco / 2
$3 ==> 2
```

Três lições em um minuto, sem quebrar nada:

1. Uma caixinha de número não aceita texto
2. Dividir por zero dá erro, com nome e tudo
3. **5 dividido por 2 deu 2!** Entre inteiros, o Java joga fora o que passa da vírgula. Guarde essa: ela pega todo mundo

## Comandos com barra

Tudo que começa com `/` é ordem para o **JShell**, e não código Java:

| Comando | Faz |
| --- | --- |
| `/vars` | Mostra as caixinhas criadas |
| `/list` | Mostra o que você digitou |
| `/edit` | Abre uma janelinha para editar |
| `/save teste.jsh` | Guarda a conversa em um arquivo |
| `/reset` | Esquece tudo |
| `/exit` | Sai |

A tecla **Tab** completa palavras. Digite `"pastel".to` e aperte Tab: ele lista tudo que começa com *to*.

## Quando usar

**Dúvida pequena, resposta na hora**

```fluxo
Será que isto funciona?
Digite uma linha no JShell
Funcionou? Leve para o arquivo
```

- **Bom para:** entender um comando, conferir uma conta, testar um texto
- **Ruim para:** programas de verdade, que você quer guardar e rodar amanhã

Um jeito gostoso de estudar é manter **duas janelas**: o artigo de um lado, o JShell do outro.

- [ ] Entrei, fiz uma conta e saí com `/exit`
- [ ] Causei um erro de propósito
- [ ] Usei o Tab para descobrir um comando

> [!nao] Escrever um programa inteiro ali
>
> Fechou a janela, sumiu. Passou de cinco linhas, crie um arquivo.

> [!atencao] Preso na tela?
>
> Se o começo da linha virou `...>`, ele espera o **resto**: faltou fechar uma aspa, um parêntese ou uma chave. Feche, ou aperte Ctrl + C para desistir da linha.
