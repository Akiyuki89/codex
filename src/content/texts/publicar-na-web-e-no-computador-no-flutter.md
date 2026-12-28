> [!definicao]
>
> **Publicar na web** é pôr uma pasta de arquivos em um servidor. **Publicar no computador** é entregar um **instalador**, por uma loja ou pelo seu site. O código é o mesmo. O que muda é o caminho até a pessoa e, principalmente, o caminho da **segunda** versão.

> [!analogia] O cartaz e o panfleto
>
> O **cartaz** no mural da praça é um só. Trocou o cartaz, todo mundo que passar vê o novo. Mas quem está na frente dele no meio da troca vê metade de um e metade de outro. O **panfleto** é diferente: cada um leva o seu para casa. Imprimiu com o preço errado? O de ontem continua na geladeira da vizinha.

```animacao
cartaz-e-panfleto-fl
```

## Web: a pasta

```bash
flutter build web --web-content-hash
```

A pasta `build/web` é o site inteiro. Qualquer serviço que entregue arquivos serve: Firebase Hosting, Cloudflare Pages, Netlify, GitHub Pages, o seu Nginx. Os cuidados com endereço e com o erro ao recarregar estão em [Endereços e SEO](/conceitos/enderecos-e-seo-na-web-no-flutter).

### O cache, inimigo e amigo

O navegador guarda arquivos para não baixá-los de novo. Se `main.dart.js` mudou por dentro e continua com o mesmo nome, há quem fique com o **antigo** por dias. É a queixa clássica: "publiquei, e para o cliente não mudou".

A opção `--web-content-hash`, que chegou no Flutter 3.50, resolve pela raiz. Ela põe no nome um resumo do conteúdo. Compilamos um aplicativo de teste:

```text Alguns arquivos de build/web
index.html
flutter_bootstrap.js
version.json
main.dart.f8231e7b.js
assets/AssetManifest.6f58390e.bin
assets/fonts/MaterialIcons-Regular.ab69540a.otf
```

Mudou uma vírgula, muda o nome. Agora existem dois tipos de arquivo, com ordens **opostas**:

| Arquivos | Ordem ao navegador | `Cache-Control` |
| --- | --- | --- |
| Com o resumo no nome | guarde por um ano, nunca pergunte | `public, max-age=31536000, immutable` |
| `index.html`, `flutter_bootstrap.js`, `version.json` e os demais | pergunte sempre se mudou | `no-cache` |

`no-cache` não quer dizer "não guarde". Quer dizer "guarde, e **confirme** antes de usar". Se nada mudou, a resposta é minúscula.

```json firebase.json
{
  "hosting": {
    "public": "build/web",
    "ignore": ["firebase.json", "**/.*", "**/*.map"],
    "headers": [
      {
        "source": "**",
        "headers": [{ "key": "Cache-Control", "value": "no-cache" }]
      },
      {
        "source": "assets/**",
        "headers": [
          { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
        ]
      },
      {
        "source": "main.dart.*.+(js|wasm|mjs)",
        "headers": [
          { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
        ]
      }
    ]
  }
}
```

Este arquivo cuida só do cache. A regra que manda os endereços para o `index.html` está em [Endereços e SEO](/conceitos/enderecos-e-seo-na-web-no-flutter).

A linha `**/*.map` impede que os *source maps* vão ao ar. Eles revelam os nomes do seu código.

Duas limitações: a opção não funciona junto de [código carregado depois](/conceitos/codigo-carregado-depois-no-flutter), e um arquivo de `assets` chamado por endereço fixo no `index.html` deixa de ser achado.

### Quem estava com a página aberta

A pessoa abriu o Sebinho ontem e deixou a aba. Você publicou hoje. Ela clica em uma tela, e o aplicativo **de ontem** pede uma figura com o nome **de ontem**. Se você apagou tudo e pôs o novo, ela recebe um erro.

A saída é **não apagar** a versão anterior por um ou dois dias, e enviar na ordem certa:

**Publicar sem buraco**

```fluxo
Envie os arquivos com resumo no nome. Ninguém os pede ainda.
Troque por último o index.html e o flutter_bootstrap.js.
Quem abrir agora já recebe a versão nova.
Depois de um a três dias, apague os arquivos que sobraram.
```

Alguns serviços trocam a pasta inteira de uma vez, o que resolve a ordem, mas não a aba aberta. Veja se o seu mantém os arquivos antigos. Um programa pode dizer o que vai em cada etapa:

```dart tool/ordem_de_envio.dart
final _comResumo = RegExp(r'\.[0-9a-f]{8}(\.[\w.]+)?$');

({List<String> primeiro, List<String> porUltimo, List<String> apagarDepois})
planejar({required Set<String> noAr, required Set<String> novos}) {
  final marcados = novos.where(_comResumo.hasMatch).toSet();
  return (
    primeiro: marcados.difference(noAr).toList()..sort(),
    porUltimo: novos.difference(marcados).toList()..sort(),
    apagarDepois: noAr.difference(novos).toList()..sort(),
  );
}

void main() {
  final plano = planejar(
    noAr: {
      'index.html',
      'flutter_bootstrap.js',
      'main.dart.a1b2c3d4.js',
      'assets/capa.11112222.png',
    },
    novos: {
      'index.html',
      'flutter_bootstrap.js',
      'main.dart.f8231e7b.js',
      'assets/capa.11112222.png',
      'assets/NOTICES.7b1b551e',
    },
  );
  print('1. enviar:  ${plano.primeiro.join(', ')}');
  print('2. trocar:  ${plano.porUltimo.join(', ')}');
  print('3. apagar em três dias: ${plano.apagarDepois.join(', ')}');
}
```

```text
1. enviar:  assets/NOTICES.7b1b551e, main.dart.f8231e7b.js
2. trocar:  flutter_bootstrap.js, index.html
3. apagar em três dias: main.dart.a1b2c3d4.js
```

A capa não mudou, então nem viaja. Quem já a tinha guardada não baixa nada.

### Avisar a aba antiga

Quem deixa o aplicativo aberto por uma semana só se atualiza ao recarregar. A pasta publicada traz um `version.json` com a versão. O aplicativo pode olhá-lo de vez em quando:

```dart aviso_de_versao.dart
import 'dart:async';
import 'dart:convert';

import 'package:material_ui/material_ui.dart';

class AvisoDeVersao extends StatefulWidget {
  const AvisoDeVersao({
    super.key,
    required this.minha,
    required this.buscar,
    required this.recarregar,
    required this.child,
    this.intervalo = const Duration(minutes: 30),
  });

  final String minha;

  /// Traz o texto de version.json.
  final Future<String> Function() buscar;
  final VoidCallback recarregar;
  final Duration intervalo;
  final Widget child;

  @override
  State<AvisoDeVersao> createState() => _AvisoDeVersaoState();
}

class _AvisoDeVersaoState extends State<AvisoDeVersao> {
  Timer? _relogio;
  bool _haNova = false;

  @override
  void initState() {
    super.initState();
    _relogio = Timer.periodic(widget.intervalo, (_) => _olhar());
  }

  Future<void> _olhar() async {
    try {
      final json = jsonDecode(await widget.buscar()) as Map<String, dynamic>;
      final noAr = '${json['version']}+${json['build_number']}';
      if (!mounted || noAr == widget.minha) return;
      _relogio?.cancel();
      setState(() => _haNova = true);
    } on Exception {
      // Sem rede agora. Tenta na próxima volta.
    }
  }

  @override
  void dispose() {
    _relogio?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      if (_haNova)
        MaterialBanner(
          content: const Text('O Sebinho foi atualizado.'),
          actions: [
            TextButton(
              onPressed: widget.recarregar,
              child: const Text('Recarregar'),
            ),
          ],
        ),
      Expanded(child: widget.child),
    ],
  );
}
```


O teste adiantou o relógio em meia hora, duas vezes:

```text
mesma versão: sem aviso
publicamos a 1.5.1: com aviso
```

Ele **oferece** recarregar, e não recarrega sozinho. A pessoa pode estar no meio de um formulário.

## Computador: o instalador

Um lembrete: cada sistema se compila **nele mesmo**. E, fora das lojas, a **assinatura** decide se a pessoa verá o seu aplicativo ou um aviso assustador.

### Windows

O comando `flutter build windows` cria uma pasta com o `.exe` e tudo de que ele precisa. O executável sozinho não abre. O formato moderno para embrulhar isso é o **MSIX**, que o pacote `msix` gera:

```yaml pubspec.yaml
dev_dependencies:
  msix: ^3.18.0

msix_config:
  display_name: Sebinho
  publisher_display_name: Sebinho
  identity_name: BrComSebinho.Sebinho
  msix_version: 1.5.0.0
  logo_path: assets/marca/icone.png
  capabilities: internetClient
```

```bash
dart run msix:create
```

| Caminho | Assinatura | Atualização |
| --- | --- | --- |
| **Microsoft Store**, com `store: true` | a loja assina | automática |
| **Seu site** | certificado comprado por você | por sua conta |

Na loja, o **quarto** número da versão precisa ser zero. Ele não serve para o número do build: suba o terceiro.

### macOS

Na App Store do Mac, o caminho é parecido com o do iPhone. No seu site, a Apple exige que o aplicativo seja **notarizado**: você envia uma cópia, ela procura programas maliciosos e devolve um selo.

```bash
flutter build macos
# Assine com o certificado Developer ID e ligue o Hardened Runtime, no Xcode.
ditto -c -k --keepParent build/macos/Build/Products/Release/Sebinho.app Sebinho.zip
xcrun notarytool submit Sebinho.zip --keychain-profile sebinho --wait
xcrun stapler staple build/macos/Build/Products/Release/Sebinho.app
```

Sem o selo, o Mac de quem baixou diz que não pode verificar o aplicativo. Muita gente para ali.

### Linux

```bash
flutter build linux
ls build/linux/x64/release/bundle
```

A pasta `bundle` é o aplicativo. Leve-a inteira. O formato **snap** funciona em muitas distribuições e se atualiza sozinho pela Snap Store. Pacotes `.deb` e `.rpm` servem para quem usa o gerenciador do sistema.

Compile na versão **mais antiga** do sistema que você quer atender. Feito no Ubuntu mais novo, ele pode não abrir no de quatro anos atrás.

### Atualizar quem já tem

É o panfleto na geladeira. As opções:

- **Loja**: resolve sozinha. É o maior motivo para usá-la.
- **Pacote de atualização**, como `auto_updater`, para Windows e macOS: consulta um arquivo no seu servidor e instala a versão nova.
- **Aviso simples**: a mesma ideia do `version.json`, com um botão que abre a página para baixar.

No mínimo, tenha o **aviso** na primeira versão. Sem ele, você não tem como falar com quem baixou.

## Lado a lado

| | Web | Computador |
| --- | --- | --- |
| A versão nova chega | no próximo carregamento | quando a pessoa atualizar |
| Voltar atrás | trocar o `index.html` | impossível, só andar para a frente |
| Quem barra | ninguém | a loja ou o sistema operacional |
| Primeiro susto | cache | assinatura |
| Versões vivas ao mesmo tempo | duas, por um dia | muitas, por anos |

A última linha decide o trabalho do **servidor**: ele precisa entender versões antigas do computador por muito mais tempo.

- [ ] Publiquei duas vezes seguidas e a segunda apareceu sem limpar o cache
- [ ] Uma aba aberta antes da publicação continua funcionando
- [ ] Os *source maps* não abrem no endereço público
- [ ] Instalei no computador de outra pessoa, sem ferramenta nenhuma
- [ ] A primeira versão para computador já sabe avisar da segunda

> [!sim] Quando usar
>
> A web, quando a pessoa precisa entrar sem instalar. O computador, para uso o dia inteiro, com arquivos, atalhos e janela própria.

> [!nao] Quando não usar
>
> Instalador próprio, sem loja e sem atualização, para o público em geral. Você passará anos atendendo versões que não controla.

> [!atencao] Resumindo
>
> Troque o cartaz de uma vez, com o antigo guardado por perto. E em todo panfleto escreva onde encontrar o próximo.
