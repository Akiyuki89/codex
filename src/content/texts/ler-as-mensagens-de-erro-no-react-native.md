> [!definicao]
>
> Uma mensagem de erro diz **o que** aconteceu, **onde** e **por qual caminho** se chegou lá. No React Native, ela pode vir de três lugares: da **montagem do pacote**, do **seu JavaScript** ou da **parte nativa**. Cada um fala de um jeito.

> [!analogia] As luzes no painel do carro
>
> Acendeu a do combustível? Posto. A da porta? Alguém não fechou direito. A do motor? Oficina. Você não abre o capô para cada luz: primeiro **olha qual acendeu**. O pior caso é quando o carro para sem luz nenhuma. Aí o mecânico liga um aparelho e lê o registro interno. No Android, esse aparelho se chama `logcat`.

```animacao
luzes-do-painel-rn
```

## Qual luz acendeu?

| O que você vê | De onde vem | Onde olhar |
| --- | --- | --- |
| O terminal diz `Bundling failed` | Montagem do pacote | O próprio terminal |
| Tela vermelha com texto | JavaScript, rodando | A tela e o DevTools |
| Faixa amarela embaixo | Aviso: ainda funciona | O DevTools |
| O aplicativo **some** e volta ao início do celular | Parte nativa | `adb logcat` ou o Console do Mac |
| A montagem (`run:android`) para | Gradle ou Xcode | A primeira palavra `error`, subindo o terminal |

## 1. Erro ao montar o pacote

Uma etiqueta fechada com o nome errado, por exemplo:

```text Saída (trecho)
 ERROR  SyntaxError: src/app/index.tsx: Expected corresponding JSX closing tag for <Text>. (2:44)

  1 | import { Text } from 'react-native';
> 2 | export default function T(){ return <Text>Oi</Texto>; }
    |                                             ^
```

O número entre parênteses é **linha e coluna**: linha 2, coluna 44. O circunflexo aponta o lugar. O aplicativo nem chegou a rodar, então a culpa nunca é de um dado ou do servidor.

## 2. Erro ao rodar

A tela vermelha do **LogBox** traz a frase, o trecho de código e a **pilha de chamadas**: quem chamou quem, do mais recente ao mais antigo.

**Como ler a pilha**

```fluxo
Leia a primeira frase inteira
Desça até a primeira linha com um arquivo SEU
Abra esse arquivo nessa linha
Só depois olhe quem chamou
```

As linhas de `node_modules` são o caminho por dentro das bibliotecas. Raramente o defeito está lá.

Os cinco mais comuns:

| Mensagem | Tradução | Conserto |
| --- | --- | --- |
| `Text strings must be rendered within a <Text> component` | Há letra solta em uma `View` | Procure texto, espaço ou um `0` fora de `Text` |
| `Cannot read property 'nome' of undefined` | Você pediu `x.nome`, e `x` ainda não existe | O dado não chegou: trate a espera |
| `undefined is not a function` | Chamou algo que não é função | Confira o nome e o `import` |
| `Rendered more hooks than during the previous render` | Um hook dentro de um `if` | [Hooks no topo](/conceitos/introducao-aos-hooks), sempre |
| `Maximum update depth exceeded` | O estado muda a cada renderização | Procure `onPress={mudar()}`: o certo é `onPress={mudar}` |

O **zero solto** merece um exemplo, porque engana até quem tem anos de React:

```tsx aviso-da-sacola.tsx
import { Text, View } from 'react-native';

export function AvisoDaSacola({ itens }: { itens: string[] }) {
  return (
    <View>
      {/* com itens.length && …, a sacola vazia desenharia um 0 fora de Text */}
      {itens.length > 0 && <Text>Você tem {itens.length} itens</Text>}
    </View>
  );
}
```

## 3. Erro nativo

O aplicativo fecha, sem tela vermelha. O JavaScript morreu junto e não teve tempo de contar. No Android, ligue o cabo e peça só os erros graves:

```bash
adb logcat "*:E"
```

Repita a ação que derruba o aplicativo e procure a palavra **`FATAL EXCEPTION`**. A linha logo abaixo diz a causa. As mais frequentes:

- Faltou **montar de novo** depois de instalar uma [biblioteca nativa](/conceitos/expo-go-e-development-build).
- Faltou uma **permissão** ou uma chave no `app.json`.
- **Memória**: imagens grandes demais.

## Quando a mensagem não ajuda

1. Aperte `r`. Depois, ligue de novo com `npx expo start --clear`.
2. Rode `npx expo-doctor`, que confere versões desencontradas.
3. **Corte pela metade.** Comente metade da tela. O erro sumiu? Está nela. Repita com a metade da metade. Em cinco cortes, sobra uma linha.
4. Pesquise a frase **sem** os nomes do seu projeto.

> [!sim] Uma rede para as telas
>
> Um [error boundary](/conceitos/error-boundaries) mostra “algo deu errado, tente de novo” no lugar da tela branca. No Expo Router, basta [exportar um `ErrorBoundary`](/conceitos/layouts-e-grupos-de-rotas-no-react-native) no arquivo da rota.

> [!nao] Calar o aviso
>
> `LogBox.ignoreAllLogs()` esconde a luz do painel. O problema continua, e agora só o cliente vai ver.

> [!atencao] Funciona aqui e quebra publicado?
>
> Rode no modo de produção, no seu computador: `npx expo start --no-dev --minify`. Ele liga as mesmas otimizações da versão da loja. Se quebrar ali, você tem o erro na mão, em vez de um relato de “fecha sozinho”.
