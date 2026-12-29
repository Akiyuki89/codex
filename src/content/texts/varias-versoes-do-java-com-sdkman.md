> [!definicao]
>
> O **SDKMAN** é um programa gratuito que instala e troca versões do Java, e de ferramentas parecidas, por comandos curtos. Funciona no Linux, no macOS e no Windows por meio do WSL.

> [!analogia] Os cartuchos do videogame
>
> O videogame é um só. Os jogos ficam em **cartuchos**, enfileirados na estante. Quer o de corrida? Encaixa. Quer o de futebol? Tira um, põe outro. Nenhum estraga o outro, e a estante continua arrumada. O SDKMAN é a **estante**, e cada versão do Java é um cartucho.

```animacao
cartuchos-do-videogame-java
```

## Quando isso faz falta

Segunda-feira, você mexe no sistema antigo do trabalho, em Java **17**. À noite, estuda com o **25**. Sem ajuda, seria instalar, desinstalar, mudar configuração. Com ajuda, é uma linha.

**Só tem um projeto?** Então pode voltar aqui quando precisar.

## Instalar

O [site do SDKMAN](https://sdkman.io/) mostra o comando:

```bash
curl -s "https://get.sdkman.io" | bash
```

Isso baixa um roteiro da internet e o executa. É prático, e pede confiança em quem escreveu. Quem quiser pode baixar o arquivo, **ler** e só então rodar. Depois, abra um terminal novo.

## Os comandos do dia a dia

```bash
sdk list java              # mostra o que existe
sdk install java 25-tem    # instala; "tem" é Temurin
sdk install java 17-tem
sdk use java 17-tem        # troca só neste terminal
sdk default java 25-tem    # vira a padrão
sdk current java           # qual está ativa?
```

O número completo muda a cada correção, como `25.0.5-tem`. Copie o que aparecer na lista.

| Comando | Vale até |
| --- | --- |
| `sdk use` | Fechar o terminal |
| `sdk default` | Você mudar de novo |

## Anotar a versão no projeto

Para não depender da memória, coloque na pasta do projeto um arquivo chamado `.sdkmanrc`:

```properties .sdkmanrc
java=25.0.5-tem
```

Quem entrar na pasta roda `sdk env`, e a versão certa entra em uso. Assim a equipe inteira usa a mesma, e some o “na minha máquina funciona”.

## A troca, por dentro

Não há mágica. Trocar de Java é mudar **qual pasta** o terminal procura primeiro:

**O que o comando faz**

```fluxo
Existe uma pasta por versão
JAVA_HOME aponta para uma delas
O PATH olha essa pasta primeiro
Trocar é apontar para outra
```

## E no Windows?

Fora do WSL, instale as versões pelo instalador normal e escolha a do projeto **no editor**. O IntelliJ e o VS Code deixam selecionar o JDK de cada projeto, e o próprio IntelliJ consegue baixar.

- [ ] Sei a diferença entre `use` e `default`
- [ ] O projeto tem a versão anotada em um arquivo
- [ ] Confiro com `java --version` depois de trocar

> [!nao] Trocar a versão para “ver se resolve”
>
> Se o projeto pede a 17, rodá-lo com a 25 pode criar um problema novo. Descubra primeiro o que ele pede.

> [!atencao] Não instalei o SDKMAN aqui
>
> Os exemplos desta trilha rodam em contêiner, com uma versão fixa. Os comandos acima vêm da documentação oficial.
