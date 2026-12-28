> [!definicao]
>
> **`Text`** escreve palavras. **`Image`** mostra uma figura, como a capa do livro. **`Icon`** mostra um símbolo pequeno, de uma cor só, como uma lupa ou uma estrela. Quase tudo o que a pessoa **enxerga** em um aplicativo é uma dessas três.

> [!analogia] A embalagem de bolacha
>
> Olhe um pacote no mercado. O **nome**, em letras grandes, e os ingredientes, em letras miúdas. A **foto** da bolacha, que abre o apetite. E os **símbolos**: a setinha da reciclagem, o copinho, o “abra aqui”. Cada um diz algo que os outros diriam pior. Foto no lugar do “abra aqui” confunde. Texto no lugar da foto dá sono.

```animacao
embalagem-de-bolacha-fl
```

## Text: a palavra

```dart texto.dart
import 'package:material_ui/material_ui.dart';

class Cabecalho extends StatelessWidget {
  const Cabecalho({super.key});

  @override
  Widget build(BuildContext context) {
    final letras = Theme.of(context).textTheme;
    return Column(
      children: [
        Text('Memórias Póstumas de Brás Cubas', style: letras.headlineSmall),
        Text(
          'Ao verme que primeiro roeu as frias carnes do meu cadáver...',
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: letras.bodyMedium?.copyWith(fontStyle: FontStyle.italic),
        ),
      ],
    );
  }
}
```

- **`style`**: peça um tamanho **do tema** (`headlineSmall`, `bodyMedium`) em vez de um número solto. Se a letra do aplicativo mudar, muda em todo lugar. O `copyWith` ajusta só o que é diferente.
- **`maxLines`** e **`overflow`**: até uma linha, e reticências no que sobrar.

Texto com duas aparências na mesma frase é o `Text.rich`, com pedaços chamados `TextSpan`:

```dart
import 'package:material_ui/material_ui.dart';

const aviso = Text.rich(
  TextSpan(
    text: 'Devolver até ',
    children: [
      TextSpan(text: 'sexta', style: TextStyle(fontWeight: FontWeight.bold)),
      TextSpan(text: '.'),
    ],
  ),
);
```

Não monte isso com três `Text` em uma linha: em tela estreita, a frase não quebraria direito.

## Image: a figura

O nome depois do ponto diz **de onde** ela vem:

| Escreva | Origem |
| --- | --- |
| `Image.asset('assets/capas/iracema.png')` | Dentro do aplicativo. Precisa estar no [pubspec](/conceitos/fontes-imagens-e-recursos-no-flutter) |
| `Image.network('https://...')` | [Da internet](/conceitos/icones-e-imagens-da-rede-no-flutter) |
| `Image.file(arquivo)` | Do aparelho, como uma foto tirada agora |
| `Image.memory(bytes)` | Da memória, como algo gerado pelo código |

Diga sempre o **tamanho** que ela deve ocupar, com `width` e `height`. E, como a figura raramente tem a proporção do espaço, diga o **encaixe**:

```dart
import 'package:material_ui/material_ui.dart';

final capa = Image.asset(
  'assets/capas/iracema.png',
  width: 120,
  height: 120,
  fit: BoxFit.cover,
  semanticLabel: 'Capa de Iracema',
);
```

Uma capa de 200 por 300 em um espaço quadrado de 120:

```text A conta que o Flutter faz
contain  usa 200x300 da figura e ocupa 80x120
cover    usa 200x200 da figura e ocupa 120x120
fill     usa 200x300 da figura e ocupa 120x120
```

- **`contain`**: cabe inteira, e sobra espaço dos lados.
- **`cover`**: preenche tudo, e corta o que passar. É o comum em capas e fotos de perfil.
- **`fill`**: estica até caber. A proporção se perde, e o rosto do autor fica largo.

O **`semanticLabel`** é o que o leitor de tela fala para quem não enxerga. Figura decorativa recebe `excludeFromSemantics: true`, e ele a ignora.

## Icon: o símbolo

```dart
import 'package:material_ui/material_ui.dart';

const favorito = Icon(
  Icons.favorite,
  size: 20,
  color: Colors.red,
  semanticLabel: 'Favorito',
);
```

O ícone é uma **letra** de uma fonte em que cada caractere é um desenho. Por isso cresce sem borrar, aceita qualquer cor e só tem uma. Sem `size` e `color`, ele herda do que está em volta. Dentro de um botão, fica da cor do botão.

`Icons` traz milhares deles. No aplicativo da loja, vão só os que você usou: a ferramenta retira os demais. Para o seu próprio desenho, veja [SVG e ícones próprios](/conceitos/svg-e-icones-proprios-no-flutter).

## Letra maior no celular da pessoa

Muita gente aumenta a letra nas configurações do sistema. O `Text` obedece sozinho. Se você prendeu o texto em uma altura fixa, ele não cabe mais. Deixe a altura livre, ou limite as linhas com `maxLines`. A prova está em [tamanho de fonte e contraste](/conceitos/tamanho-de-fonte-e-contraste-no-flutter).

> [!sim] Símbolo com palavra
>
> Lupa e lixeira todo mundo entende. “Reservar” e “renovar” não têm desenho universal. Na dúvida, ícone **e** texto.

> [!nao] Texto dentro da imagem
>
> Não aumenta, não traduz, e o leitor de tela não lê. Ponha a figura embaixo e um `Text` por cima, com um [`Stack`](/conceitos/stack-e-positioned-no-flutter).

> [!atencao] Letras vermelhas com risco amarelo
>
> Se um `Text` aparecer assim, não é a sua cor. É o aviso do Flutter de que falta um `Scaffold` ou um `Material` em volta, de onde viria o estilo normal. Acontece em tela nova, montada só com `Center` e `Text`.
