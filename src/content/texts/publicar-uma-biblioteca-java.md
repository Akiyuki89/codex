> [!definicao]
>
> Uma **biblioteca** é código feito para ser usado dentro do programa dos outros. O **Maven Central** é o depósito público de onde Maven e Gradle a baixam.

> [!analogia] A receita que saiu no livro
>
> Enquanto a receita está no caderno, a Lia risca e corrige. No dia em que ela sai em um **livro**, está em dez mil cozinhas. Descobrir que são duas colheres, e não três, já não se resolve com borracha. Só com a segunda edição, dizendo na capa o que mudou. E quem fez a festa com a primeira não quer descobrir que, na segunda, “forno médio” passou a ser outra coisa.

```animacao
receita-no-livro-java
```

## O número da versão

`2.4.1` são três avisos. É o **versionamento semântico**:

| Parte | Sobe quando | Quem usa pensa |
| --- | --- | --- |
| **2**.4.1 | Algo que funcionava **quebra** | Preciso ler e testar |
| 2.**4**.1 | Entrou algo novo, sem quebrar | Posso atualizar |
| 2.4.**1** | Só conserto | Devo atualizar |

O número é uma **promessa**. Uma quebra escondida em `2.4.2` faz as pessoas pararem de confiar e de atualizar.

## O que quebra

A biblioteca `moedas` tinha isto:

```java v1/moedas/Precos.java
package moedas;

public class Precos {
    public static String formatar(int centavos) { return "R$ " + centavos / 100 + "," + String.format("%02d", centavos % 100); }
    public static int somar(int a, int b) { return a + b; }
}
```

Na versão seguinte, alguém troca `int` por `long`, “que aceita mais”, e acrescenta um método:

```java v2/moedas/Precos.java
package moedas;

public class Precos {
    public static String formatar(long centavos) { return "R$ " + centavos / 100 + "," + String.format("%02d", centavos % 100); }
    public static int somar(int a, int b) { return a + b; }
    public static int dobrar(int a) { return a * 2; }
}
```

O programa da cantina foi compilado com a 1 e recebe a 2, sem recompilar. É o que acontece quando uma atualização chega por meio de **outra** biblioteca:

```text saída
total: R$ 12,50
Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.String moedas.Precos.formatar(int)'
```

O código-fonte compilaria com as duas, porque `int` cabe em `long`. Mas o programa **já compilado** procura `formatar(int)`, e ele não existe mais. Isso é quebra de **compatibilidade binária**, e ninguém a vê lendo o código.

O `japicmp` compara os dois arquivos e conta:

```text saída
***! MODIFIED CLASS: PUBLIC moedas.Precos  (not serializable)
	+++  NEW METHOD: PUBLIC(+) STATIC(+) int dobrar(int)
	---! REMOVED METHOD: PUBLIC(-) STATIC(-) java.lang.String formatar(int)
	+++  NEW METHOD: PUBLIC(+) STATIC(+) java.lang.String formatar(long)
```

O `!` marca quebra. A solução era simples: **acrescentar** a versão com `long` e manter a outra. Ponha essa comparação no pipeline.

## O que é público é promessa

- Deixe `public` só o que as pessoas devem usar. O resto, sem modificador ou em um pacote não exportado por [módulos](/conceitos/modulos-do-java)
- Vai tirar um método? Primeiro `@Deprecated(since = "2.4", forRemoval = true)`, dizendo o que usar no lugar. Tire na 3.0
- **Dependências** suas viram problema dos outros. Uma biblioteca com vinte dependências briga com o projeto de todo mundo. Tente zero

## Até o Maven Central

1. Crie a conta no portal do Central e comprove que o **nome** (`groupId`) é seu: um domínio, ou a sua conta do GitHub (`io.github.seunome`)
2. Complete o `pom.xml`: nome, descrição, endereço, licença, autores e o repositório do código
3. Gere três arquivos: o programa, o **código-fonte** e o **Javadoc**
4. **Assine** todos com a sua chave, para provarem que vieram de você
5. Envie, com o plugin `central-publishing-maven-plugin`

O que já está lá **não pode ser apagado nem trocado**. Errou? Publique a próxima.

Dentro da empresa, um repositório próprio (Nexus, Artifactory, GitHub Packages) pede menos, e as mesmas regras de versão valem.

- [ ] Só é público o que eu prometo manter
- [ ] O pipeline compara com a versão anterior
- [ ] Há uma lista do que mudou em cada versão
- [ ] O mínimo de Java exigido está escrito

> [!nao] Para que Java compilar
>
> Uma biblioteca é usada por quem ainda está em versões antigas. Compile com `--release 17`, por exemplo, para funcionar do 17 em diante. Um programa seu pode usar a mais nova.

> [!atencao] `SNAPSHOT` em produção
>
> `2.5-SNAPSHOT` é um rascunho, e o conteúdo muda de um dia para o outro com o mesmo nome. Só use durante o desenvolvimento.
