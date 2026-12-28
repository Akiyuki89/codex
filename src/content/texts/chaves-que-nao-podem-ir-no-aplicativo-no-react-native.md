> [!definicao]
>
> Um **segredo** no aplicativo não é segredo. O pacote é entregue a cada pessoa que o instala, e dá para abri-lo com ferramentas comuns. Chaves que dão poder ficam no **servidor**, e o aplicativo pede a ele.

> [!analogia] A chave debaixo do tapete
>
> Todo mundo já escondeu a chave de casa **debaixo do tapete**. Parece esperto, até lembrar que é o primeiro lugar que alguém olha. Trocar o tapete pelo vaso não muda nada: a chave continua do **lado de fora**. O jeito é deixar com o porteiro, que olha quem pede antes de abrir.

```animacao
tapete-rn
```

## Achar a chave

Exportamos um aplicativo com uma variável de ambiente no código:

```tsx src/telas/mapa.tsx
import { Text } from 'react-native';

export function Mapa() {
  return <Text>{process.env.EXPO_PUBLIC_CHAVE_DO_MAPA}</Text>;
}
```

Depois procuramos o valor no arquivo já compilado para bytecode:

```bash
npx expo export --platform android
grep -a -c 'chave-de-exemplo-123' dist/_expo/static/js/android/*.hbc
```

```text Saída
1
```

Estava lá, em texto puro. O Hermes traduz as **instruções**, mas os textos continuam legíveis. O arquivo `.hbc` vai dentro do APK, que é um arquivo compactado comum.

> [!nao] “Mas está no .env”
>
> O `.env` protege do **repositório**. Na hora de gerar o aplicativo, o Expo troca `process.env.EXPO_PUBLIC_…` pelo valor. O mesmo vale para `extra` no `app.json` e para bibliotecas de configuração.

## Que chave é essa?

```ramos
O que alguém faria com ela?
A chave
├── Gasta o meu dinheiro (IA, SMS, mapas sem limite): servidor
├── Lê ou muda dados de outras pessoas: servidor
├── Assina ou valida algo (pagamento, token): servidor
└── Só identifica o aplicativo, e o painel deixa restringir: pode ir
```

| Exemplo | Pode ir? |
| --- | --- |
| Endereço da sua API | Sim |
| `clientId` do [OAuth](/conceitos/login-com-oauth-e-pkce-no-react-native) | Sim, não é segredo |
| Chave de mapa restrita ao pacote e à assinatura do aplicativo | Sim, com limite de gasto |
| `clientSecret`, senha de banco, chave de serviço de IA | **Nunca** |

## O servidor no meio

O aplicativo pede ao seu servidor. O servidor confere quem é, limita e usa a chave. Pode ser uma rota do próprio Expo Router:

```ts src/app/api/sugestao+api.ts
import { quemEsta } from '../../servidor/sessao';
import { podePedir } from '../../servidor/limite';

export async function POST(request: Request): Promise<Response> {
  const pessoa = await quemEsta(request);
  if (!pessoa) return Response.json({ erro: 'Entre na conta' }, { status: 401 });
  if (!podePedir(pessoa.id)) return Response.json({ erro: 'Espere um pouco' }, { status: 429 });

  const { produto } = (await request.json()) as { produto?: unknown };
  if (typeof produto !== 'string' || produto.length > 80) {
    return Response.json({ erro: 'Produto inválido' }, { status: 400 });
  }

  const resposta = await fetch('https://servico.exemplo.com.br/receitas', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.CHAVE_DAS_RECEITAS}` },
    body: JSON.stringify({ produto }),
  });
  if (!resposta.ok) return Response.json({ erro: 'Tente mais tarde' }, { status: 502 });
  return Response.json(await resposta.json());
}
```

```ts src/servidor/limite.ts
const usos = new Map<string, number[]>();

export function podePedir(pessoa: string, agora = Date.now(), maximo = 10, janelaMs = 60_000): boolean {
  const recentes = (usos.get(pessoa) ?? []).filter((momento) => agora - momento < janelaMs);
  if (recentes.length >= maximo) return false;
  usos.set(pessoa, [...recentes, agora]);
  return true;
}
```

```ts src/servidor/sessao.ts
export async function quemEsta(request: Request): Promise<{ id: string } | undefined> {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  return token === 'passe-de-teste' ? { id: 'cida' } : undefined;
}
```

- **`CHAVE_DAS_RECEITAS`** não tem o começo `EXPO_PUBLIC_`. Ela existe só no servidor.
- **O limite** impede que uma conta gaste tudo. Este, em memória, é de exemplo; com mais de um servidor, use um armazenamento comum.
- **A rota não repassa** qualquer pedido. Ela aceita um nome de produto, e só. Um repasse aberto é a chave no tapete de novo, em outro endereço.

O `quemEsta` aqui é de mentira, para o exemplo funcionar sozinho. O de verdade valida o [token](/conceitos/guardar-e-renovar-tokens-no-react-native).

## Já foi publicada

1. **Troque a chave agora**, no painel do serviço. Atualizar o aplicativo não resolve: as versões antigas estão por aí.
2. Veja o uso e a cobrança desde a publicação.
3. Ponha o servidor no meio e publique a versão nova.
4. Só então desligue a chave antiga, se ela ainda estiver de pé para não quebrar quem não atualizou.

A ordem entre 1 e 4 depende do estrago possível. Se a chave gasta dinheiro ou expõe pessoas, desligue já e aceite a quebra.

O mesmo problema no código-fonte está em [segredos no repositório](/conceitos/segredos-no-repositorio).

> [!sim] Faça o teste do grep na esteira
>
> Depois de exportar, procure os começos conhecidos das chaves dos serviços que você usa. Achou? A publicação para.

> [!atencao] Embaralhar não resolve
>
> Partir a chave em pedaços, cifrar no aplicativo ou guardar no código nativo só dá mais trabalho a quem procura. Para usá-la, o aplicativo precisa juntá-la, e nessa hora ela aparece. E há um atalho: olhar o pedido que sai pela rede.
