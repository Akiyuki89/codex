> [!definicao]
>
> Há um **vazamento de memória** quando algo que você já não usa continua **preso** por uma referência esquecida. O coletor de lixo só apaga o que ninguém alcança. A memória sobe a cada uso, até o sistema encerrar o aplicativo.

> [!analogia] O balão preso pelo barbante
>
> Acabou a festa, e os balões deveriam subir e sumir. Um deles ficou: alguém amarrou o **barbante** na cadeira. Ninguém olha para o balão, ninguém brinca com ele. Mas ele não vai embora. Na festa seguinte, mais um. Depois de cinquenta festas, não se entra na sala. O conserto não é furar o balão, é **soltar o barbante**.

```animacao
balao-rn
```

## A tela que não morre

```ts src/precos/precos-ao-vivo.ts
type Ouvinte = (centavos: number) => void;

const ouvintes = new Set<Ouvinte>();

export function acompanharPreco(ouvinte: Ouvinte): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function publicarPreco(centavos: number): void {
  for (const ouvinte of ouvintes) ouvinte(centavos);
}

export const quantosOuvem = () => ouvintes.size;
```

```tsx src/telas/preco-com-vazamento.tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { acompanharPreco } from '../precos/precos-ao-vivo';

export function PrecoComVazamento() {
  const [centavos, setCentavos] = useState(0);

  useEffect(() => {
    acompanharPreco(setCentavos);
  }, []);

  return <Text>{centavos}</Text>;
}
```

A lista `ouvintes` vive enquanto o aplicativo viver. Ela guarda a função, a função guarda a tela, e a tela guarda os dados dela. É o barbante.

## Soltar

```tsx src/telas/preco.tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { acompanharPreco } from '../precos/precos-ao-vivo';

export function Preco() {
  const [centavos, setCentavos] = useState(0);

  useEffect(() => {
    const parar = acompanharPreco(setCentavos);
    return parar;
  }, []);

  return <Text>{centavos}</Text>;
}
```

A função devolvida pelo `useEffect` roda quando a tela sai. No teste, abrimos e fechamos cada tela 20 vezes: a primeira deixou **20 ouvintes** pendurados, e a segunda, nenhum.

## Quanto isso pesa

Repetimos a ideia no Node, com uma “tela” que guarda 5.000 produtos, forçando a limpeza da memória antes de medir:

| Visitas | Sem soltar | Soltando |
| --- | --- | --- |
| 25 | mais 10,5 MB | zero |
| 50 | mais 21 MB | zero |

O crescimento é em **linha reta**: cada visita soma o mesmo tanto. É a marca de um vazamento.

## Os barbantes mais comuns

| O que segura | Como soltar |
| --- | --- |
| `setInterval` | `clearInterval` |
| `AppState.addEventListener` e semelhantes | `inscricao.remove()` |
| WebSocket, posição do GPS | `close()`, `remove()` |
| Pedido de rede em andamento | `AbortController` e `abort()` |
| `Map` usado como cache no topo do arquivo | Limitar a quantidade |
| Tocador de vídeo criado à mão | `release()`, ou usar o hook, que libera sozinho |

Do `Map` ninguém desconfia. Se só entra e nada sai, ele cresce para sempre:

```ts src/cache/cache-com-limite.ts
export class CacheComLimite<V> {
  private readonly itens = new Map<string, V>();

  constructor(private readonly maximo: number) {}

  ler(chave: string): V | undefined {
    const valor = this.itens.get(chave);
    if (valor === undefined) return undefined;
    this.itens.delete(chave);
    this.itens.set(chave, valor);
    return valor;
  }

  guardar(chave: string, valor: V): void {
    this.itens.delete(chave);
    this.itens.set(chave, valor);
    if (this.itens.size > this.maximo) this.itens.delete(this.itens.keys().next().value!);
  }
}
```

O `Map` lembra a ordem de entrada. Ler um item o leva para o fim da fila. Quando passa do limite, sai o primeiro, que é o usado há mais tempo.

## Achar o culpado

1. Abra o painel **Memory** do [DevTools](/conceitos/medir-com-o-react-native-devtools) e tire uma foto da memória.
2. Entre e saia da tela suspeita dez vezes.
3. Tire outra foto e compare. Procure algo que apareça **dez vezes** a mais.
4. Abra um deles e veja quem o segura.

O painel mostra a memória do **JavaScript**. Imagens e vídeos vivem do lado nativo e não aparecem lá. Para eles, use o Profiler do Android Studio ou o modelo Allocations, em [perfil nativo](/conceitos/perfil-nativo-com-android-studio-e-instruments-no-react-native).

## Nem todo crescimento é vazamento

- A memória sobe e **desce** depois de um tempo: é o ritmo normal da limpeza.
- Sobe na primeira visita e **estaciona**: é cache.
- Sobe um tanto igual **a cada visita**: é vazamento.

O Google Play passa a cobrar isso: a partir de **fevereiro de 2027**, usar memória demais pode reduzir o destaque do aplicativo na loja. Em um aparelho de 4 GB, o limite publicado é de 2 GB com o aplicativo aberto.

Na navegação em pilha, a tela de baixo continua montada. Dez telas empilhadas são dez telas na memória, e isso está certo.

> [!sim] Escreva o desligar junto com o ligar
>
> Digitou `add`, `on`, `subscribe` ou `set`? Escreva o `return` do `useEffect` antes de continuar. Depois, a gente esquece.

> [!atencao] O sistema não avisa
>
> No celular, quem usa memória demais é **encerrado**, sem mensagem de erro no JavaScript. A pessoa diz “fechou sozinho”, e o relatório de erros não mostra nada. Desconfie de memória quando a queixa vier de aparelhos modestos.
