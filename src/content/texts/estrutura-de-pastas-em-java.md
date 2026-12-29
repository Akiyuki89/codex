> [!definicao]
>
> A **estrutura de pastas** é o lugar combinado de cada tipo de arquivo. Maven e Gradle usam a mesma, e por isso qualquer pessoa se acha em qualquer projeto Java.

> [!analogia] Os corredores do mercado
>
> Você entra em um mercado onde nunca foi e acha o leite. Ninguém ensinou. É que todo mercado põe a geladeira no fundo, a fruta na entrada, o sabão longe da comida. Com projetos Java é parecido. Quem abre o seu projeto pela primeira vez já sabe que o código está em `src/main/java`, porque está **em todos**.

```animacao
corredores-do-mercado-java
```

## O mapa

```arvore
cantina/
  pom.xml                  # a ficha do projeto
  README.md                # o que é e como rodar
  .gitignore
  src/
    main/
      java/                # o código do programa
      resources/           # textos, configurações, imagens
    test/
      java/                # os testes
      resources/           # arquivos que só os testes usam
  target/                  # gerado, pode apagar
```

São duas perguntas para achar o lugar de um arquivo:

1. **Vai para o cliente?** Sim: `main`. Não: `test`
2. **É código Java?** Sim: `java`. Não: `resources`

## Um arquivo em resources

A cantina tem um texto de boas-vindas que não deveria morar no meio do código:

```text src/main/resources/boas-vindas.txt
Bem-vindo à Cantina da Lia!
Hoje tem bolo de cenoura.
```

```java src/main/java/cantina/Cantina.java
package cantina;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

class Cantina {
    void main() throws IOException {
        try (var entrada = Cantina.class.getResourceAsStream("/boas-vindas.txt")) {
            IO.println(new String(entrada.readAllBytes(), StandardCharsets.UTF_8));
        }
    }
}
```

Rodando com `java src/main/java/cantina/Cantina.java`:

```text saída
Bem-vindo à Cantina da Lia!
Hoje tem bolo de cenoura.
```

Rodei usando só o `.jar`. O texto foi **dentro dele**:

```text saída
cantina/
boas-vindas.txt
cantina/Cantina.class
```

`getResourceAsStream` procura no lugar onde estão as classes. A barra no começo quer dizer “da raiz de `resources`”. Não use `Path.of("src/main/resources/...")`: no computador do cliente, a pasta `src` não existe.

## Dentro de java: os pacotes

Aqui a escolha é sua, e há dois jeitos comuns.

**Por tipo de classe:**

```arvore
cantina/
  controladores/   # PedidoControlador, ProdutoControlador
  servicos/        # PedidoServico, ProdutoServico
  repositorios/    # PedidoRepositorio, ProdutoRepositorio
```

**Por assunto:**

```arvore
cantina/
  pedido/          # tudo sobre pedidos
  produto/         # tudo sobre produtos
  pagamento/       # tudo sobre pagamento
```

| | Por tipo | Por assunto |
| --- | --- | --- |
| Mudar uma coisa em “pedido” | Abrir três pastas | Abrir uma |
| Esconder classes internas | Difícil, tudo é `public` | Fácil: sem `public`, só o pacote vê |
| Projeto pequeno | Funciona bem | Funciona bem |
| Projeto grande | Cada pasta com cem arquivos | Cresce em pastas novas |

Prefira **por assunto**. Quem abre a pasta entende do que o sistema trata.

## O que não vai para o Git

```text .gitignore
target/
build/
.idea/
*.iml
*.class
.env
```

Tudo o que a ferramenta recria fica de fora. O `.env`, que costuma ter senhas, também.

- [ ] Abri o projeto e achei o `main` em menos de um minuto
- [ ] `resources` não tem senha
- [ ] Os testes seguem os mesmos pacotes do código

> [!nao] Testes no mesmo pacote
>
> Se `Conta` está em `cantina.pedido`, o `ContaTest` fica em `cantina.pedido` também, só que dentro de `src/test/java`. São pastas diferentes e o **mesmo pacote**. Assim o teste enxerga o que não é público.

> [!atencao] Uma pasta util
>
> `util` vira o quarto da bagunça: cada um joga uma coisa, e ninguém tira. Se um método é sobre preço, ele mora com `preco`.
