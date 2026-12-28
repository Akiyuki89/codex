> [!definicao]
>
> O **token de acesso** é o passe que o aplicativo mostra a cada pedido, e vale **poucos minutos**. O **token de renovação** serve só para buscar um passe novo, vale **semanas** e precisa de cofre. Assim, um passe perdido vale pouco.

> [!analogia] O ingresso e a carteirinha
>
> No clube, o **ingresso do dia** fica no pescoço, à vista. Se cair no chão, amanhã já não vale. A **carteirinha de sócio** fica em casa, na gaveta. Ela não abre a piscina: só serve no balcão, para pegar o ingresso de hoje. Perder a carteirinha é sério, e o clube cancela na hora.

```animacao
carteirinha-rn
```

## Onde guardar

| Lugar | Acesso | Renovação |
| --- | --- | --- |
| Memória, em uma variável | Sim | Some ao fechar |
| `expo-secure-store` | Pode | **Sim** |
| `AsyncStorage`, MMKV sem chave | Não | Não |

O cofre está explicado em [dados sensíveis com SecureStore](/conceitos/dados-sensiveis-com-securestore-no-react-native).

## Cinco pedidos, uma renovação

A tela inicial faz cinco pedidos ao mesmo tempo. O passe venceu. Os cinco voltam com **401**, que quer dizer “não sei quem você é”. Se cada um pedir renovação, há um acidente. O servidor que **troca** o token de renovação a cada uso aceita o primeiro e vê os outros quatro usando um token já gasto. Parece roubo, e ele encerra a sessão.

```ts src/conta/sessao.ts
export type Tokens = { acesso: string; renovacao: string };

export type Dependencias = {
  ler: () => Promise<string | null>;
  guardar: (renovacao: string) => Promise<void>;
  apagar: () => Promise<void>;
  trocar: (renovacao: string) => Promise<Tokens | 'recusado'>;
  aoSair: () => void;
};

export function criarSessao(dep: Dependencias) {
  let acesso: string | undefined;
  let emAndamento: Promise<string | undefined> | undefined;

  async function buscarNovo(): Promise<string | undefined> {
    const renovacao = await dep.ler();
    const novos = renovacao ? await dep.trocar(renovacao) : 'recusado';
    if (novos === 'recusado') {
      acesso = undefined;
      await dep.apagar();
      dep.aoSair();
      return undefined;
    }
    await dep.guardar(novos.renovacao);
    acesso = novos.acesso;
    return acesso;
  }

  function renovar(vencido?: string): Promise<string | undefined> {
    if (acesso && acesso !== vencido) return Promise.resolve(acesso);
    emAndamento ??= buscarNovo().finally(() => {
      emAndamento = undefined;
    });
    return emAndamento;
  }

  return {
    async pedir(url: string, opcoes: RequestInit = {}): Promise<Response> {
      const enviar = (token?: string) => {
        const headers = new Headers(opcoes.headers);
        if (token) headers.set('Authorization', `Bearer ${token}`);
        return fetch(url, { ...opcoes, headers });
      };

      const usado = acesso ?? (await renovar());
      const resposta = await enviar(usado);
      if (resposta.status !== 401 || !usado) return resposta;

      const novo = await renovar(usado);
      return novo ? enviar(novo) : resposta;
    },
  };
}
```

O segredo é a linha do `emAndamento ??=`. O primeiro que chega começa a renovação. Os outros recebem **a mesma promessa** e esperam por ela.

E a linha do `acesso !== vencido` cuida do atrasado: se o 401 dele chegou depois que outro já renovou, ele usa o passe novo em vez de pedir mais um.

## Ligar ao aparelho

```ts src/conta/sessao-no-aparelho.ts
import * as SecureStore from 'expo-secure-store';
import { criarSessao, type Tokens } from './sessao';

const CHAVE = 'renovacao';
const API = 'https://api.exemplo.com.br';

async function trocar(renovacao: string): Promise<Tokens | 'recusado'> {
  const resposta = await fetch(`${API}/sessao/renovar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ renovacao }),
  });
  if (resposta.status === 400 || resposta.status === 401) return 'recusado';
  if (!resposta.ok) throw new Error(`Renovação falhou: ${resposta.status}`);
  return resposta.json();
}

export const sessao = criarSessao({
  ler: () => SecureStore.getItemAsync(CHAVE),
  guardar: (valor) =>
    SecureStore.setItemAsync(CHAVE, valor, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }),
  apagar: () => SecureStore.deleteItemAsync(CHAVE),
  trocar,
  aoSair: () => {},
});
```

Compare as duas respostas ruins. **Recusado** encerra a sessão. **Falhou**, por falta de rede ou servidor fora do ar, lança um erro e **mantém** a pessoa dentro. Confundir as duas expulsa todo mundo a cada queda de internet.

O `WHEN_UNLOCKED_THIS_DEVICE_ONLY` impede que o token vá para outro iPhone junto com a cópia de segurança.

## O que os testes mostraram

| Situação | Renovações | Resultado |
| --- | --- | --- |
| 5 pedidos juntos com passe vencido | 1 | Os 5 respondem 200 |
| Renovação recusada | 1 | Cofre apagado, uma saída só |
| Sem rede na hora de renovar | 1 | Erro, e a sessão continua |

## A troca a cada uso

A RFC 9700 pede uma de duas proteções para aplicativos: amarrar o token de renovação ao aparelho, ou **trocá-lo a cada uso**. A segunda é a mais comum. O lado do servidor está em [refresh token no Express](/conceitos/refresh-token-no-express).

Ela tem um risco: o servidor trocou, mas a resposta se perdeu no túnel. O aplicativo ficou com o token velho. Um bom servidor aceita o anterior por alguns segundos, para esse caso.

> [!nao] Olhar a data dentro do token para decidir
>
> O relógio do celular pode estar errado, e o servidor pode ter cancelado antes. Use a data só como dica, para renovar um pouco antes. Quem decide é o **401**.

> [!atencao] Token não é lugar de dado pessoal
>
> O conteúdo de muitos tokens é só codificado, e qualquer um lê. Não o registre em mensagens de erro nem o mande a serviços de relatório. Apague o cabeçalho `Authorization` antes de registrar um pedido.
