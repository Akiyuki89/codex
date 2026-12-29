> [!definicao]
>
> O OpenJDK organiza as grandes mudanças em **projetos**, com nomes próprios. **Amber** deixa o código mais curto e claro. **Loom** facilita fazer muitas coisas ao mesmo tempo. **Valhalla** quer que objetos pequenos custem tão pouco quanto um `int`.

> [!analogia] A obra do metrô
>
> Anunciaram o metrô há doze anos. De vez em quando abre **uma estação**, e quem mora ali já usa. A linha inteira ainda não existe. Antes de abrir, os trens andam meses **vazios**, em teste, com aviso na porta. E a obra tem uma regra que atrasa tudo: a cidade **não pode parar** enquanto cavam. Por isso demora. E é por isso que ninguém ficou sem ir ao trabalho.

```animacao
obra-do-metro-java
```

## O caminho de uma novidade

**Da ideia ao seu código**

```fluxo
proposta escrita (JEP)
incubadora ou prévia: precisa ligar uma opção
ajustes com o que as pessoas acharam
definitivo
```

**Prévia** (*preview*) funciona, e pode mudar na versão seguinte. Precisa de `--enable-preview`, e não vai para produção.

## Amber: escrever menos

Quase tudo já está nas suas mãos: [`var`](/conceitos/var-em-java), [blocos de texto](/conceitos/blocos-de-texto-em-java), [records](/conceitos/records-em-java), [classes seladas](/conceitos/classes-seladas-em-java), `switch` com padrões e, no Java 25, o arquivo que começa direto no `main`. Segue em prévia o uso de padrões com `int`, `long` e os outros primitivos.

## Loom: esperar barato

As [threads virtuais](/conceitos/threads-virtuais) chegaram no 21, e os valores de escopo no 25. A **concorrência estruturada** trata um grupo de tarefas como uma coisa só: se uma falha, as outras são canceladas. Passou por sete prévias e fica definitiva no **28**.

Sete prévias. É a cidade que não pode parar.

## Valhalla: objetos sem peso

Todo objeto comum tem **identidade**: dois `Item` com os mesmos dados ainda são **dois**. Isso custa um cabeçalho na memória e um endereço para achá-lo. Para um preço, uma data, uma cor, ninguém precisa disso.

A **classe de valor** abre mão da identidade. Está em prévia no Java 28, previsto para março de 2027. Em uma versão de teste dele:

```java Valor.java
value record Preco(int centavos) { }
record Comum(int centavos) { }

void main() {
    IO.println("record comum: " + (new Comum(1250) == new Comum(1250)));
    IO.println("de valor:     " + (new Preco(1250) == new Preco(1250)));
}
```

O resultado:

```text saída
record comum: false
de valor:     true
```

Uma palavra, `value`, mudou o sentido de `==`. Não há mais “qual dos dois”: há só o valor, como em `5 == 5`.

E o ganho? Dez milhões de cada, em um vetor:

```text saída
record comum: 196 MB
de valor:     81 MB
```

Menos da metade. Os preços ficaram **dentro** do vetor, um ao lado do outro, sem um endereço para cada. Ainda é o dobro de um `int[]`: falta poder dizer que nenhum deles é nulo. Essa é outra estação.

O próprio JDK vai mudar: com a prévia ligada, `Integer` e `LocalDate` passam a ser classes de valor.

## O que fazer hoje

O melhor preparo não é estudar a prévia. É escrever de um jeito que **combine** com ela:

- Use `record` para dados pequenos, sem mudança depois de criados
- Compare com `equals`, e nunca com `==`
- Nunca use `synchronized` em um `Integer` ou em uma data. Com classes de valor, isso dá erro
- Prefira as APIs prontas para tarefas em grupo a gerenciar threads à mão

Quem faz assim ganha a melhoria trocando a versão do Java.

## Outros nomes que você vai ouvir

- **Leyden**: partida mais rápida. O [cache AOT](/conceitos/aot-em-java) é dele
- **Panama**: falar com código em C, com memória fora do heap
- **Lilliput**: cabeçalhos menores em cada objeto. No Java 27, ligado por padrão
- **Babylon**: levar código Java para placas de vídeo

- [ ] Nenhuma prévia em produção
- [ ] Os dados pequenos são `record`
- [ ] Nenhum `==` entre objetos que são valores
- [ ] Acompanho as notas de cada versão, a cada seis meses

> [!nao] Datas mudam
>
> O que está aqui é de dezembro de 2026. O Java 28 já fechou a lista de novidades, mas ainda pode retirar alguma antes de sair. A próxima LTS é a 29, em setembro de 2027.

> [!atencao] Esperar para começar
>
> “Vou esperar o Valhalla para refazer isto.” Ele foi anunciado em 2014. Resolva hoje com o que existe.
