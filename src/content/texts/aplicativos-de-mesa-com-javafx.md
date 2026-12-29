> [!definicao]
>
> O **JavaFX** é a biblioteca de telas para aplicativos Java de computador. Não vem no JDK: é um projeto à parte (OpenJFX), acrescentado como dependência.

> [!analogia] O teatro de bonecos
>
> Há um **palco**, a caixa de madeira com a cortina. No palco, monta-se uma **cena**: o quarto, a rua. Na cena, ficam os bonecos e os móveis, uns dentro dos outros. Trocar de lugar na história é trocar a cena, e não o teatro. E alguns bonecos estão ligados por um **fio**: um levanta o braço, e o outro levanta junto, sem ninguém mandar.

```animacao
teatro-de-bonecos-java
```

## O caixa da cantina

```java src/Caixa.java
import javafx.application.Application;
import javafx.beans.binding.Bindings;
import javafx.beans.property.*;
import javafx.geometry.Insets;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.Stage;

public class Caixa extends Application {
    private final IntegerProperty total = new SimpleIntegerProperty(0);

    @Override
    public void start(Stage palco) {
        var visor = new Label();
        visor.setId("visor");
        visor.textProperty().bind(Bindings.createStringBinding(
            () -> "Total: R$ %d,%02d".formatted(total.get() / 100, total.get() % 100), total));

        var bolo = new Button("Bolo");
        bolo.setOnAction(e -> total.set(total.get() + 1250));
        var suco = new Button("Suco");
        suco.setOnAction(e -> total.set(total.get() + 800));

        var fechar = new Button("Fechar pedido");
        fechar.disableProperty().bind(total.isEqualTo(0));        // só acende se houver algo
        fechar.setOnAction(e -> total.set(0));

        var coluna = new VBox(12, visor, new HBox(8, bolo, suco), fechar);
        coluna.setPadding(new Insets(20));

        palco.setTitle("Cantina da Lia");
        palco.setScene(new Scene(coluna, 280, 150));
        palco.show();
    }

    public static void main(String[] args) { launch(args); }
}
```

As peças do teatro:

```arvore
Stage (a janela)
└── Scene (o conteúdo)
    └── VBox (empilha)
        ├── Label (“Total”)
        ├── HBox (lado a lado)
        │   ├── Button (Bolo)
        │   └── Button (Suco)
        └── Button (Fechar pedido)
```

Apertando os botões por um programa de teste, em uma máquina **sem monitor** (o JavaFX aceita, no modo `Headless`):

```text saída
ao abrir: Total: R$ 0,00 fechar apagado
bolo e suco: Total: R$ 20,50 fechar aceso
fechar pedido: Total: R$ 0,00 fechar apagado
```

## O fio entre os bonecos

Olhe de novo o código dos botões. Eles só mudam o `total`. Ninguém manda o texto se atualizar, nem o botão acender. O **bind** ligou os três:

**Um valor, dois reflexos**

```fluxo
o botão muda o total
o texto muda sozinho
“Fechar pedido” acende sozinho
```

Sem isso, cada botão precisaria lembrar de atualizar tudo, e um deles esqueceria.

## A thread da tela

Só **uma** thread desenha a janela. Se você a segura com uma consulta de três segundos, a janela congela, e o sistema oferece “fechar o programa”. O demorado vai para outra, e a volta é avisada:

```java
Thread.startVirtualThread(() -> {
    var vendas = servico.vendasDoDia();                // demora
    Platform.runLater(() -> tabela.getItems().setAll(vendas));   // volta para a tela
});
```

Mexer em um botão de fora dela dá erro: `Not on FX application thread`.

## Maior que um arquivo

- **FXML** descreve a tela em XML, separada do código. O Scene Builder a desenha arrastando
- **CSS** cuida das cores e dos tamanhos, com regras parecidas com as da web
- Separe a tela da regra: o controlador chama o [caso de uso](/conceitos/casos-de-uso-em-java), e nada além disso

Para entregar, o `jpackage` cria um instalador do Windows, do macOS ou do Linux, com o Java dentro. Quem instala não percebe que é Java.

## Ainda se usa?

Menos que a web. Mas faz sentido quando o programa precisa funcionar **sem internet**, falar com aparelhos (balança, impressora, leitor), ou desenhar muita coisa com rapidez. Há muitos sistemas de caixa, hospitais e laboratórios assim, e muitos ainda em **Swing**, a biblioteca anterior, que vem no JDK.

- [ ] Nada demorado roda na thread da tela
- [ ] Os valores que se repetem estão ligados por `bind`
- [ ] A regra do negócio não está no botão
- [ ] Testei o instalador em uma máquina limpa

> [!nao] A versão
>
> O JavaFX tem o seu próprio número, próximo ao do Java. Use uma versão que aceite o seu JDK, e uma LTS se o programa vai durar.

> [!atencao] A web em uma janela
>
> Se o aplicativo é só um site dentro de uma moldura, faça o site. O JavaFX compensa quando você precisa do **computador** da pessoa.
