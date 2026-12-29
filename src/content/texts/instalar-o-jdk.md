> [!definicao]
>
> **Instalar o JDK** é colocar no seu computador o conjunto que cria e executa programas Java. No fim, dois comandos precisam responder com o número da versão.

> [!analogia] A geladeira nova
>
> A geladeira chega. Você tira da caixa, põe **no lugar**, liga na **tomada** e abre a porta para ver se a **luz acende**. Não precisa entender de motor. Se a luz não acendeu, quase sempre é a tomada. Aqui é igual: baixar, instalar, avisar o sistema onde está e **ver se acende**.

```animacao
geladeira-nova-java
```

## Antes: o que é o terminal?

O **terminal** é uma janela em que você **digita** ordens, em vez de clicar. Parece tela de filme e assusta no começo. Você vai usar três ou quatro comandos, só isso.

| Sistema | Como abrir |
| --- | --- |
| **Windows** | Tecla Windows, digite `terminal`, Enter |
| **macOS** | Command e espaço, digite `terminal`, Enter |
| **Linux** | Ctrl, Alt e T, na maioria |

Você digita uma linha, aperta **Enter**, e ele responde.

## Windows

1. Entre em [adoptium.net](https://adoptium.net/) e baixe o **JDK 25**, arquivo `.msi`
2. Abra o arquivo e avance
3. Na lista de recursos, ligue **Set JAVA_HOME variable**
4. Conclua

Prefere digitar? No terminal, este comando faz o mesmo:

```bash
winget install EclipseAdoptium.Temurin.25.JDK
```

## macOS

Se você usa o [Homebrew](https://brew.sh/), que instala programas por comando:

```bash
brew install --cask temurin@25
```

Sem ele, baixe o `.pkg` em adoptium.net, abra e avance.

## Linux (Ubuntu e Debian)

```bash
sudo apt update
sudo apt install openjdk-25-jdk
```

`sudo` pede a sua senha, porque instalar mexe no sistema. Ao digitar a senha, **nada aparece na tela**. É assim mesmo: digite e aperte Enter.

## A luz acendeu?

**Feche o terminal e abra outro.** Ele só enxerga a novidade ao abrir. Depois:

```bash
java --version
javac --version
```

```text saída
openjdk 25.0.5.1 2026-11-17 LTS
javac 25.0.5.1
```

Apareceu **25** nos dois? Pronto. Os números depois do ponto podem ser outros.

## Se não acendeu

| Mensagem | O que aconteceu | O que fazer |
| --- | --- | --- |
| “java não é reconhecido” ou “command not found” | O sistema não sabe onde está | Abrir outro terminal. Se continuar, reinstalar marcando `PATH` |
| `java` responde e `javac` não | Só veio a parte de executar | Instalar o **JDK** |
| Aparece um 8 ou 11 | Há outro Java na frente | Ver abaixo |

**PATH** é a lista de pastas em que o sistema procura quando você digita um comando. **JAVA_HOME** é uma anotação que diz onde o JDK mora. Outras ferramentas leem essa anotação.

Para ver qual Java está respondendo, use `where java` no Windows ou `which java` nos outros. Ele mostra a pasta.

- [ ] Instalei o JDK 25
- [ ] Abri um terminal **novo**
- [ ] `java --version` e `javac --version` mostram 25

> [!nao] Instalar cinco versões “para garantir”
>
> O computador se confunde sobre qual usar, e você também. Comece com uma. Quando precisar de duas, o [SDKMAN](/conceitos/varias-versoes-do-java-com-sdkman) organiza.

> [!atencao] O que testei aqui
>
> Rodei tudo no Linux, em um contêiner com o Temurin 25. Os passos de Windows e macOS vêm da documentação das ferramentas.
