> [!definicao]
>
> **Build** (diga “bild”) é o caminho do código que você escreveu até um programa pronto para usar. A **ferramenta de build** percorre esse caminho sozinha: busca as bibliotecas, compila, testa e empacota.

> [!analogia] A barraca da festa junina
>
> Todo ano a escola monta a mesma barraca. Se cada um faz de cabeça, alguém esquece a lona, outro traz o milho errado. Aí a Bia escreve uma **lista** e contrata um **ajudante** que sabe segui-la: compra, monta, confere e abre. No ano seguinte, basta dizer “monta”. A ferramenta de build é esse ajudante. A lista é um arquivo do seu projeto.

```animacao
barraca-junina-java
```

## Por que agora

Até aqui, cada exemplo cabia em um arquivo, e `java Arquivo.java` resolvia. Um programa de trabalho tem **dezenas ou centenas** de arquivos, e usa código pronto de outras pessoas, que chamamos de **bibliotecas** ou **dependências**.

O jeito de escrever também muda um pouco. Em um projeto, cada arquivo começa dizendo o seu **pacote**, e o `main` mora dentro de uma classe com nome:

```java src/cantina/Conta.java
package cantina;

class Conta {
    static int total(int preco, int quantidade) {
        return preco * quantidade;
    }
}
```

```java src/cantina/Cantina.java
package cantina;

class Cantina {
    void main() {
        IO.println("Total: " + Conta.total(5, 3));
    }
}
```

## O caminho à mão

São três passos. Repare em cada um:

```bash
javac -d saida src/cantina/*.java
jar --create --file cantina.jar --main-class cantina.Cantina -C saida .
java -jar cantina.jar
```

```text saída
Total: 15
```

1. `javac` **compila**: lê os `.java` e grava os `.class` na pasta `saida`
2. `jar` **empacota**: junta os `.class` em um arquivo só, `cantina.jar`
3. `java -jar` **roda** o pacote

O `.jar` é parecido com um arquivo zip. Dá para olhar dentro:

```text saída
META-INF/
META-INF/MANIFEST.MF
cantina/
cantina/Cantina.class
cantina/Conta.class
```

Funcionou, e com dois arquivos parece fácil. Agora some:

- Uma biblioteca, que precisa de outras três, que precisam de outras cinco. Você procura e baixa **todas**, nas versões certas
- Testes, que devem rodar antes de empacotar
- Um colega com outro sistema, em que o seu script não funciona

## O caminho com a ferramenta

Com o Maven, por exemplo, tudo isso vira:

```bash
mvn package
```

A ferramenta lê um arquivo de configuração, que fica **junto do código**, e faz o resto:

**Um build**

```fluxo
baixar as bibliotecas -> compilar -> testar -> empacotar
```

| Tarefa | À mão | Com a ferramenta |
| --- | --- | --- |
| Bibliotecas | Baixar uma a uma | Escrever o nome e a versão |
| Compilar | Listar pastas e arquivos | Já sabe onde estão |
| Testar | Lembrar de rodar | Roda sempre, antes do pacote |
| Outro computador | Refazer tudo | O mesmo comando |

O nome técnico da última linha é **build reproduzível**: quem baixar o projeto chega ao mesmo resultado. É também o que permite a um servidor montar o programa sozinho a cada mudança.

## Uma palavra que aparece em todo erro

**Classpath** é a lista de lugares em que o Java procura classes. Se a biblioteca não está nessa lista, você vê `package ... does not exist` ao compilar, ou `ClassNotFoundException` ao rodar. A ferramenta monta essa lista para você. Quando o erro aparecer, a pergunta é: “eu declarei essa dependência?”.

- [ ] O projeto tem um arquivo de build guardado junto do código
- [ ] Qualquer pessoa monta tudo com um comando
- [ ] Nenhuma biblioteca foi copiada à mão para dentro do projeto

> [!nao] O botão da IDE não basta
>
> A IDE também compila, só que com as configurações **do seu computador**. O servidor não tem a sua IDE. Se funciona no botão e falha no comando, vale o comando.

> [!atencao] Guardar o resultado no Git
>
> As pastas `saida`, `target` e `build` são geradas. Guardá-las só cria conflito. Coloque no `.gitignore` e deixe a ferramenta recriar.
