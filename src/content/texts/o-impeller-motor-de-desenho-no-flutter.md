> [!definicao]
>
> O **Impeller** é o motor que pinta a tela do Flutter. Ele recebe a lista de ordens que o seu código gerou (um retângulo aqui, um texto ali) e a transforma em comandos para a **GPU**, o chip que acende os pontos. A ideia central dele é **preparar antes**: nada de importante é compilado enquanto a pessoa usa o aplicativo.

> [!analogia] Os temperos picados
>
> Restaurante cheio, sexta à noite. No primeiro, o cozinheiro só descobre que precisa de alho picado **quando o pedido chega**. O primeiro prato de cada tipo demora, e os seguintes saem rápido. No segundo, a equipe chegou às quatro da tarde e deixou cada tempero **picado, em potinhos**. Nenhum prato sofre por ser o primeiro. O cardápio é o mesmo, e o que mudou foi a **hora** do trabalho.

```animacao
temperos-picados-fl
```

## O problema que ele resolve

A GPU não entende “botão com sombra”. Ela executa **shaders**, programinhas que calculam a cor de cada ponto. Alguém precisa escrevê-los e compilá-los para o chip daquele celular.

O motor anterior, o **Skia**, gerava o shader na primeira vez em que uma combinação aparecia: degradê com recorte, sombra com transparência. Compilar levava um tempo maior que o [prazo do quadro](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter). O resultado era conhecido: a animação engasgava **só na primeira vez**, e o defeito sumia quando você ia mostrar para alguém.

O Impeller usa um **conjunto pequeno e fixo** de shaders, compilados quando o próprio Flutter é construído. Nada a preparar durante o uso, e nenhuma primeira vez.

## Um shader, vários celulares

Cada sistema tem a sua língua para falar com a GPU: **Metal** nos aparelhos da Apple, **Vulkan** no Android mais novo, **OpenGL** nos mais antigos. O Flutter traz um compilador, o `impellerc`, que traduz para todas de uma vez, no seu computador. Passamos por ele o [shader de papel](/conceitos/shaders-no-flutter) do Sebinho:

| Para onde | Arquivo pronto |
| --- | --- |
| Metal (iPhone e Mac) | 1.088 bytes |
| Vulkan (Android) | 1.696 bytes |
| OpenGL ES 2 | 800 bytes |
| OpenGL ES 3 | 824 bytes |
| SkSL (motor antigo, usado na web) | 1.240 bytes |

O arquivo de origem é um só. O `flutter build` faz essa tradução sozinho para cada shader seu, e um erro de sintaxe aparece **na compilação**, e não no celular da pessoa.

## Onde ele roda

| Plataforma | Motor |
| --- | --- |
| iPhone e iPad | Impeller, sem outra opção |
| Android 10 ou mais novo (API 29) | Impeller, sobre Vulkan |
| Android mais antigo, ou sem Vulkan confiável | Cai sozinho para o OpenGL |
| Windows, Mac e Linux | Impeller, padrão desde o Flutter 3.47 |
| Web | Skia, dentro do navegador |

Você não escreve nada para essa troca acontecer. Alguns chips têm defeito no Vulkan, e o Flutter mantém uma lista deles: nesses, usa o OpenGL de saída. Para o seu código, a diferença é invisível. Para as suas **medidas**, não é. Um celular sem Vulkan pinta por outro caminho, e vale ter um desses na bancada.

## O que ele não resolve

O Impeller tirou de cena o engasgo de compilação. O resto do trabalho continua sendo trabalho:

- Um desfoque na tela toda ainda custa caro. Uma [camada extra](/conceitos/opacidade-recortes-e-camadas-caras-no-flutter) por item de lista, também.
- Se a **thread de UI** está lenta, o motor não tem nada com isso. Ele só começa quando as ordens chegam.
- Uma foto de 12 megapixels ocupa a mesma memória, e precisa ser [reduzida](/conceitos/imagens-no-tamanho-certo-no-flutter).

Tutoriais antigos falam em “aquecer shaders”, com `--cache-sksl` e `--bundle-sksl-path`. Era o remédio para o Skia. Com o Impeller, ignore.

## Desligar para comparar

Apareceu uma sombra estranha, um texto borrado, uma cor errada. Para saber se é do motor, rode sem ele, no Android ou no computador:

```bash
flutter run --no-enable-impeller
```

Sumiu o defeito? Então ele é do Impeller. Dá para publicar com o motor antigo no Android, por esta linha dentro de `<application>`:

```xml android/app/src/main/AndroidManifest.xml
<meta-data
    android:name="io.flutter.embedding.android.EnableImpeller"
    android:value="false" />
```

Encare como um curativo com data para sair. No computador, a documentação já avisa que a opção de desligar será removida. O caminho é relatar o problema no GitHub do Flutter, com o modelo do aparelho e um exemplo pequeno.

## Os seus próprios shaders

O shader que **você** escreve também vai compilado no pacote, e precisa ser **carregado** antes do uso. Carregar na hora em que a animação começa recria o velho engasgo com as próprias mãos. Peça o `FragmentProgram` na abertura da tela, guarde-o e deixe um plano simples enquanto ele não chega, como em [shaders no Flutter](/conceitos/shaders-no-flutter).

> [!sim] Teste as duas pontas do Android
>
> Um aparelho com Vulkan e um que caia no OpenGL. São dois caminhos de pintura, e um efeito pode ficar bonito em um e lento no outro.

> [!nao] Culpar o motor primeiro
>
> Na maior parte das vezes, o quadro perdido nasceu no Dart. A [linha do tempo](/conceitos/linha-do-tempo-e-quadros-perdidos-no-flutter) diz qual das duas threads atrasou antes de você mexer em qualquer coisa.

> [!atencao] As imagens de referência mudam com o motor
>
> O serrilhado das curvas e o borrão das sombras não são idênticos, ponto a ponto, entre um motor e outro. Se você compara a tela com uma foto guardada, gere as fotos sempre no mesmo ambiente. Está em [golden tests](/conceitos/golden-tests-no-flutter).
