> [!definicao]
>
> Uma **entidade** é algo que o negócio reconhece pelo nome, junto com as regras que valem **sempre**: uma encomenda tem itens, total e respeita o mínimo. Um **caso de uso** é uma **tarefa** de quem usa, do começo ao fim: fechar a encomenda, cancelar a encomenda.

> [!analogia] O bilhete e a viagem
>
> O **bilhete** do metrô tem as regras dele: vale uma viagem, tem data, não serve depois de usado. Isso é verdade na catraca, na bilheteria ou no seu bolso. A **viagem** é outra coisa. É uma sequência: passar na catraca, descer, esperar, embarcar. A viagem usa o bilhete e confia nas regras dele. O bilhete não sabe para onde você vai.

```animacao
metro-rn
```

## A entidade

```ts src/encomendas/dominio/encomenda.ts
import { certo, errado, type Resultado } from '@/comum/resultado';

export type Item = { produtoId: string; nome: string; centavos: number; quantidade: number };
export type Barraca = { id: string; nome: string; fechaAs: number; minimoEmCentavos: number };

export type Encomenda = {
  readonly id: string;
  readonly barracaId: string;
  readonly itens: readonly Item[];
  readonly totalEmCentavos: number;
  readonly feitaEm: Date;
};

export type Recusa =
  | { tipo: 'sacola-vazia' }
  | { tipo: 'barraca-fechada'; fechouAs: number }
  | { tipo: 'abaixo-do-minimo'; faltamCentavos: number };

export const totalEmCentavos = (itens: readonly Item[]): number =>
  itens.reduce((soma, item) => soma + item.centavos * item.quantidade, 0);

export function criarEncomenda(id: string, barraca: Barraca, itens: readonly Item[], agora: Date): Resultado<Encomenda, Recusa> {
  if (itens.length === 0) return errado({ tipo: 'sacola-vazia' });
  if (agora.getHours() >= barraca.fechaAs) return errado({ tipo: 'barraca-fechada', fechouAs: barraca.fechaAs });

  const total = totalEmCentavos(itens);
  const faltamCentavos = barraca.minimoEmCentavos - total;
  if (faltamCentavos > 0) return errado({ tipo: 'abaixo-do-minimo', faltamCentavos });

  return certo({ id, barracaId: barraca.id, itens, totalEmCentavos: total, feitaEm: agora });
}
```

Três decisões estão aí:

- **Nasce válida.** O único jeito de ter uma `Encomenda` é passar por `criarEncomenda`. Quem recebe uma não precisa conferir de novo.
- **Dinheiro em centavos.** Em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`. Número inteiro não tem esse problema.
- **A recusa explica.** Ela diz *quanto falta*, e não só “não pode”. O tipo `Resultado` está em [erros como valores](/conceitos/erros-como-valores-no-react-native).

Não há classe. Em TypeScript, um tipo e funções bastam, e o objeto simples combina com o estado do React.

## O caso de uso

```ts src/encomendas/aplicacao/fechar-encomenda.ts
import { certo, errado, type Resultado } from '@/comum/resultado';
import { type Barraca, criarEncomenda, type Encomenda, type Item, type Recusa } from '../dominio/encomenda';

export type FalhaNoEnvio = { tipo: 'sem-internet' } | { tipo: 'servidor-recusou' };

export type Portas = {
  sacola: { ler(): Promise<Item[]>; esvaziar(): Promise<void> };
  encomendas: { enviar(encomenda: Encomenda): Promise<Resultado<void, FalhaNoEnvio>> };
  agora(): Date;
  novoId(): string;
};

export const fecharEncomenda =
  (portas: Portas) =>
  async (barraca: Barraca): Promise<Resultado<Encomenda, Recusa | FalhaNoEnvio>> => {
    const itens = await portas.sacola.ler();

    const encomenda = criarEncomenda(portas.novoId(), barraca, itens, portas.agora());
    if (!encomenda.ok) return encomenda;

    const envio = await portas.encomendas.enviar(encomenda.valor);
    if (!envio.ok) return errado(envio.erro);

    await portas.sacola.esvaziar();
    return certo(encomenda.valor);
  };
```

Leia em voz alta: lê a sacola, cria a encomenda, envia, esvazia. É a história que você contaria a um colega. E a ordem **é** a regra aqui: a sacola só é esvaziada depois que o envio deu certo.

A função recebe primeiro as `portas` e devolve outra, pronta para a tela. Quem monta é a [injeção de dependência](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native).

## O teste conta a mesma história

```ts src/encomendas/aplicacao/fechar-encomenda.test.ts
import { certo, errado } from '@/comum/resultado';
import type { Item } from '../dominio/encomenda';
import { type FalhaNoEnvio, fecharEncomenda } from './fechar-encomenda';

const barraca = { id: '7', nome: 'Banca da Zuleide', fechaAs: 13, minimoEmCentavos: 1000 };
const uva: Item = { produtoId: 'uva', nome: 'Uva', centavos: 899, quantidade: 2 };

function montar({ itens = [uva], hora = 9, falha }: { itens?: Item[]; hora?: number; falha?: FalhaNoEnvio } = {}) {
  let sacola = itens;
  const enviadas: string[] = [];
  const fechar = fecharEncomenda({
    sacola: { ler: async () => sacola, esvaziar: async () => void (sacola = []) },
    encomendas: { enviar: async (e) => (falha ? errado(falha) : (enviadas.push(e.id), certo(undefined))) },
    agora: () => new Date(2026, 11, 28, hora),
    novoId: () => 'e1',
  });
  return { fechar, enviadas, sacola: () => sacola };
}

test('envia e esvazia a sacola', async () => {
  const { fechar, enviadas, sacola } = montar();
  expect(await fechar(barraca)).toMatchObject({ ok: true, valor: { totalEmCentavos: 1798 } });
  expect(enviadas).toEqual(['e1']);
  expect(sacola()).toEqual([]);
});

test('se o envio falha, a sacola continua cheia', async () => {
  const { fechar, sacola } = montar({ falha: { tipo: 'sem-internet' } });
  expect(await fechar(barraca)).toEqual(errado({ tipo: 'sem-internet' }));
  expect(sacola()).toEqual([uva]);
});

test('às 13h não envia nada', async () => {
  const { fechar, enviadas } = montar({ hora: 13 });
  expect(await fechar(barraca)).toEqual(errado({ tipo: 'barraca-fechada', fechouAs: 13 }));
  expect(enviadas).toEqual([]);
});
```

O segundo teste é aquele defeito da [tela que fazia tudo](/conceitos/por-que-separar-em-camadas-no-react-native). Agora ele tem nome e guarda.

## Como saber a diferença

| | Entidade | Caso de uso |
| --- | --- | --- |
| Nome | Substantivo: encomenda | Verbo: fechar encomenda |
| Espera algo (`await`)? | Não | Quase sempre |
| Muda quando | A regra da feira muda | O passo a passo muda |

> [!nao] Um caso de uso que só repassa
>
> `buscarBarracas = () => api.buscarBarracas()` não conta história nenhuma. Deixe a tela usar a busca direto, até haver um segundo passo.

> [!atencao] A hora do aparelho pode estar errada
>
> O celular da pessoa pode estar em outro fuso ou com o relógio atrasado. A regra aqui serve para **avisar cedo**. Quem decide de verdade é o servidor, que confere tudo outra vez.
