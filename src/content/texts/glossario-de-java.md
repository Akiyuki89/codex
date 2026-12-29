> [!definicao]
>
> Cada termo do mundo **Java** em uma frase. Serve para quando alguém diz uma sigla na reunião e todo mundo finge que entendeu.

> [!analogia] O caderninho de receitas da avó
>
> Na última página, a avó escreveu: “banho-maria: a panela dentro de outra, com água”; “ponto de fio: quando cai fino da colher”. A receita usa essas palavras e **não para** para explicar. Quem não conhece vai ao fim do caderno, lê uma linha e volta. O bolo não esfria.

```animacao
caderninho-da-avo-java
```

## A plataforma

| Termo | Em uma frase |
| --- | --- |
| [**JVM**](/conceitos/jdk-jre-e-jvm) | O programa que roda programas Java |
| **JRE** | A JVM mais as bibliotecas: o bastante para rodar |
| **JDK** | O JRE mais as ferramentas: o bastante para **fazer** |
| [**Bytecode**](/conceitos/bytecode-com-javap) | O que o compilador gera, e só a JVM entende |
| [**JIT**](/conceitos/interpretador-e-jit-do-java) | Traduz as partes mais usadas enquanto o programa roda |
| [**AOT**](/conceitos/aot-em-java) | Adianta esse trabalho para antes de abrir |
| [**GC**](/conceitos/coletor-de-lixo-em-java) | O coletor de lixo: apaga objetos que ninguém mais usa |
| [**Heap**](/conceitos/pilha-heap-e-metaspace) | A área de memória onde ficam os objetos |
| **Classpath** | A lista de lugares onde a JVM procura as classes |
| **JAR** | Um zip com as suas classes |
| [**LTS**](/conceitos/versoes-e-lts-do-java) | Versão com anos de correções garantidas |
| **JEP** | O documento que propõe uma mudança no Java |
| **OpenJDK** | O projeto aberto de onde saem Temurin, Corretto e os outros |

## A linguagem

| Termo | Em uma frase |
| --- | --- |
| **Classe** e **objeto** | A planta da casa, e a casa construída |
| **Instância** | O mesmo que objeto |
| **Referência** | O endereço de um objeto, guardado na variável |
| **Sobrecarga** | Mesmo nome, parâmetros diferentes |
| **Sobrescrita** | A filha refaz um método da mãe |
| **Boxing** | Embrulhar um `int` em `Integer` |
| [**Record**](/conceitos/records-em-java) | Classe curta para dados que não mudam |
| [**Selada**](/conceitos/classes-seladas-em-java) | Diz quem pode ser filha dela, e mais ninguém |
| [**Genéricos**](/conceitos/por-que-existem-os-genericos-em-java) | O `<String>` de `List<String>`: o que cabe ali |
| [**Lambda**](/conceitos/expressoes-lambda-em-java) | Uma função sem nome: `x -> x * 2` |
| [**Stream**](/conceitos/o-que-e-um-stream-em-java) | Uma esteira que filtra, transforma e junta |
| [**Anotação**](/conceitos/anotacoes-em-java) | Etiqueta no código, lida por alguma ferramenta |
| [**Reflexão**](/conceitos/reflexao-em-java) | O programa examinar as suas próprias classes |

## Concorrência

| Termo | Em uma frase |
| --- | --- |
| [**Thread**](/conceitos/threads-em-java) | Uma linha de trabalho dentro do programa |
| [**Thread virtual**](/conceitos/threads-virtuais) | Uma thread barata, criada aos milhares |
| **Pool** | Um grupo pronto, para não criar a cada vez |
| [**Corrida**](/conceitos/condicao-de-corrida-em-java) | O resultado depende de quem chega antes |
| [**Impasse**](/conceitos/impasse-em-java) | Um espera o outro, para sempre |
| **Atômico** | Acontece inteiro, ou não acontece |

## Projeto e testes

| Termo | Em uma frase |
| --- | --- |
| **Build** | Compilar, testar e empacotar |
| **Artefato** | O que o build produz |
| **Dependência transitiva** | A biblioteca que a sua biblioteca trouxe |
| [**POM**](/conceitos/maven-o-pom-xml) | O arquivo que descreve o projeto no Maven |
| [**BOM**](/conceitos/bom-do-maven) | Uma lista de versões que combinam entre si |
| **SNAPSHOT** | Versão em andamento, que ainda muda |
| [**Mock**](/conceitos/mockito) | Um objeto de mentira, usado no teste |
| [**Cobertura**](/conceitos/cobertura-com-jacoco) | Quanto do código os testes fizeram rodar |

## Spring e banco

| Termo | Em uma frase |
| --- | --- |
| [**Bean**](/conceitos/beans-no-spring) | Um objeto que o Spring criou e guarda |
| [**Injeção**](/conceitos/inversao-de-controle-no-spring) | Receber pronto o que se precisa |
| **Contexto** | O lugar onde o Spring guarda os beans |
| **Starter** | Um pacote de bibliotecas que andam juntas |
| [**Autoconfiguração**](/conceitos/autoconfiguracao-do-spring-boot) | O Boot vê o que você tem e monta o resto |
| [**Proxy**](/conceitos/aspectos-no-spring) | Um substituto que faz algo antes e depois do original |
| [**DTO**](/conceitos/dtos-e-mapstruct) | O formato que entra e sai pela API |
| [**ORM**](/conceitos/o-que-e-um-orm-em-java) | Traduz objetos em linhas de tabela |
| **JPA** e **Hibernate** | A regra escrita, e quem mais a cumpre |
| [**Migração**](/conceitos/flyway) | Um arquivo numerado que muda o banco |
| [**N+1**](/conceitos/n-mais-1-no-hibernate) | Uma busca para a lista e uma para cada item |

## Arquitetura

| Termo | Em uma frase |
| --- | --- |
| **Domínio** | O assunto do negócio, e as regras dele |
| [**Caso de uso**](/conceitos/casos-de-uso-em-java) | Uma coisa que alguém quer fazer no sistema |
| [**Porta**](/conceitos/portas-de-entrada-e-de-saida-em-java) | A interface que o miolo oferece ou pede |
| **Adaptador** | Quem liga a porta ao mundo: web, banco, fila |
| [**Agregado**](/conceitos/agregados-e-invariantes-em-java) | Objetos que mudam juntos, com um só responsável |
| [**Idempotente**](/conceitos/idempotencia-no-spring) | Repetir não muda o resultado |
| [**Outbox**](/conceitos/outbox-no-spring) | Guardar o recado no banco, para enviar depois sem perder |
| [**Saga**](/conceitos/saga-em-java) | Vários passos, cada um com o seu desfazer |

- [ ] Procurei a palavra que fingi entender
- [ ] Explico cada termo que uso sem usar outro

> [!nao] Em inglês
>
> Quase todos os termos são ditos em inglês no trabalho: *override* é sobrescrita, *overload* é sobrecarga, *deadlock* é impasse, *race condition* é corrida.

> [!atencao] Falar só em siglas
>
> Se a pessoa do outro lado não acompanha, a sigla não encurtou nada. Diga a frase da coluna da direita.
