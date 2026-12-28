> [!definicao]
>
> O **Fast Refresh** (atualização rápida) troca o código do aplicativo **com ele aberto**, assim que você salva. O que a pessoa digitou e a tela em que estava **continuam lá**. O **menu de desenvolvimento** reúne as ferramentas de inspeção.

> [!analogia] Trocar a lâmpada sem apagar a casa
>
> Queimou a luz da sala. Você não desliga a chave geral, não reinicia a geladeira e não perde a receita que está no forno. Troca **só aquela lâmpada**, com o resto da casa funcionando. O Fast Refresh troca o componente que você mexeu. A sacola com três itens continua com três itens.

```animacao
trocar-a-lampada-rn
```

## Veja acontecer

```tsx contador-de-caixas.tsx
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function ContadorDeCaixas() {
  const [caixas, setCaixas] = useState(0);

  return (
    <View>
      <Text>Morangos: {caixas}</Text>
      <Pressable onPress={() => setCaixas(caixas + 1)}>
        <Text>Mais uma</Text>
      </Pressable>
    </View>
  );
}
```

Toque até chegar a 5. Agora troque `Morangos` por `Caixas de morango` e salve. O texto muda, e o **5 fica**. Num recarregamento comum, voltaria a zero, e você teria de tocar cinco vezes a cada ajuste.

## O que ele faz em cada caso

| Você mudou | O que acontece | O estado |
| --- | --- | --- |
| Um arquivo que só exporta componentes | Troca aquele arquivo | Fica |
| Um arquivo com outras coisas, como cores ou cálculos | Roda de novo quem o importa | Pode se perder |
| Um arquivo usado também fora da árvore do React | Recarrega tudo | Perde |
| Um `useEffect` | Ele roda de novo, mesmo com a lista vazia | Fica |

Para manter o estado vivo, deixe as constantes em um arquivo e o componente em outro.

Às vezes você quer o contrário: ajustar uma animação que só roda na entrada da tela. Ponha este comentário no arquivo, e cada salvamento recomeça o componente:

```tsx entrada-do-cartao.tsx
// @refresh reset
import { Text } from 'react-native';

export function EntradaDoCartao() {
  return <Text>Bem-vinda à feira</Text>;
}
```

Errou uma vírgula? Aparece o erro na tela. Corrija, salve, e o aplicativo segue de onde estava.

## Abrir o menu

| Onde | Como |
| --- | --- |
| Terminal do Expo | Tecla `m` |
| Aparelho | Chacoalhar |
| Emulador Android | `Ctrl+M`, ou `Cmd+M` no Mac |
| Simulador iOS | `Ctrl+Cmd+Z` ou `Cmd+D` |

O que há nele:

- **Reload**: recomeça o JavaScript do zero. É o primeiro remédio quando algo parece assombrado. No terminal, é a tecla `r`.
- **Toggle performance monitor**: um quadrinho com a memória e os quadros por segundo das duas [threads](/conceitos/as-threads-do-aplicativo-no-react-native).
- **Toggle element inspector**: toque em uma peça da tela e veja o tamanho, a margem e o estilo dela.
- **Open DevTools**: a ferramenta grande. No terminal, é a tecla `j`.

## O DevTools

O **React Native DevTools** parece o painel do Chrome, porque é feito dele:

| Painel | Responde |
| --- | --- |
| Console | O que o `console.log` escreveu, e o que você digitar ali roda no celular |
| Sources | Em que linha parar para olhar as variáveis |
| Network | Que pedidos saíram, com que cabeçalho e quanto demoraram |
| Components | Que props e que estado cada componente tem agora |
| Profiler e Performance | [Quem renderizou e quanto custou](/conceitos/medir-com-o-react-native-devtools) |
| Memory | O que está ocupando memória |

Para parar numa linha sem procurar o arquivo, escreva `debugger;` no código e salve. A execução congela ali, e o painel mostra o valor de tudo.

> [!sim] Pare em vez de imprimir
>
> Três `console.log` para achar um valor viram um `debugger` só, com todas as variáveis à mão.

> [!nao] Esquecer `console.log` dentro de uma lista
>
> Cada linha impressa atravessa do celular para o computador. Em uma lista de cem produtos, a rolagem engasga, e a culpa parece ser da lista.

> [!atencao] O estado sobreviveu, e o erro também
>
> Às vezes, o Fast Refresh preserva um valor que o código novo nunca produziria, e você caça um defeito que não existe. Antes de investigar qualquer coisa estranha, aperte `r`. Se sumir, era só isso.
