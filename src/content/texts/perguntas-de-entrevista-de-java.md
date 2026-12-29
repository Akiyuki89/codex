> [!definicao]
>
> As perguntas que mais aparecem em **entrevistas de Java**, separadas por nível, com uma resposta curta e o link para entender de verdade.

> [!analogia] O ensaio da apresentação
>
> No dia da apresentação, ninguém lê a peça pela primeira vez. O grupo já passou o texto, errou, riu e consertou. Quem só **decorou** trava quando o colega pula uma fala. Quem **entendeu a cena** improvisa e segue. Ensaiar as perguntas é isso: serve para chegar com a cena entendida, e as palavras saem suas.

```animacao
ensaio-da-apresentacao-java
```

## A linguagem

| Pergunta | Resposta curta |
| --- | --- |
| `==` ou `equals`? | `==` pergunta se é **o mesmo objeto**. `equals`, se o conteúdo é igual |
| Por que `String` não muda? | Pode ser dividida sem risco entre threads, e servir de chave em mapas |
| Java passa por referência? | Não. Passa sempre uma **cópia do valor**, e no caso de objetos o valor é o endereço |
| Interface ou classe abstrata? | Interface diz o que se sabe fazer. A abstrata divide código e estado |
| Exceção checada ou não? | A checada, o compilador obriga a tratar. As outras são, em geral, erro de programação |
| Para que serve `final`? | Na variável, não troca o valor. No método, não se reescreve. Na classe, não se herda |
| O que é um `record`? | Uma classe curta para dados que não mudam, com `equals` e `toString` prontos |

Duas que quase sempre vêm com código:

```java Prova.java
void trocar(StringBuilder s) { s.append("!"); s = new StringBuilder("outro"); }

void main() {
    IO.println(new String("bolo") == "bolo");        // objetos diferentes
    IO.println(new String("bolo").equals("bolo"));   // mesmo texto
    Integer a = 127, b = 127, c = 128, d = 128;
    IO.println((a == b) + " " + (c == d));           // de -128 a 127, o Java reaproveita o objeto

    var s = new StringBuilder("oi");
    trocar(s);
    IO.println(s);                                   // mudou o objeto, e não a variável daqui
}
```

Rodando com `java Prova.java`:

```text saída
false
true
true false
oi!
```

Mais: [comparar textos](/conceitos/comparar-textos-em-java) e [sempre por valor](/conceitos/java-sempre-passa-por-valor).

## Coleções

| Pergunta | Resposta curta |
| --- | --- |
| Como o `HashMap` funciona? | O `hashCode` escolhe a gaveta; o `equals` acha o item dentro dela |
| Por que os dois juntos? | Iguais no `equals` precisam ter o mesmo `hashCode`, ou caem em gavetas diferentes |
| `ArrayList` ou `LinkedList`? | `ArrayList`, quase sempre: os itens estão lado a lado na memória |
| Procurar em lista ou em `HashSet`? | `contains` em lista olha um por um. Em `HashSet`, vai direto |
| O que é preguiça em stream? | Nada roda até a operação final, como `toList()` |

## Concorrência e JVM

| Pergunta | Resposta curta |
| --- | --- |
| O que é condição de corrida? | O resultado depende de quem chega antes |
| `volatile` resolve `x++`? | Não. Ela mostra o valor atual, e `x++` são três passos. Use `AtomicInteger` |
| O que é thread virtual? | Uma thread muito barata, boa para quem passa o tempo **esperando**. Não acelera conta |
| Pilha e heap? | Pilha: chamadas e variáveis de cada thread. Heap: os objetos, de todas |
| Pode vazar memória com coletor? | Sim: se uma lista ainda aponta, o coletor não pode apagar |
| O que é JIT? | O que a JVM mais roda, ela traduz para a língua do processador enquanto o programa funciona |

Mais: [corrida](/conceitos/condicao-de-corrida-em-java), [threads virtuais](/conceitos/threads-virtuais), [coletor de lixo](/conceitos/coletor-de-lixo-em-java).

## Spring e banco

| Pergunta | Resposta curta |
| --- | --- |
| O que é injeção de dependência? | A classe pede o que precisa, e quem está fora entrega. Fica fácil trocar no teste |
| Por que pelo construtor? | O campo pode ser `final`, e a falta aparece ao abrir |
| Um bean é único? | Por padrão, sim. Não guarde nele dados de um pedido |
| `@Transactional` não funcionou. Por quê? | Chamada de dentro da mesma classe não passa pelo proxy |
| Ele desfaz com qualquer erro? | Por padrão, só com exceções **não checadas** |
| O que é N+1? | Uma busca para a lista e mais uma para cada item dela |
| Otimista ou pessimista? | Otimista confere ao salvar. Pessimista tranca antes |

## As de projeto

Aqui não há resposta certa. Querem ver **como você pensa**.

- **“Está lento. O que você faz?”** Pergunto desde quando, meço, acho o gargalo, mudo uma coisa e meço de novo
- **“O serviço de pagamento caiu.”** Tempo limite, nova tentativa só se for seguro repetir, disjuntor, e o que dizer ao cliente
- **“Microsserviços ou um sistema só?”** Começo com um, bem dividido. Separo quando times ou carga pedirem
- **“Conte um erro seu.”** O que houve, o que você fez, o que mudou para não repetir

## No exercício de código

1. Repita o problema com as suas palavras
2. Pergunte: pode vir vazio? repetido? quantos itens?
3. Diga o caminho **antes** de digitar
4. Faça a versão simples funcionar
5. Teste com um caso normal e um estranho
6. Só então fale de velocidade

- [ ] Rodei cada prova desta página
- [ ] Tenho três histórias minhas: um erro, um acerto, uma discussão
- [ ] Levo duas perguntas sobre o time

> [!nao] O que varia por nível
>
> De quem começa, espera-se a linguagem e vontade de aprender. De quem é pleno, Spring, banco e testes. De quem é sênior, escolhas explicadas, com o preço de cada uma.

> [!atencao] Fingir
>
> Quem entrevista percebe em uma pergunta. “Nunca usei; pelo que sei, parece X” mantém a conversa de pé.
