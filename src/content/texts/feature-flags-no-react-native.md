> [!definicao]
>
> Uma **feature flag**, ou chave, é um valor que vem do servidor e diz se uma parte do aplicativo está **ligada**. O código novo já está instalado, escondido. A chave decide quem o vê. O conceito geral está em [feature flags](/conceitos/feature-flags). Aqui interessa o que muda no celular.

> [!analogia] O quadro de disjuntores
>
> A casa está pronta, com toda a fiação na parede. No **quadro**, cada disjuntor liga um cômodo. O chuveiro deu problema? Você desliga **só ele**, em um segundo, sem quebrar a parede nem apagar a casa. E, quando o eletricista instala algo novo, deixa desligado até testar.

```animacao
disjuntores-rn
```

## Por que no celular pesa mais

Um site com defeito volta à versão anterior em minutos. Um aplicativo, não. A correção passa pela revisão da loja, e depois cada pessoa ainda precisa atualizar. Quem tem a versão com defeito **continua com ela**. A chave é o único jeito de desligar algo que já está no aparelho dos outros.

## As chaves, com tipo e padrão

```ts src/chaves/chaves.ts
import { z } from 'zod';

const chave = z.object({ ligada: z.boolean(), porcento: z.number().min(0).max(100) });
const DESLIGADA = { ligada: false, porcento: 0 };

/** Uma linha por chave. O comentário diz quando ela sai do código. */
export const Chaves = z.object({
  pagamentoPorPix: chave.catch(DESLIGADA), // sai em 01/03/2027
  mapaNovo: chave.catch(DESLIGADA), // sai em 15/02/2027
});

export type Chaves = z.infer<typeof Chaves>;
export type NomeDaChave = keyof Chaves;

export const PADRAO: Chaves = Chaves.parse({});
```

O `catch` é a parte importante. Se o servidor esquecer uma chave ou mandar `"sim"` no lugar de `true`, **aquela** chave fica desligada, e as outras continuam valendo. Um erro de digitação no painel não pode derrubar o aplicativo.

## Sempre a mesma pessoa

“Liberar para 10%” não pode ser um sorteio a cada abertura. A tela mudaria todo dia. Transforme o identificador da pessoa em um número fixo entre 0 e 99:

```ts src/chaves/esta-ligada.ts
import type { Chaves, NomeDaChave } from './chaves';

/** FNV-1a: embaralha um texto em um número, sempre o mesmo para o mesmo texto. */
function embaralhar(texto: string): number {
  let numero = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    numero = Math.imul(numero ^ texto.charCodeAt(i), 0x01000193);
  }
  return numero >>> 0;
}

export const lugarNaFila = (nome: NomeDaChave, pessoaId: string): number => embaralhar(`${nome}:${pessoaId}`) % 100;

export function estaLigada(chaves: Chaves, nome: NomeDaChave, pessoaId: string): boolean {
  const { ligada, porcento } = chaves[nome];
  return ligada && lugarNaFila(nome, pessoaId) < porcento;
}
```

Passar de 10 para 25 **acrescenta** gente: quem já via continua vendo. E o nome da chave entra na conta para que os azarados não sejam sempre os mesmos. Sorteamos cem mil identificadores e contamos:

| Pedido | Receberam |
| --- | --- |
| 10% | 10.067 pessoas |
| 25% | 24.933 pessoas |
| As duas chaves a 10% ao mesmo tempo | 990 pessoas |

A última linha é o que se espera do acaso: 10% de 10% é 1%.

## Abrir sem esperar

A tela inicial não pode depender da rede. Ela abre com o que tem, e o valor novo chega depois:

```ts src/chaves/buscar-chaves.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Chaves, PADRAO } from './chaves';

const GUARDADAS = 'chaves';

export async function chavesGuardadas(): Promise<Chaves> {
  try {
    return Chaves.parse(JSON.parse((await AsyncStorage.getItem(GUARDADAS)) ?? '{}'));
  } catch {
    return PADRAO;
  }
}

/** Chame ao abrir e ao voltar para o aplicativo. Se falhar, nada muda. */
export async function atualizarChaves(endereco: string): Promise<void> {
  try {
    const resposta = await fetch(`${endereco}/chaves`, { signal: AbortSignal.timeout(5000) });
    if (!resposta.ok) return;
    await AsyncStorage.setItem(GUARDADAS, JSON.stringify(Chaves.parse(await resposta.json())));
  } catch {
    // sem rede: continua valendo a cópia guardada
  }
}
```

Repare que `atualizarChaves` **grava** e não mexe na tela. O valor novo vale na próxima abertura. Uma chave que muda no meio da compra troca o botão debaixo do dedo da pessoa.

> [!sim] Uma exceção
>
> A chave que existe para **desligar um defeito** deve valer na hora. Vale separar as duas: “lançar” espera a próxima abertura, “emergência” não.

## A chave apodrece

Cada chave dobra os caminhos do código. Com dez, são mais de mil combinações, e ninguém testou todas. Por isso a **data** no comentário. Chegou a 100% e está tudo bem há um mês? Apague a chave e o caminho velho.

> [!nao] Esconder segredo atrás de chave
>
> O código desligado está dentro do pacote, e qualquer pessoa pode lê-lo. Chave não protege preço, promoção surpresa nem permissão. Quem autoriza é o servidor.

> [!nao] Esconder uma função da revisão da loja
>
> A App Store proíbe funções escondidas ou adormecidas, e a regra diz que tentar ocultá-las pode tirar o aplicativo da loja. Conte nas notas da revisão o que cada chave liga.

> [!atencao] Desligar também precisa de teste
>
> A chave de emergência que ninguém nunca apertou costuma não funcionar. Antes de lançar, publique para o time, desligue pelo servidor e veja a tela voltar ao normal em um aparelho de verdade. **Sem reinstalar.**
