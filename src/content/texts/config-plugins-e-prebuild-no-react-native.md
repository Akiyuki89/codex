> [!definicao]
>
> O **prebuild** é o comando que **gera** os projetos nativos, as pastas `android` e `ios`, a partir do `app.json`. Um **config plugin** é uma função que altera esses arquivos durante a geração. O Expo chama a ideia toda de *Continuous Native Generation*, ou CNG: geração contínua do código nativo.

> [!analogia] O castelo e a forminha
>
> Você enche a **forminha** de areia, vira, e sai um castelo. Se a onda leva, vira outro igual. Agora suponha que você espetou uma bandeirinha no castelo com a mão. A onda vem, e a bandeirinha vai junto. Quer que ela exista sempre? Ponha a bandeirinha **na forminha**. As pastas nativas são o castelo. O config plugin muda a forminha.

```animacao
forminha-rn
```

## Por que não editar direto

As pastas nativas têm dezenas de arquivos em Gradle, XML e Ruby que mudam a cada versão. Quem as edita precisa refazer as mudanças em toda atualização. Com o prebuild, atualizar é gerar de novo:

```bash
npx expo prebuild
```

O comando **apaga** as duas pastas e cria tudo de novo. Por isso elas ficam fora do Git, no `.gitignore`.

> [!nao] Confiar no nome da opção `--clean`
>
> A documentação ainda diz que, sem `--clean`, as pastas são aproveitadas. Testamos com a CLI 58.1.27: uma linha posta à mão sumiu sem `--clean`. Apagar virou o padrão. Quem quer aproveitar o que existe precisa pedir `--no-clean`.

## O que o `app.json` já resolve

Nome, ícone, permissões e textos de permissão não precisam de plugin próprio. E muitas bibliotecas trazem o delas:

```json app.json
{
  "expo": {
    "name": "Feirinha",
    "ios": { "bundleIdentifier": "app.feirinha" },
    "android": { "package": "app.feirinha" },
    "plugins": [
      ["expo-camera", { "cameraPermission": "A Feirinha usa a câmera para ler o código da barraca." }]
    ]
  }
}
```

## O seu plugin

A Feirinha quer saber se há WhatsApp no aparelho, para mostrar o botão “falar com a barraca”. Os dois sistemas só respondem se o aplicativo **declarar** antes por quem vai perguntar. No Android, isso vai no `AndroidManifest.xml`. No iPhone, no `Info.plist`:

```ts plugins/pode-abrir.ts
import { type ConfigPlugin, withAndroidManifest, withInfoPlist } from 'expo/config-plugins';

type Opcoes = { pacotes: string[]; esquemas: string[] };

const noAndroid: ConfigPlugin<Opcoes> = (config, { pacotes }) =>
  withAndroidManifest(config, (projeto) => {
    const { manifest } = projeto.modResults;
    const [consultas = {}] = manifest.queries ?? [];
    const jaTem = new Set(consultas.package?.map((p) => p.$['android:name']));
    const novos = pacotes.filter((nome) => !jaTem.has(nome));

    consultas.package = [...(consultas.package ?? []), ...novos.map((nome) => ({ $: { 'android:name': nome } }))];
    manifest.queries = [consultas];
    return projeto;
  });

const noIphone: ConfigPlugin<Opcoes> = (config, { esquemas }) =>
  withInfoPlist(config, (projeto) => {
    const antes = (projeto.modResults.LSApplicationQueriesSchemes as string[] | undefined) ?? [];
    projeto.modResults.LSApplicationQueriesSchemes = [...new Set([...antes, ...esquemas])];
    return projeto;
  });

const podeAbrir: ConfigPlugin<Opcoes> = (config, opcoes) => noIphone(noAndroid(config, opcoes), opcoes);

export default podeAbrir;
```

Cada `with...` abre um arquivo, entrega o conteúdo em `modResults` e grava o que você devolver. Você mexe em objetos, e não em texto.

Para ligar, use o `app.config.ts`, que é o `app.json` em forma de código:

```ts app.config.ts
import 'tsx/cjs';
import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'Feirinha',
  slug: config.slug ?? 'feirinha',
  plugins: [
    ...(config.plugins ?? []),
    ['./plugins/pode-abrir.ts', { pacotes: ['com.whatsapp'], esquemas: ['whatsapp'] }],
  ],
});
```

A primeira linha, do pacote `tsx`, permite que o plugin seja escrito em TypeScript.

## Conferir

Geramos as pastas antes e depois do plugin e comparamos. No Android, a diferença foi **uma linha**:

```text diff do AndroidManifest.xml
17a18
>     <package android:name="com.whatsapp"/>
```

E no `Info.plist` do iPhone entrou:

```text Info.plist (trecho)
<key>LSApplicationQueriesSchemes</key>
<array>
  <string>whatsapp</string>
</array>
```

A pasta `ios` foi gerada em um computador com Linux. Gerar os arquivos não pede um Mac. **Compilar** pede.

Rodamos de novo, com `--no-clean`, sobre as pastas prontas. A linha continuou aparecendo **uma** vez. É o que o `jaTem` garante. Tiramos a conferência, e a linha apareceu duas vezes, depois três.

> [!nao] Trocar texto com expressão regular
>
> Existe um modo que entrega o arquivo cru, o `withDangerousMod`. O nome é um aviso: basta o modelo do Expo mudar uma vírgula para a sua troca falhar em silêncio. Use só quando não houver outro.

> [!atencao] Ou uma coisa, ou outra
>
> Se as pastas `android` e `ios` estão no Git, o serviço de montagem do Expo **não** roda o prebuild. Aí mudar o ícone no `app.json` não faz nada, e só o `expo-doctor` avisa. Decida: ou as pastas são geradas, ou são suas para sempre.
