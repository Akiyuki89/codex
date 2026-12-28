> [!definicao]
>
> Uma **imagem da rede** é uma figura que está em um servidor e chega pela internet. Ela tem três momentos: **esperando**, **chegou** e **não veio**. Uma tela bem feita tem uma aparência para cada um, e o ícone costuma ajudar em dois deles.

> [!analogia] A estante esperando a televisão
>
> Você comprou a televisão pela internet. A estante já está montada, com o **vão do tamanho certo**. Enquanto ela não chega, fica um vaso no lugar. Se a loja cancelar, o vaso continua lá, e a sala não fica torta. Agora imagine montar a estante só quando a televisão chegar: tudo o que está em cima teria de sair da frente.

```animacao
estante-esperando-a-tv-fl
```

## O mínimo, e o que falta nele

```dart
Image.network('https://sebinho.exemplo/capas/iracema.jpg')
```

Funciona, com três buracos: não reserva espaço, não mostra que está esperando e, se der erro, deixa um vazio.

```dart capa.dart
import 'package:material_ui/material_ui.dart';

class CapaDoLivro extends StatelessWidget {
  const CapaDoLivro({super.key, required this.endereco, required this.titulo});

  final String endereco;
  final String titulo;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 80,
      height: 120,
      child: Image.network(
        endereco,
        fit: BoxFit.cover,
        cacheWidth: (80 * MediaQuery.devicePixelRatioOf(context)).round(),
        semanticLabel: 'Capa de $titulo',
        loadingBuilder: (context, figura, progresso) =>
            progresso == null ? figura : const _Lugar(Icons.hourglass_empty),
        errorBuilder: (context, erro, pilha) => const _Lugar(Icons.menu_book),
      ),
    );
  }
}

class _Lugar extends StatelessWidget {
  const _Lugar(this.icone);

  final IconData icone;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: Theme.of(context).colorScheme.surfaceContainerHighest,
      child: Center(child: Icon(icone)),
    );
  }
}
```

- **`SizedBox`**: o vão na estante. A figura chega e nada se mexe.
- **`loadingBuilder`**: enquanto baixa, `progresso` diz quantos bytes vieram. Quando acaba, é `null`, e você devolve a figura.
- **`errorBuilder`**: endereço errado, sem sinal, arquivo que não é imagem. Entra um livro genérico.

Sem o vão, a figura ocupa **zero** antes de chegar e empurra tudo quando chega. Medimos as duas em um teste em que a rede sempre falha:

```text
Só Image.network, na espera: 0 x 0
CapaDoLivro, na espera:      80 x 120
CapaDoLivro, depois do erro: 80 x 120, com o ícone do livro
```

## O peso invisível

Um arquivo de 300 KB não ocupa 300 KB na memória. Para ser desenhada, a figura é **aberta**, e cada ponto gasta 4 bytes, seja qual for o arquivo:

```dart main.dart
String megas(int largura, int altura) =>
    '${(largura * altura * 4 / (1024 * 1024)).toStringAsFixed(1)} MB';

print('Foto de 3000 x 4000: ${megas(3000, 4000)}');
print('Aberta em 240 x 360: ${megas(240, 360)}');
```

```text
Foto de 3000 x 4000: 45.8 MB
Aberta em 240 x 360: 0.3 MB
```

Vinte capas dessas em uma lista, e o celular pede socorro. O **`cacheWidth`** manda abrir já reduzida, na largura de que você precisa. A conta multiplica pela **densidade** da tela: um espaço de 80 pixels lógicos em um celular de densidade 3 usa 240 pontos de verdade.

Informe só a largura **ou** a altura, e a proporção se mantém. O capítulo inteiro está em [imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-no-flutter).

## Ela baixa de novo?

O Flutter guarda as figuras abertas **na memória**: até 1.000 delas ou 100 MB, o que vier primeiro. Fechou o aplicativo, perdeu tudo. Para guardar no aparelho e abrir sem internet, o caminho comum é o pacote [`cached_network_image`](/conceitos/cache-de-rede-e-de-imagens-no-flutter).

Atenção à troca de foto: se o servidor puser outra figura no **mesmo endereço**, o aplicativo mostra a antiga. Peça ao servidor que mude o endereço a cada versão da foto.

## Foto de perfil, com plano B

```dart
import 'package:material_ui/material_ui.dart';

class FotoDoLeitor extends StatelessWidget {
  const FotoDoLeitor({super.key, required this.nome, this.endereco});

  final String nome;
  final String? endereco;

  @override
  Widget build(BuildContext context) {
    return CircleAvatar(
      foregroundImage: endereco == null ? null : NetworkImage(endereco!),
      child: Text(nome.isEmpty ? '?' : nome.characters.first),
    );
  }
}
```

A inicial está sempre lá, por baixo. A foto, quando chega, cobre a letra. Se não vier, ninguém percebe que faltou algo.

## Escolher o ícone certo

O mesmo desenho existe em estilos: `Icons.star`, `Icons.star_border`, `Icons.star_rounded`, `Icons.star_sharp`. Escolha **um** estilo para o aplicativo todo. A troca de contorno para cheio, no mesmo símbolo, já diz “ligado”.

## Funcionou aqui e sumiu na loja

No Android, a internet é uma permissão. O projeto criado pelo Flutter já a pede nas versões de **desenvolvimento**, porque o hot reload precisa dela. Na versão da loja, quem pede é você, em `android/app/src/main/AndroidManifest.xml`:

```html android/app/src/main/AndroidManifest.xml
<uses-permission android:name="android.permission.INTERNET"/>
```

É por isso que tudo aparece no seu computador, e o primeiro leitor reclama de capas quebradas.

> [!sim] Espaço, espera e falha em uma peça só
>
> Escreva a `CapaDoLivro` uma vez e use em todo lugar. Quando mudar o plano B, muda em uma linha.

> [!nao] Rodinha girando em cada capa
>
> Vinte rodinhas em uma lista cansam e dizem que está lento. Um fundo neutro no lugar da figura é mais calmo.

> [!atencao] Na web, o servidor precisa autorizar
>
> O navegador só deixa o Flutter ler figuras de outro endereço se aquele servidor permitir, com uma regra chamada CORS. A mesma linha que funciona no celular pode falhar na versão web, e a correção é no servidor, e não no seu código.
