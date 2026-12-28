> [!definicao]
>
> O **`useReducer`** guarda o estado de uma tela e concentra **todas as regras de mudança** em uma função, o reducer. A tela conta **o que aconteceu**, e o reducer decide **o que passa a valer**.

> [!analogia] O juiz e o livro de regras
>
> Em campo, o jogador não decide que foi gol. Ele chuta, e o **juiz** consulta a regra: a bola entrou, o jogo estava valendo, não havia impedimento. Se o apito já tinha soado, o chute não conta, e ninguém precisa discutir. O toque na tela é o chute. O reducer é o juiz, e ele apita sempre igual.

```animacao
juiz-e-regras-rn
```

O funcionamento básico está em [useReducer](/conceitos/use-reducer). Aqui está o caso em que ele salva uma tela de celular.

## Quatro booleanos e dezesseis telas

Um pagamento por Pix escrito com `useState`:

```tsx antes.tsx
const [enviando, setEnviando] = useState(false);
const [codigo, setCodigo] = useState<string | null>(null);
const [pago, setPago] = useState(false);
const [erro, setErro] = useState<string | null>(null);
```

Ligado ou desligado, em quatro campos, dá **dezesseis** combinações. A tela de verdade tem **cinco**. As outras onze são defeitos esperando a vez: pago **com** erro, enviando **com** código na tela.

## Cinco fases, e só elas

```ts pagamento.ts
export type Pagamento =
  | { fase: 'escolhendo' }
  | { fase: 'enviando' }
  | { fase: 'esperando'; codigo: string; venceEm: number }
  | { fase: 'pago'; recibo: string }
  | { fase: 'falhou'; motivo: string };

export type Acao =
  | { tipo: 'tocou-em-pagar' }
  | { tipo: 'codigo-chegou'; codigo: string; venceEm: number }
  | { tipo: 'pix-caiu'; recibo: string }
  | { tipo: 'deu-errado'; motivo: string }
  | { tipo: 'olhou-o-relogio'; agora: number }
  | { tipo: 'tentar-de-novo' };

export function regras(estado: Pagamento, acao: Acao): Pagamento {
  switch (acao.tipo) {
    case 'tocou-em-pagar':
      return estado.fase === 'escolhendo' ? { fase: 'enviando' } : estado;
    case 'codigo-chegou':
      return estado.fase === 'enviando'
        ? { fase: 'esperando', codigo: acao.codigo, venceEm: acao.venceEm }
        : estado;
    case 'pix-caiu':
      return { fase: 'pago', recibo: acao.recibo };
    case 'deu-errado':
      return estado.fase === 'pago' ? estado : { fase: 'falhou', motivo: acao.motivo };
    case 'olhou-o-relogio':
      return estado.fase === 'esperando' && acao.agora >= estado.venceEm
        ? { fase: 'falhou', motivo: 'O código venceu.' }
        : estado;
    case 'tentar-de-novo':
      return estado.fase === 'falhou' ? { fase: 'escolhendo' } : estado;
  }
}
```

Leia cada `case` como uma linha do livro de regras:

- **Tocou em pagar** só vale se estava escolhendo. O segundo toque, no ônibus que balança, devolve o **mesmo** estado.
- **O Pix caiu** vale sempre, mesmo se a tela já dizia “venceu”. O dinheiro entrou, e isso ganha de tudo.
- **Deu errado** não apaga um pagamento concluído. Um aviso atrasado da rede não transforma recibo em erro.

## A tela só conta o que aconteceu

```tsx tela-de-pagamento.tsx
import { useReducer } from 'react';
import { Pressable, Text, View } from 'react-native';
import { regras } from './pagamento';

type Props = { pedirCodigo: () => Promise<{ codigo: string; venceEm: number }> };

export function TelaDePagamento({ pedirCodigo }: Props) {
  const [pagamento, avisar] = useReducer(regras, { fase: 'escolhendo' });

  const pagar = async () => {
    if (pagamento.fase !== 'escolhendo') return;
    avisar({ tipo: 'tocou-em-pagar' });
    try {
      avisar({ tipo: 'codigo-chegou', ...(await pedirCodigo()) });
    } catch {
      avisar({ tipo: 'deu-errado', motivo: 'Não conseguimos gerar o código.' });
    }
  };

  switch (pagamento.fase) {
    case 'escolhendo':
      return (
        <Pressable role="button" onPress={pagar}>
          <Text>Pagar com Pix</Text>
        </Pressable>
      );
    case 'enviando':
      return <Text>Gerando o código…</Text>;
    case 'esperando':
      return <Text selectable>{pagamento.codigo}</Text>;
    case 'pago':
      return <Text>Pago. Recibo {pagamento.recibo}</Text>;
    case 'falhou':
      return (
        <View>
          <Text role="alert">{pagamento.motivo}</Text>
          <Pressable role="button" onPress={() => avisar({ tipo: 'tentar-de-novo' })}>
            <Text>Tentar de novo</Text>
          </Pressable>
        </View>
      );
  }
}
```

Dentro de `esperando`, o TypeScript sabe que existe `codigo`. Em `pago`, sabe que não. Se amanhã nascer uma sexta fase, ele aponta o `switch` que a esqueceu.

O reducer **não busca** nada. Ele é uma conta: entra estado e ação, sai estado. A rede fica na função `pagar`.

## Testar o juiz

Como é uma função comum, o teste não precisa de tela nem de celular:

```ts pagamento.test.ts
import { regras, type Pagamento } from './pagamento';

test('o segundo toque em pagar não muda nada', () => {
  const enviando: Pagamento = { fase: 'enviando' };
  expect(regras(enviando, { tipo: 'tocou-em-pagar' })).toBe(enviando);
});

test('um erro atrasado não apaga o recibo', () => {
  const pago: Pagamento = { fase: 'pago', recibo: 'A1' };
  expect(regras(pago, { tipo: 'deu-errado', motivo: 'rede' })).toBe(pago);
});

test('o código vence pelo relógio', () => {
  const esperando: Pagamento = { fase: 'esperando', codigo: 'x', venceEm: 1000 };
  expect(regras(esperando, { tipo: 'olhou-o-relogio', agora: 999 })).toBe(esperando);
  expect(regras(esperando, { tipo: 'olhou-o-relogio', agora: 1000 }).fase).toBe('falhou');
});
```

A ação `olhou-o-relogio` recebe a hora **de fora**. Um `Date.now()` dentro do reducer daria um resultado diferente a cada chamada, e o teste dependeria da sorte. Quem a dispara é um `setInterval` ou a [volta ao aplicativo](/conceitos/hooks-proprios-no-react-native).

> [!sim] Use quando os campos dependem uns dos outros
>
> Pagamento, cadastro em etapas, gravação de áudio, chamada.

> [!nao] Um campo de texto ou um “aberto e fechado”
>
> `useState` resolve em uma linha.

> [!sim] Muitos passos, com ramos e esperas
>
> Olhe também [máquinas de estado](/conceitos/maquinas-de-estado-no-react).

> [!atencao] O juiz da tela não é o do banco
>
> Bloquear o segundo toque evita o engano comum. Mas a rede pode repetir um pedido sozinha. Quem garante **uma** cobrança só é o servidor, com uma chave que identifica a tentativa. Veja [erros, novas tentativas e tempo limite](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native).
