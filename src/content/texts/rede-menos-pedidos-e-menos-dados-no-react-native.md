> [!definicao]
>
> Na rede do celular, o que demora é a **viagem**, mais do que a carga. Otimizar é viajar **menos vezes** e levar **só o necessário** em cada viagem.

> [!analogia] A carona para o trabalho
>
> Vinte colegas moram na mesma rua. Se cada um vai com o seu carro, são vinte viagens. Se um carro leva um, volta e busca o outro, ninguém trabalha hoje. Uma **van** leva todos de uma vez. E a van anda melhor sem a mudança da casa no bagageiro: cada um leva só **a mochila**.

```animacao
carona-rn
```

## A fila de viagens

A tela precisa de 20 produtos. Montamos um servidor que demora 100 ms para responder, imitando a viagem, e medimos no Node:

| Como | Pedidos | Tempo |
| --- | --- | --- |
| Um depois do outro | 20 | 2.020 ms |
| Todos ao mesmo tempo | 20 | 105 ms |
| Um pedido com os 20 | 1 | 101 ms |

A primeira linha é o `await` dentro do laço:

```ts src/dados/detalhes.ts
export type Produto = { id: string; nome: string; centavos: number };
export type Buscar = <T>(caminho: string) => Promise<T>;

export async function detalhesEmFila(buscar: Buscar, ids: string[]): Promise<Produto[]> {
  const produtos: Produto[] = [];
  for (const id of ids) produtos.push(await buscar<Produto>(`/produtos/${id}`));
  return produtos;
}

export function detalhesEmLote(buscar: Buscar, ids: string[]): Promise<Produto[]> {
  if (ids.length === 0) return Promise.resolve([]);
  const lista = ids.map(encodeURIComponent).join(',');
  return buscar<Produto[]>(`/produtos?ids=${lista}`);
}
```

“Ao mesmo tempo” empatou no nosso teste, mas não se anime. Cada pedido gasta bateria, conexão e trabalho do servidor. E um dos vinte falhar é bem mais provável do que um falhar em um.

## A cascata escondida

Nem sempre há um laço à vista. Aqui, um componente espera o outro:

**Três viagens sem precisar**

```fluxo
Tela da banca busca a banca
Só então monta a lista, que busca os produtos
Só então cada linha busca o preço
```

O conserto é pedir **no alto** e de uma vez: a tela busca o que as partes precisam, ou o servidor oferece uma resposta feita para ela.

## Menos carga

Uma lista de 200 produtos, em JSON, com todos os campos e só com os três que a tela mostra:

| | Sem compressão | Com gzip |
| --- | --- | --- |
| Todos os campos, 200 itens | 66,5 KB | 3,7 KB |
| Três campos, 200 itens | 11,2 KB | 1,7 KB |
| Três campos, 20 itens | 1,1 KB | 0,3 KB |

Nossos dados eram repetitivos, então a compressão parece melhor do que será com os seus. A **ordem** é a que vale: comprimir ajuda muito, escolher campos e páginas ajuda sempre.

Confira se o **servidor** comprime. No aplicativo não há o que fazer: Android e iOS já pedem a resposta comprimida e a abrem sozinhos.

## Não pedir de novo

```ramos
A resposta que já tenho serve?
Preciso das bancas
├── Busquei há menos de um minuto: use a guardada
├── Busquei antes: mostre a guardada e confira por trás
└── Nunca busquei: peça
```

O [TanStack Query](/conceitos/tanstack-query-no-react-native) faz isso com o `staleTime`. E duas partes da tela pedindo a mesma coisa viram **um** pedido.

Na conferência, o servidor pode responder “não mudou” sem mandar a lista. É a resposta **304**: o aplicativo devolve a etiqueta que recebeu, a `ETag`, e só recebe os dados se ela for outra.

## Buscar enquanto digita

Uma busca por letra faz seis pedidos para “tomate”, e cinco são jogados fora. Espere a pessoa **parar de digitar**:

```ts src/dados/use-valor-parado.ts
import { useEffect, useState } from 'react';

export function useValorParado<T>(valor: T, esperaMs = 300): T {
  const [parado, setParado] = useState(valor);

  useEffect(() => {
    const relogio = setTimeout(() => setParado(valor), esperaMs);
    return () => clearTimeout(relogio);
  }, [valor, esperaMs]);

  return parado;
}
```

Cada letra cancela o relógio da anterior. Só quando passam 300 ms sem mudança o valor é entregue. Ele é diferente do `useDeferredValue`, que adia **desenho**, e não pedido.

## Dados pagos

Na rede móvel, a pessoa pode pagar pelo que você baixa.

- Vídeo não toca sozinho fora do Wi-Fi.
- Pré-carregue a próxima página, e não as dez seguintes.
- O `expo-network` diz se a conexão é Wi-Fi ou móvel, em [saber se há conexão](/conceitos/saber-se-ha-conexao-no-react-native).

> [!sim] Abra o painel Network uma vez por semana
>
> Use a tela principal por um minuto e conte os pedidos. Quase sempre há um repetido que ninguém sabia que existia.

> [!atencao] O lote tem limite
>
> Mil `ids` em um endereço passam do tamanho que alguns servidores aceitam. Combine um máximo, como 50, e divida. E pense no erro: se um produto do lote não existe, os outros 49 ainda devem voltar.
