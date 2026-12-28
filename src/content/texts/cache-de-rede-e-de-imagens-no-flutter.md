> [!definicao]
>
> **Cache** é uma cópia guardada por perto para não buscar longe outra vez. No aplicativo, ele guarda respostas do servidor e imagens. Três perguntas definem um cache: **onde** guardar, **até quando** vale e **quem sai** quando enche.

> [!analogia] A despensa de casa
>
> Ninguém vai ao mercado a cada xícara de café. Compra-se um pacote e guarda-se na **despensa**. O pacote tem **data de validade**: antes dela, usa-se sem pensar. Passou a data? Às vezes basta **cheirar**: ainda está bom, vale por mais uns dias, e poupou a viagem. A prateleira é pequena, então o que ninguém pega há meses vai para o lixo. E, se a despensa pegar fogo, é um aborrecimento, e não uma tragédia: o mercado continua lá.

```animacao
despensa-com-validade-fl
```

## O prazo vem do servidor

Junto com a resposta, o servidor manda cabeçalhos que dizem o que fazer com ela:

```http
HTTP/1.1 200 OK
Cache-Control: max-age=60
ETag: "v1"
```

- **`max-age=60`**: por 60 segundos, use sem perguntar.
- **`ETag`**: uma etiqueta da versão. Vencido o prazo, o aplicativo manda “eu tenho a `v1`”. Se nada mudou, o servidor responde **304**, sem corpo: use a sua.
- **`no-store`**: não guarde. É para dados sensíveis.

O pacote `http` e o Dio **não guardam nada** sozinhos. Navegadores fazem isso; o seu aplicativo, não. No Dio, um [interceptador](/conceitos/interceptadores-no-flutter) pronto resolve:

```bash
flutter pub add dio_cache_interceptor
```

```dart com_cache.dart
import 'package:dio/dio.dart';
import 'package:dio_cache_interceptor/dio_cache_interceptor.dart';

final opcoesDeCache = CacheOptions(
  store: MemCacheStore(maxSize: 10 * 1024 * 1024),
  hitCacheOnNetworkFailure: true,
  maxStale: const Duration(days: 7),
);

Dio criarDio(String base) =>
    Dio(BaseOptions(baseUrl: base))
      ..interceptors.add(DioCacheInterceptor(options: opcoesDeCache));

Future<List<Object?>> livros(Dio dio, {bool puxouParaAtualizar = false}) async {
  final r = await dio.get<List<Object?>>(
    '/livros',
    options: puxouParaAtualizar
        ? opcoesDeCache.copyWith(policy: CachePolicy.refresh).toOptions()
        : null,
  );
  return r.data!;
}
```

- **`store`** é a prateleira. Esta fica na memória, com até 10 MB. Há outras, em pacotes separados, que gravam em arquivo ou em banco.
- **`hitCacheOnNetworkFailure`**: sem internet, entrega a cópia guardada, mesmo vencida.
- **`maxStale`**: depois de sete dias, a cópia vai embora de vez.
- **`refresh`** ignora a despensa. É o que [puxar para atualizar](/conceitos/puxar-para-atualizar-no-flutter) deve fazer: a pessoa pediu o novo.

O servidor de teste usa validade de um segundo e conta o que passou por ele:

```text
Primeira vez         tela: [Iracema]   servidor: 200, com a lista
Logo em seguida      tela: [Iracema]   servidor: nem foi chamado
Prazo vencido        tela: [Iracema]   servidor: 304, sem corpo
Puxou a lista        tela: [Iracema]   servidor: 200, com a lista
Sem servidor         tela: [Iracema]   servidor: nem foi chamado
```

## Imagens

O `Image.network` guarda as figuras já abertas **na memória**: mil delas, ou 100 MB. Fechou o aplicativo, acabou. Capas de livro não mudam, e baixá-las toda manhã gasta o plano de dados da pessoa. O **`cached_network_image`** acrescenta a segunda prateleira, no aparelho:

```bash
flutter pub add cached_network_image
```

```dart capa.dart
import 'package:cached_network_image/cached_network_image.dart';
import 'package:material_ui/material_ui.dart';

class Capa extends StatelessWidget {
  const Capa({super.key, required this.endereco, required this.titulo});

  final String endereco;
  final String titulo;

  @override
  Widget build(BuildContext context) {
    const largura = 80.0;
    final pontos = (largura * MediaQuery.devicePixelRatioOf(context)).round();
    return Semantics(
      image: true,
      label: 'Capa de $titulo',
      child: CachedNetworkImage(
        imageUrl: endereco,
        width: largura,
        height: 120,
        fit: BoxFit.cover,
        memCacheWidth: pontos,
        maxWidthDiskCache: pontos * 2,
        placeholder: (_, _) => const ColoredBox(color: Colors.black12),
        errorWidget: (_, _, _) => const Icon(Icons.menu_book),
      ),
    );
  }
}
```

São dois limites diferentes. **`memCacheWidth`** é o tamanho da figura aberta, na memória. **`maxWidthDiskCache`** é o tamanho do arquivo guardado. A conta da densidade está em [imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-no-flutter).

Por padrão, ficam até **200 arquivos**, e o que passa 30 dias sem uso sai. Para outros números, dê uma despensa só às capas:

```dart despensa.dart
import 'package:flutter_cache_manager/flutter_cache_manager.dart';

class DespensaDeCapas extends CacheManager with ImageCacheManager {
  DespensaDeCapas._()
    : super(
        Config(
          'capas',
          maxNrOfCacheObjects: 800,
          stalePeriod: const Duration(days: 60),
        ),
      );

  static final unica = DespensaDeCapas._();
}
```

Passe `DespensaDeCapas.unica` em `cacheManager:`. Crie **uma** por nome, fora do `build`: duas com o mesmo nome disputam os mesmos arquivos. O `with ImageCacheManager` é o que permite reduzir a figura antes de guardar. Sem ele, o `maxWidthDiskCache` da `Capa` causaria um erro.

## Onde os arquivos ficam

Na pasta **temporária** do aplicativo. O sistema pode apagá-la quando falta espaço, sem avisar. É o combinado de um cache. Um livro que a pessoa **baixou para ler no avião** não é cache: guarde na [pasta de documentos](/conceitos/arquivos-e-pastas-no-flutter).

| Dado | Onde |
| --- | --- |
| Lista de novidades, capas | Cache: some, e busca-se de novo |
| Reservas da pessoa, para ver sem sinal | [Banco local](/conceitos/banco-local-com-drift) |
| O livro baixado de propósito | Arquivo em documentos |

## Trocou a foto e aparece a antiga

O endereço é a chave da prateleira. Se a foto nova tem o **mesmo endereço**, o aplicativo usa a velha até vencer. A solução certa mora no servidor: um endereço por versão, como `ana.jpg?v=4`. Do lado do aplicativo, existe o remendo `CachedNetworkImage.evictFromCache(endereco)`.

> [!sim] Mostre o guardado e atualize por trás
>
> A lista de ontem na hora, a de hoje um segundo depois. A pessoa não espera por nada. O nome técnico é _stale-while-revalidate_.

> [!nao] Cache no lugar de banco
>
> Cache responde a “o que veio deste endereço?”. Se você precisa perguntar “quais reservas vencem esta semana?”, isso é uma consulta, e o lugar é o banco.

> [!atencao] Limpe ao sair da conta
>
> A Ana sai, o Beto entra no mesmo tablet, e a primeira tela mostra as reservas da Ana, saídas do cache. No `sair()`, chame `opcoesDeCache.store!.clean()` e `emptyCache()` da despensa de imagens. E teste isso com duas contas.
