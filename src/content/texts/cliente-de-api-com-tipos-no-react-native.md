> [!definicao]
>
> Um **cliente de API** é a parte do aplicativo por onde passam **todos** os pedidos ao servidor. Ele põe o endereço e o token, confere se a resposta tem o formato esperado e transforma falhas em erros que a tela entende.

> [!analogia] A recepcionista que fala duas línguas
>
> A empresa negocia com gente do mundo todo. Em vez de cada funcionário tentar falar mandarim, há **uma recepcionista** que traduz. Ela conhece o crachá, sabe a quem ligar, e quando chega um papel com campo faltando ela o **devolve na porta**. Lá dentro, todo mundo recebe tudo em português e completo. Se o crachá dela vence, ela renova e volta ao balcão.

```animacao
recepcionista-rn
```

## O tipo que mente

```ts promessa.ts
const produto: Produto = await resposta.json();
```

O TypeScript **acredita**. Ele não vê a resposta: some quando o aplicativo roda. Se o servidor passar a mandar `"preco": "7.00"`, em texto, nada acusa aqui. O defeito aparece três telas depois, como um total de `NaN`.

Diga o formato com o [Zod](/conceitos/validacao-de-formularios-com-zod) e o tipo sai dele, sem escrever duas vezes:

```ts src/api/formatos.ts
import { z } from 'zod';

export const Produto = z.object({
  id: z.string(),
  nome: z.string(),
  preco: z.number().int(),
  foto: z.url().nullable().catch(null),
});

export type Produto = z.infer<typeof Produto>;
```

O `catch(null)` é uma escolha: uma foto com endereço ruim não derruba a lista. Um preço ruim derruba, e deve.

## A recepcionista

```ts src/api/cliente.ts
import { z } from 'zod';

export class ErroDaApi extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = 'ErroDaApi';
  }
}

type Sessao = {
  token: () => string | null;
  renovar: () => Promise<string | null>;
  sair: () => Promise<void>;
};

type Opcoes<T> = {
  formato: z.ZodType<T>;
  metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  corpo?: unknown;
  sinal?: AbortSignal;
  cabecalhos?: Record<string, string>;
};

const FormatoDoErro = z.object({ codigo: z.string(), mensagem: z.string() });

export function criarApi(base: string, sessao: Sessao) {
  let renovando: Promise<string | null> | null = null;

  const enviar = (caminho: string, opcoes: Opcoes<unknown>, token: string | null) =>
    fetch(base + caminho, {
      method: opcoes.metodo ?? 'GET',
      signal: opcoes.sinal,
      headers: {
        Accept: 'application/json',
        ...(opcoes.corpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...opcoes.cabecalhos,
      },
      body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
    });

  const tokenNovo = (usado: string) => {
    const atual = sessao.token();
    if (atual !== usado) return Promise.resolve(atual);
    renovando ??= sessao.renovar().finally(() => {
      renovando = null;
    });
    return renovando;
  };

  return async function pedir<T>(caminho: string, opcoes: Opcoes<T>): Promise<T> {
    const token = sessao.token();
    let resposta = await enviar(caminho, opcoes, token);

    if (resposta.status === 401 && token) {
      const novo = await tokenNovo(token);
      if (novo) resposta = await enviar(caminho, opcoes, novo);
      if (!novo || resposta.status === 401) await sessao.sair();
    }

    const corpo: unknown = await resposta.json().catch(() => undefined);

    if (!resposta.ok) {
      const { data } = FormatoDoErro.safeParse(corpo);
      throw new ErroDaApi(resposta.status, data?.codigo ?? 'desconhecido', data?.mensagem ?? 'Algo deu errado.');
    }

    const lido = opcoes.formato.safeParse(corpo);
    if (!lido.success) throw new ErroDaApi(resposta.status, 'formato', z.prettifyError(lido.error));
    return lido.data;
  };
}
```

Parece muito. São quatro trabalhos, e cada um resolve um problema real:

1. **`enviar`** monta o pedido sempre do mesmo jeito.
2. **O 401** quer dizer “crachá vencido”. Ele pede um novo e **repete** o pedido. A pessoa não percebe. Se não der, chama `sair()`, e as [rotas protegidas](/conceitos/rotas-protegidas-por-login-no-react-native) levam ao login.
3. **O erro do servidor** vira um `ErroDaApi`, com um **código** para o programa e uma **mensagem** para a pessoa.
4. **O formato** é conferido na porta.

Quem chama não vê nada disso:

```ts src/api/produtos.ts
import { z } from 'zod';
import type { criarApi } from '@/api/cliente';
import { Produto } from '@/api/formatos';

type Pedir = ReturnType<typeof criarApi>;

export const produtosDaBarraca = (pedir: Pedir, id: string, sinal?: AbortSignal) =>
  pedir(`/barracas/${encodeURIComponent(id)}/produtos`, { formato: z.array(Produto), sinal });
```

## Cinco pedidos, um crachá

Ao voltar para o aplicativo depois de uma hora, a tela dispara cinco pedidos, e os cinco recebem 401. Se cada um renovasse, seriam cinco renovações, e o servidor, que costuma trocar a chave a cada uso, recusaria quatro e **derrubaria a sessão**.

A variável `renovando` guarda a renovação **em andamento**, e os outros esperam a mesma. Foi o que o teste contou:

```text Cinco pedidos com o token vencido
pedidos enviados:   10   (5 recusados, 5 repetidos)
renovações:         1
```

O `tokenNovo` cobre ainda um caso fino: o quinto 401 chegou **depois** de a renovação acabar. Se o token de agora já é outro, basta usá-lo.

## Quando o formato não bate

A mensagem do `z.prettifyError` diz onde procurar. Com o preço em texto, saiu isto:

```text ErroDaApi, código formato
✖ Invalid input: expected number, received string
  → at [0].preco
```

> [!sim] Mande isso ao seu [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-react-native)
>
> É o servidor que mudou sem avisar, e você quer saber antes das pessoas.

> [!nao] Mostrar isso na tela
>
> Para a pessoa, basta “não conseguimos carregar os produtos”.

> [!sim] Gere os formatos quando a API tem um contrato
>
> Com um arquivo [OpenAPI](/conceitos/openapi-no-express), ferramentas escrevem os tipos e os formatos por você.

> [!atencao] O aplicativo antigo continua lá
>
> Você troca o servidor em um minuto. O aplicativo instalado, não: há gente com a versão de um ano atrás. Campo **novo** não atrapalha, porque o Zod ignora o que não conhece. Campo **renomeado** quebra todos os antigos. Mantenha os dois nomes por um bom tempo.
