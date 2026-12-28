> [!definicao]
>
> Um **deep link** é um link que abre **uma tela específica** do aplicativo. Há dois tipos: o de **esquema próprio**, `feirinha://barraca/7`, e o **universal**, um endereço comum, `https://feirinha.example/barraca/7`, que o celular entrega ao aplicativo em vez do navegador.

> [!analogia] O convite com o número da mesa
>
> Um convite que diz só “Salão Primavera” leva você à porta, e lá dentro começa a procura. O bom convite diz **“mesa 7”**: o porteiro confere, e você vai direto. Se você chega sem a festa ter começado, alguém ainda precisa recebê-lo. Deep link é o número da mesa. O porteiro é o sistema.

```animacao
convite-com-mesa-rn
```

## O esquema próprio

Uma linha no `app.json`, e o aplicativo montado de novo:

```json app.json
{
  "expo": { "scheme": "feirinha" }
}
```

Com o [Expo Router](/conceitos/expo-router), acabou: `feirinha://barraca/7` abre `src/app/barraca/[id].tsx` com `id` igual a `"7"`. Teste pelo terminal, com o aplicativo instalado:

```bash
npx uri-scheme open "feirinha://barraca/7" --android
```

Ele tem dois defeitos. Sem o aplicativo instalado, o link **não abre nada**. E ninguém é dono de `feirinha://`: outro aplicativo pode registrar o mesmo nome e recebê-lo no lugar do seu.

## O link universal

É o que se manda no WhatsApp. Um endereço só, e três finais bons:

| Situação | O que acontece |
| --- | --- |
| Aplicativo instalado | Abre a tela da barraca |
| Sem o aplicativo | Abre a página no site, que convida a instalar |
| No computador | Abre o site |

Como o celular sabe que o endereço é seu? Pela **confiança dos dois lados**: o aplicativo diz qual é o site, e o site diz qual é o aplicativo.

### Lado do aplicativo

```json app.json (dentro de expo)
{
  "ios": { "associatedDomains": ["applinks:feirinha.example"] },
  "android": {
    "intentFilters": [
      {
        "action": "VIEW",
        "autoVerify": true,
        "data": [{ "scheme": "https", "host": "feirinha.example", "pathPrefix": "/barraca" }],
        "category": ["BROWSABLE", "DEFAULT"]
      }
    ]
  }
}
```

### Lado do site

Dois arquivos na pasta `/.well-known/`, servidos com **HTTPS** e sem redirecionar:

```json /.well-known/assetlinks.json (Android)
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "br.com.feirinha.app",
      "sha256_cert_fingerprints": ["14:6D:E9:83:…"]
    }
  }
]
```

```json /.well-known/apple-app-site-association (iPhone, sem extensão)
{
  "applinks": {
    "details": [
      { "appIDs": ["ABCDE12345.br.com.feirinha.app"], "components": [{ "/": "/barraca/*" }] }
    ]
  }
}
```

A impressão digital (`sha256`) sai do certificado que **assina** o aplicativo; o `eas credentials` mostra. O `ABCDE12345` é o código do seu time na Apple.

## Entrar pela porta lateral

Quem chega por um link **não passou** pelo início. Três cuidados:

1. **Uma tela embaixo.** Com `export const unstable_settings = { anchor: 'index' }` no layout, o voltar leva ao início em vez de sair.
2. **O login.** Se a tela é [protegida](/conceitos/rotas-protegidas-por-login-no-react-native), peça a entrada e depois **continue** para onde o link levava.
3. **O endereço velho.** O site antigo usava `/loja/7`. Traduza em um lugar só:

```ts src/app/+native-intent.ts
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    const { protocol, host, pathname, search } = new URL(path, 'https://feirinha.app');
    const caminho = protocol === 'https:' ? pathname : `/${host}${pathname}`;
    return caminho.replace(/^\/+(loja\/)?/, (_, velho) => (velho ? '/barraca/' : '/')) + search;
  } catch {
    return '/';
  }
}
```

Esse arquivo recebe **todo** link antes do Router. Ele nunca pode falhar, e por isso há o `catch`.

> [!nao] Uma ação dentro do link
>
> `feirinha://pagar?valor=500` executando ao abrir é um presente para golpista: basta alguém tocar. Um link **mostra** uma tela. Quem confirma é a pessoa.

> [!sim] Confira o que veio
>
> `id` curto, só com letras e números, e existente no servidor. Um link é texto escrito por um desconhecido.

## Não abriu?

| Sintoma | Causa provável |
| --- | --- |
| Abre no navegador, no Android | A verificação falhou: impressão digital de outro certificado, ou arquivo com redirecionamento |
| Funciona na sua montagem e não na da loja | A loja assina com **outro** certificado; ponha as duas impressões na lista |
| No iPhone, digitar o endereço no Safari não abre | É assim mesmo: ele só abre quando se **toca** em um link |
| Mudou o arquivo, e nada | A Apple guarda uma cópia; reinstale o aplicativo e espere |

> [!atencao] No Expo Go é diferente
>
> Ele não conhece `feirinha://`, porque o aplicativo instalado é outro. Links universais só se testam em um [development build](/conceitos/expo-go-e-development-build), com o domínio de verdade no ar. Deixe isso pronto **antes** da semana do lançamento.
