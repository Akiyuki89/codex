> [!definicao]
>
> O **estado do servidor** pertence a outro lugar: preços, estoque, pedidos. O aplicativo tem uma **cópia**. O **estado da tela** nasce e morre no aparelho: o texto digitado, a aba aberta. Os dois parecem variáveis iguais e se comportam de jeitos opostos.

> [!analogia] A fotografia da vitrine
>
> Você passa na padaria e fotografa a vitrine: seis sonhos, R$ 5 cada. Em casa, decide comprar. A foto é ótima para **decidir**, e não garante nada: alguém já levou três, e o preço pode ter mudado. A foto tem **hora**. Já o que você anotou no papel, “quero dois sonhos”, é seu e só muda quando você muda.

```animacao
foto-da-vitrine-rn
```

## As quatro perguntas

| Pergunta | Do servidor | Da tela |
| --- | --- | --- |
| Quem é o dono? | O servidor | A pessoa, neste celular |
| Muda sem você saber? | Sim | Não |
| Precisa esperar? | Sim, e pode falhar | Não |
| Envelhece? | Desde o segundo em que chega | Nunca |

Quando uma tela precisa de “carregando”, “erro” e “atualizado há 5 minutos”, está lidando com uma foto.

## Onde guardar cada um

| O dado | Exemplo | Ferramenta |
| --- | --- | --- |
| Foto do servidor | Barracas, produtos, pedidos | [TanStack Query](/conceitos/tanstack-query-no-react-native) |
| Só desta tela | Texto, item aberto | `useState` |
| De várias telas, só deste celular | Sacola, tema | [Context](/conceitos/estado-local-e-context-no-react-native) ou [Zustand](/conceitos/zustand-no-react-native) |
| Do endereço | Qual barraca, qual filtro | [Parâmetros](/conceitos/parametros-entre-telas-no-react-native) |
| O que se calcula dos outros | Total, quantidade, filtrados | **Nenhuma**: calcule |

A última linha é a que mais economiza defeito. Se dá para calcular, não guarde.

## A sacola que mostra o preço velho

O erro mais comum em aplicativo de compra é guardar o **produto inteiro** na sacola:

```ts O que foi guardado
[{ id: 'tomate', nome: 'Tomate', preco: 700, quantos: 2 }]
```

Na segunda, o tomate vai a R$ 9,00. A lista da feira mostra 9, a sacola mostra 7, e a pessoa descobre no pagamento. São duas verdades na mesma tela.

Guarde só **o que é da pessoa**, a escolha, e junte com a foto na hora de mostrar:

```ts somar-sacola.ts
export type Produto = { id: string; nome: string; preco: number; estoque: number };
export type Sacola = Record<string, number>;

export function montarSacola(sacola: Sacola, produtos: Produto[]) {
  const porId = new Map(produtos.map((produto) => [produto.id, produto]));

  const linhas = Object.entries(sacola).map(([id, quantos]) => {
    const produto = porId.get(id);
    if (!produto) return { id, quantos, situacao: 'saiu' as const, total: 0 };
    const situacao = produto.estoque >= quantos ? ('ok' as const) : ('falta' as const);
    return { id, quantos, situacao, nome: produto.nome, total: produto.preco * quantos };
  });

  return { linhas, total: linhas.reduce((soma, linha) => soma + linha.total, 0) };
}
```

Com `{ tomate: 2, queijo: 1 }`, tomate a 700 centavos e o queijo fora da lista, sai:

```json Resultado
{
  "linhas": [
    { "id": "tomate", "quantos": 2, "situacao": "ok", "nome": "Tomate", "total": 1400 },
    { "id": "queijo", "quantos": 1, "situacao": "saiu", "total": 0 }
  ],
  "total": 1400
}
```

O tomate subiu? A foto nova chega, a conta é refeita, e o total muda sozinho. O queijo saiu de linha? A tela sabe e pode **dizer**, em vez de falhar no pagamento.

## A cópia que ninguém pediu

```tsx copia.tsx
const { data } = useQuery(opcoesDaBarraca(id));
const [nome, setNome] = useState('');
useEffect(() => { if (data) setNome(data.nome); }, [data]);
```

Agora há dois nomes. Quando a foto é atualizada, o efeito **apaga** o que a pessoa estava digitando.

> [!sim] Para mostrar, leia direto da foto
>
> `data.nome`, sem `useState` nem efeito.

> [!sim] Para editar, faça um rascunho
>
> Copie **uma vez**, quando a pessoa toca em “Editar”. A partir dali, o rascunho é dela, até salvar.

```tsx editar-nome.tsx
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

type Props = { nome: string; salvar: (nome: string) => void };

export function EditarNome({ nome, salvar }: Props) {
  const [rascunho, setRascunho] = useState<string | null>(null);

  if (rascunho === null) {
    return (
      <Pressable role="button" accessibilityHint="Toque para editar" onPress={() => setRascunho(nome)}>
        <Text>{nome}</Text>
      </Pressable>
    );
  }

  const concluir = () => {
    salvar(rascunho.trim());
    setRascunho(null);
  };

  return (
    <View>
      <TextInput accessibilityLabel="Nome da barraca" value={rascunho} onChangeText={setRascunho} autoFocus />
      <Pressable role="button" onPress={concluir}>
        <Text>Salvar</Text>
      </Pressable>
    </View>
  );
}
```

`rascunho` nulo quer dizer “não estou editando”. Uma foto nova pode chegar à vontade: ela não toca no rascunho.

> [!atencao] Quem decide o preço é o servidor
>
> O total na tela é uma **previsão**. Ao fechar o pedido, mande os identificadores e as quantidades, e nunca o total. O servidor recalcula. Se der diferente, ele responde o valor novo, e a tela pergunta antes de cobrar.
