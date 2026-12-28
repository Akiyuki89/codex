> [!definicao]
>
> O **domínio** é o conjunto de regras que existiriam mesmo sem celular: o que é uma encomenda, por quais estados ela passa, o que a banca responde quando falta produto. Aqui são quatro arquivos curtos, sem uma linha de React.

> [!analogia] As regras do dominó
>
> No dominó, a peça na mesa diz o que pode vir depois. Terminou em cinco? Só entra peça com **cinco**. Ninguém precisa de juiz: quem tenta encostar um dois no cinco vê que não encaixa, e a peça **volta para a mão**. O jogo não quebra, não para, e ninguém grita. Ele continua no estado em que estava.

```animacao
domino-rn
```

## Dinheiro e busca

```ts src/dominio/dinheiro.ts
/** Dinheiro é sempre um número inteiro de centavos. Reais com vírgula só existem na tela. */
export type Centavos = number;

const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const emReais = (valor: Centavos) => real.format(valor / 100);
```

```ts src/dominio/busca.ts
/** “Maçã” e “maca” precisam se encontrar, no banco e no que a pessoa digita. */
export const semAcento = (texto: string) =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
```

## Os estados

```ramos
A vida de uma encomenda
> na fila | A pessoa fechou. O servidor ainda não sabe
> confirmada | A banca separou
> precisa de você | Mudou algo, e a pessoa decide
> recusada | Acabou tudo
> cancelando | A pessoa desistiu, e o servidor ainda não sabe
> cancelada | Os dois sabem
```

Repare em **cancelando**. Em um aplicativo comum, ele nem existiria. Sem internet, ele pode durar uma manhã, e a tela precisa dizer a verdade.

```ts src/dominio/encomenda.ts
import type { Centavos } from './dinheiro.ts';

/** O que fazer se a banca não tiver tudo. A pessoa responde antes, com calma. */
export type Combinado = 'aceito-menos' | 'tudo-ou-nada' | 'me-pergunte';

export type Item = {
  produtoId: string;
  nome: string;
  /** O preço que a pessoa viu na tela, e não o de agora. */
  centavos: Centavos;
  quantidade: number;
  combinado: Combinado;
};

export type Mudanca = {
  produtoId: string;
  nome: string;
  motivo: 'acabou' | 'tem-menos' | 'preco-subiu';
  de: number;
  para: number;
};

export type Situacao =
  | { tipo: 'na-fila' }
  | { tipo: 'confirmada'; mudancas: Mudanca[] }
  | { tipo: 'precisa-de-voce'; proposta: Item[]; mudancas: Mudanca[] }
  | { tipo: 'recusada'; motivo: string }
  | { tipo: 'cancelando' }
  | { tipo: 'cancelada' };

export type Encomenda = {
  id: string;
  /** Sobe quando a pessoa aceita uma proposta. Cada revisão é um pedido novo para o servidor. */
  revisao: number;
  itens: Item[];
  situacao: Situacao;
  feitaEm: number;
};

export type Evento =
  | { tipo: 'confirmou'; itens: Item[]; mudancas: Mudanca[] }
  | { tipo: 'propos'; itens: Item[]; mudancas: Mudanca[] }
  | { tipo: 'recusou'; motivo: string }
  | { tipo: 'cancelou' }
  | { tipo: 'pessoa-aceitou' }
  | { tipo: 'pessoa-cancelou' };

/** A única função que muda uma encomenda. Evento fora de hora devolve a mesma encomenda, sem erro. */
export function mudar(atual: Encomenda, evento: Evento): Encomenda {
  const ir = (situacao: Situacao, resto: Partial<Encomenda> = {}): Encomenda => ({
    ...atual,
    ...resto,
    situacao,
  });
  const { situacao } = atual;

  switch (evento.tipo) {
    case 'confirmou':
      if (situacao.tipo !== 'na-fila') return atual;
      return ir({ tipo: 'confirmada', mudancas: evento.mudancas }, { itens: evento.itens });
    case 'propos':
      if (situacao.tipo !== 'na-fila') return atual;
      return ir({ tipo: 'precisa-de-voce', proposta: evento.itens, mudancas: evento.mudancas });
    case 'recusou':
      return situacao.tipo === 'na-fila' ? ir({ tipo: 'recusada', motivo: evento.motivo }) : atual;
    case 'cancelou':
      return situacao.tipo === 'cancelando' ? ir({ tipo: 'cancelada' }) : atual;
    case 'pessoa-aceitou':
      if (situacao.tipo !== 'precisa-de-voce') return atual;
      return ir({ tipo: 'na-fila' }, { itens: situacao.proposta, revisao: atual.revisao + 1 });
    case 'pessoa-cancelou':
      if (situacao.tipo === 'precisa-de-voce') return ir({ tipo: 'cancelada' });
      return situacao.tipo === 'na-fila' || situacao.tipo === 'confirmada'
        ? ir({ tipo: 'cancelando' })
        : atual;
  }
}

export const total = (itens: readonly Item[]): Centavos =>
  itens.reduce((soma, item) => soma + item.centavos * item.quantidade, 0);
```

O que olhar:

- **`Situacao` é uma união.** A `proposta` só existe dentro de `precisa-de-voce`. Não há como desenhar uma proposta que não veio, porque o TypeScript não deixa.
- **Evento fora de hora devolve a mesma encomenda.** A pessoa cancelou, e a confirmação atrasada chegou depois. Sem essa regra, a encomenda cancelada **ressuscitaria**.
- **`revisao`** sobe quando a pessoa aceita uma proposta. Para o servidor, é um pedido novo, com outra chave.
- **O `switch` sem `default`** é de propósito. Se alguém criar um evento novo e esquecer de tratar, o `tsc` reclama.

## Combinar antes

A pessoa fechou a encomenda às 9h. O sinal voltou às 11h, e só há três tomates dos cinco. Perguntar agora? Ela está dirigindo. Por isso a sacola faz a pergunta **antes**, item por item:

| Combinado | Se houver 3 de 5 |
| --- | --- |
| Me pergunte | Para e espera a pessoa |
| Aceito menos | Leva 3 e avisa |
| Tudo ou nada | Tira o item e segue com o resto |

O melhor conflito é o que já chega resolvido.

```ts src/dominio/atender.ts
import type { Centavos } from './dinheiro.ts';
import type { Item, Mudanca } from './encomenda.ts';

export type NaBanca = { centavos: Centavos; estoque: number };

/** Compara o pedido com o que a banca tem agora. Não reserva nada: só responde. */
export function atender(pedido: readonly Item[], naBanca: (produtoId: string) => NaBanca | undefined) {
  const itens: Item[] = [];
  const mudancas: Mudanca[] = [];
  let perguntar = false;

  for (const item of pedido) {
    const { produtoId, nome, quantidade } = item;
    const { centavos, estoque } = naBanca(produtoId) ?? { centavos: item.centavos, estoque: 0 };
    const tem = Math.min(quantidade, estoque);
    const leva = tem < quantidade && item.combinado === 'tudo-ou-nada' ? 0 : tem;

    if (leva < quantidade) {
      mudancas.push({
        produtoId,
        nome,
        motivo: leva === 0 ? 'acabou' : 'tem-menos',
        de: quantidade,
        para: leva,
      });
      if (item.combinado === 'me-pergunte') perguntar = true;
    }
    if (leva === 0) continue;

    // Baixou? Cobra o menor e segue. Subiu? Ninguém paga mais do que viu sem dizer sim.
    if (centavos > item.centavos) {
      mudancas.push({ produtoId, nome, motivo: 'preco-subiu', de: item.centavos, para: centavos });
      perguntar = true;
    }
    itens.push({ ...item, centavos, quantidade: leva });
  }

  return { itens, mudancas, perguntar };
}
```

O preço tem regra própria, e ela não depende do combinado. O item carrega os `centavos` que a pessoa **viu**. Caiu? Cobra o menor. Subiu? Pergunta sempre.

Quem roda essa função é o **servidor**, porque só ele sabe o estoque. Mas ela mora no domínio, e os testes do celular a conferem sem rede nenhuma.

## A tela que pergunta

```tsx src/ui/sacola.tsx
import { ScrollView, Text, View } from 'react-native';
import { emReais } from '@/dominio/dinheiro';
import { type Combinado, total } from '@/dominio/encomenda';
import { Botao, estilos } from './pecas';
import { useItens, useServicos } from './servicos';

const combinados: [Combinado, string][] = [
  ['me-pergunte', 'Me pergunte'],
  ['aceito-menos', 'Aceito menos'],
  ['tudo-ou-nada', 'Tudo ou nada'],
];

export function TelaDaSacola({ aoFechar }: { aoFechar: () => void }) {
  const { sacola, encomendar } = useServicos();
  const itens = useItens();

  async function fechar() {
    await encomendar.fechar();
    aoFechar();
  }

  return (
    <ScrollView style={estilos.tela}>
      {itens.map((item) => (
        <View key={item.produtoId} style={estilos.bloco}>
          <Text style={estilos.forte}>
            {item.quantidade} × {item.nome}, {emReais(item.centavos * item.quantidade)}
          </Text>
          <Text style={estilos.fraco}>Se não tiver tudo:</Text>
          <View style={estilos.linha}>
            {combinados.map(([combinado, titulo]) => (
              <Botao
                key={combinado}
                titulo={titulo}
                rotulo={`${titulo}: ${item.nome}`}
                escolhido={item.combinado === combinado}
                aoTocar={() => void sacola.combinar(item.produtoId, combinado)}
              />
            ))}
          </View>
        </View>
      ))}
      <View style={estilos.bloco}>
        <Text style={estilos.forte}>Total: {emReais(total(itens))}</Text>
        <Botao titulo="Fechar encomenda" aoTocar={() => void fechar()} desligado={itens.length === 0} />
      </View>
    </ScrollView>
  );
}
```

Nenhuma conta aqui. O `total` vem do domínio, e o toque vai para a `sacola`.

## Os casos de uso

```ts src/aplicacao/encomendar.ts
import type { Encomenda } from '../dominio/encomenda';
import type { Avisos } from './avisos';
import type { Aparelho, Caderno, CartaNova } from './portas';
import type { Sacola } from './sacola';

type Pecas = {
  caderno: Caderno;
  sacola: Sacola;
  aparelho: Aparelho;
  avisos: Avisos;
  /** Chamado depois de gravar. Não esperamos: a tela já pode seguir. */
  haCartaNova: () => void;
};

const cartaDe = (tipo: CartaNova['tipo'], { id, revisao, itens }: Encomenda): CartaNova => ({
  chave: `${id}:${tipo}:${revisao}`,
  tipo,
  encomendaId: id,
  itens,
});

export function criarEncomendar({ caderno, sacola, aparelho, avisos, haCartaNova }: Pecas) {
  const mexeu = () => {
    avisos.avisar('encomendas');
    haCartaNova();
  };

  return {
    listar: () => caderno.encomendas(),

    async fechar() {
      const itens = sacola.retirar();
      if (itens.length === 0) return;
      const encomenda: Encomenda = {
        id: aparelho.novoId(),
        revisao: 1,
        itens,
        situacao: { tipo: 'na-fila' },
        feitaEm: aparelho.agora(),
      };
      try {
        await caderno.abrir(encomenda, cartaDe('fazer', encomenda));
      } catch (erro) {
        sacola.devolver(itens);
        throw erro;
      }
      mexeu();
    },

    async aceitar(id: string) {
      await caderno.mudar(id, { tipo: 'pessoa-aceitou' }, (depois) => cartaDe('fazer', depois));
      mexeu();
    },

    async cancelar(id: string) {
      await caderno.mudar(id, { tipo: 'pessoa-cancelou' }, (depois) =>
        depois.situacao.tipo === 'cancelando' ? cartaDe('cancelar', depois) : null,
      );
      mexeu();
    },
  };
}
```

- A **chave** junta encomenda, tipo e revisão. Ela nasce aqui, uma vez, e é a mesma em toda tentativa.
- **`haCartaNova` não é esperado.** A encomenda já está guardada, e a tela pode seguir.
- Se a gravação falhar, com o disco cheio, por exemplo, a sacola **volta** para a mão da pessoa.

## O teste

A tabela de casos parece a conversa com a feirante:

```ts testes/dominio.test.ts
test.each([
  ['tem tudo', pedir(2), banca(3), 2, false],
  ['falta, e a pessoa aceita menos', pedir(5, 'aceito-menos'), banca(3), 3, false],
  ['falta, e era tudo ou nada', pedir(5, 'tudo-ou-nada'), banca(3), 0, false],
  ['falta, e é preciso perguntar', pedir(5), banca(3), 3, true],
  ['o preço subiu: sempre pergunta', pedir(2, 'aceito-menos'), banca(9, 800), 2, true],
  ['o preço caiu: cobra o menor e segue', pedir(2), banca(9, 600), 2, false],
])('%s', (_, item, naBanca, leva, perguntar) => {
  const resposta = atender([item], naBanca);
  expect(resposta.itens[0]?.quantidade ?? 0).toBe(leva);
  expect(resposta.perguntar).toBe(perguntar);
});
```

> [!nao] Estado feito de vários booleanos
>
> `confirmada`, `cancelada`, `enviando`, `temProposta`. São quatro chaves e dezesseis combinações, e só seis fazem sentido. Um dia aparece uma encomenda confirmada **e** cancelada, e ninguém sabe explicar.

> [!atencao] O tipo não protege o que veio de fora
>
> A união vale dentro do programa. O que está no banco pode ter sido gravado pela versão do mês passado, e o que vem da rede pode ser qualquer coisa. A rede é conferida no [artigo dos conflitos](/conceitos/feirinha-sem-internet-com-react-native-conflitos). Para o banco, mudou o formato de `Situacao`, escreva uma [migração](/conceitos/migracoes-do-banco-no-aparelho-no-react-native).
