> [!definicao]
>
> O **editor** é o programa em que você escreve o código. Ele pinta as palavras, completa nomes e sublinha erros enquanto você digita. Ele **não** é o C#: quem traduz e executa é o SDK, que você já instalou.

> [!analogia] Qual ferro comprar?
>
> Há o ferro **comum**, leve, que vai em qualquer mala. Há a **estação a vapor**, pesada, com um botão para cada tecido. E há a prensa de **outra marca**, também completa, que funciona em qualquer tomada. A camisa sai passada com os três. A diferença está no peso, no preço e no quanto cada um adivinha do seu trabalho.

```animacao
qual-ferro-comprar-cs
```

## Os três, lado a lado

| | VS Code | Visual Studio | Rider |
| --- | --- | --- | --- |
| Quem faz | Microsoft | Microsoft | JetBrains |
| Sistemas | Windows, Linux, macOS | Só Windows | Windows, Linux, macOS |
| Peso | Leve | Pesado | Médio para pesado |
| C# já vem pronto | Não, por extensão | Sim | Sim |
| Uso pessoal | Gratuito | Community, gratuito | Gratuito se não for comercial |
| Uso em empresa | Veja a licença da extensão | Pago a partir de certo tamanho | Pago |

As regras de preço são das páginas oficiais, consultadas em janeiro de 2027, e mudam. Em uma empresa, confira antes.

O **Visual Studio** e o **Visual Studio Code** têm nomes quase iguais e são programas diferentes. O primeiro é a estação a vapor. O segundo é o ferro leve.

## Por qual começar

```ramos
Como é o seu computador?
Linux, macOS ou pouca memória -> VS Code
Windows com folga de disco e memória -> Visual Studio ou VS Code
Já uso outros programas da JetBrains -> Rider
Não sei -> VS Code, e troque depois se quiser
```

Trocar depois não custa nada. O código é **texto**, e os três abrem os mesmos arquivos.

## Preparar o VS Code

**Cinco minutos**

```fluxo
Instale o VS Code | Em code.visualstudio.com
Abra a aba Extensões | Ctrl + Shift + X
Procure C# Dev Kit | O autor é a Microsoft
Instale e aceite | Ele traz junto a extensão C#
Abra uma pasta | Arquivo, Abrir pasta
```

Use sempre **Abrir pasta**, e não "Abrir arquivo". Com a pasta, o editor enxerga o conjunto e completa os nomes direito.

O C# Dev Kit segue as mesmas regras de licença do Visual Studio Community: livre para pessoas, estudo e código aberto, com limites para empresas maiores. A extensão **C#**, sozinha, é mais básica e não tem essa trava.

## O que o editor faz por você

Crie um arquivo `pedido.cs` com esta linha e pare depois do ponto:

```text
Console.
```

O editor abre uma lista com o que vem depois. Isso se chama **autocompletar** (*IntelliSense*, na Microsoft). Estes são os recursos que mais ajudam quem começa:

| Recurso | Como se usa no VS Code |
| --- | --- |
| Completar nomes | Ctrl + Espaço |
| Ver o que algo é | Pare o mouse em cima |
| Ir até onde foi criado | F12 |
| Trocar um nome em todo lugar | F2 |
| Sugestão de conserto | Ctrl + ponto |
| Arrumar os espaços | Shift + Alt + F |
| Abrir o terminal | Ctrl + crase |

## O terminal dentro do editor

Os três têm um terminal embutido. Nele valem os mesmos comandos de fora:

```csharp pedido.cs
Console.WriteLine("Pedido anotado.");
```

```bash
dotnet run pedido.cs
```

```text saída
Pedido anotado.
```

Esta trilha mostra sempre os **comandos**, e não os botões. Botões mudam de lugar a cada versão. Os comandos funcionam igual nos três editores e também no servidor, onde não há editor nenhum.

> [!nao] E o Bloco de Notas?
>
> Funciona: C# é texto puro. Você só perde o sublinhado vermelho, que avisa do erro antes de rodar. Para quem está aprendendo, esse aviso vale muito.

> [!atencao] Programar com IA desde o primeiro dia
>
> Os três editores oferecem assistentes que escrevem o código. Para aprender, desligue a sugestão automática nos primeiros módulos e use o assistente para **explicar** erros. Aceitar código que você não sabe ler é passar roupa de olhos fechados.
