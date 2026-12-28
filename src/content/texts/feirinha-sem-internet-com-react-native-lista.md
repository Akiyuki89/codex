> [!definicao]
>
> O catálogo tem **cinco mil produtos**, mas a tela mostra uns seis. O trabalho deste artigo é fazer com que o esforço siga **os seis**, e não os cinco mil: ao abrir, ao buscar, ao rolar e quando os preços mudam.

> [!analogia] O letreiro de rolo do ônibus
>
> O ônibus antigo tem na testa um **rolo de pano** com todos os destinos da cidade, uns sessenta. Pela janelinha só aparece um. Para trocar, o motorista gira a manivela, e o pano anda até o nome certo. Ninguém costura um letreiro novo a cada viagem. E quando um bairro muda de nome, costura-se um remendo **naquele pedaço** do pano, e o resto nem sai do lugar.

```animacao
letreiro-de-rolo-rn
```

## Trazer só o remendo

```ts src/aplicacao/atualizar-catalogo.ts
import type { Avisos } from './avisos';
import type { Catalogo, Servidor } from './portas';

/** Pede só o que mudou desde a última marca, em pedaços, e grava cada pedaço com a marca dele. */
export function criarAtualizador(catalogo: Catalogo, servidor: Servidor, avisos: Avisos) {
  let andando: Promise<boolean> | null = null;

  async function buscar() {
    try {
      for (;;) {
        const novidades = await servidor.novidades(await catalogo.marca());
        if (novidades.produtos.length > 0) {
          await catalogo.aplicar(novidades);
          avisos.avisar('catalogo');
        }
        if (!novidades.temMais) return true;
      }
    } catch {
      return false; // sem rede: a tela continua com o que já está guardado
    }
  }

  return () =>
    (andando ??= buscar().finally(() => {
      andando = null;
    }));
}
```

Cada produto tem, no servidor, um número de versão que sobe quando ele muda. O celular guarda o maior que já viu, a **marca**, e pergunta “o que há depois da 5000?”. Duzentos preços novos viajam em 18 KB, contra 456 KB do catálogo inteiro, sem contar a compressão.

O `for` busca em pedaços de mil, e cada pedaço é gravado **com a marca dele**. Se o aplicativo morrer depois do terceiro, a próxima vez começa no quarto.

## Gravar mil de uma vez

```ts src/infra/catalogo-sqlite.ts
import type { Catalogo, Produto } from '../aplicacao/portas';
import { semAcento } from '../dominio/busca';
import type { Banco } from './banco';

export function catalogoNoSqlite({ db, escrever }: Banco): Catalogo {
  return {
    async pagina(busca, depoisDe, quantos) {
      const palavras = semAcento(busca).split(/\s+/).filter(Boolean);
      const linhas = await db.getAllAsync<Produto & { chave: string }>(
        `SELECT id, nome, banca, centavos, estoque, chave FROM produtos
         WHERE chave > ? ${palavras.map(() => 'AND instr(texto, ?) > 0').join(' ')}
         ORDER BY chave LIMIT ?`,
        depoisDe,
        ...palavras,
        quantos,
      );
      return { produtos: linhas, fim: linhas.length === quantos ? (linhas.at(-1)?.chave ?? null) : null };
    },

    async marca() {
      const linha = await db.getFirstAsync<{ valor: number }>(
        "SELECT valor FROM marcas WHERE nome = 'catalogo'",
      );
      return linha?.valor ?? 0;
    },

    // Mil produtos em um comando: o JSON atravessa uma vez, e o SQLite abre a lista do lado dele.
    async aplicar({ produtos, marca }) {
      const linhas = produtos.map((p) => {
        const texto = semAcento(`${p.nome} ${p.banca}`);
        return { ...p, texto, chave: `${texto}|${p.id}` };
      });
      await escrever(async () => {
        await db.runAsync(
          `INSERT INTO produtos (id, nome, banca, centavos, estoque, texto, chave)
           SELECT value ->> 'id', value ->> 'nome', value ->> 'banca',
                  value ->> 'centavos', value ->> 'estoque', value ->> 'texto', value ->> 'chave'
           FROM json_each(?) WHERE true
           ON CONFLICT (id) DO UPDATE SET nome = excluded.nome, banca = excluded.banca,
             centavos = excluded.centavos, estoque = excluded.estoque, texto = excluded.texto, chave = excluded.chave`,
          JSON.stringify(linhas),
        );
        await db.runAsync("INSERT OR REPLACE INTO marcas VALUES ('catalogo', ?)", marca);
      });
    },
  };
}
```

- **`json_each`** abre uma lista JSON dentro do SQLite. São mil produtos em **uma** ida ao banco. Com um `runAsync` por produto, seriam mil idas, cada uma com a sua espera.
- **`chave > ?`** é a paginação. “Pule 4.000 e me dê 40” obriga o banco a percorrer as quatro mil. “Me dê 40 depois de *queijo miúdo*” usa o índice e vai direto.
- **`texto`** guarda o nome sem acento e em minúsculas. A conta é feita uma vez, ao gravar, e não a cada letra digitada.

O teste pegou um erro nosso aqui. A primeira versão procurava a frase inteira, e “queijo cida” não achava o queijo da Banca Cida, porque no meio há a palavra “banca”. Agora cada palavra é procurada separada.

## Só a linha que mudou

```ts src/ui/usar-vitrine.ts
import { useEffect, useRef, useState } from 'react';
import type { Produto } from '@/aplicacao/portas';
import { useServicos } from './servicos';

const PAGINA = 40;

type Vitrine = { produtos: Produto[]; fim: string | null };

const igual = (a: Produto, b: Produto) =>
  a.centavos === b.centavos && a.estoque === b.estoque && a.nome === b.nome && a.banca === b.banca;

/** Devolve o objeto antigo quando nada mudou nele. É isso que deixa a linha quieta. */
export function aproveitar(antes: Produto[], agora: Produto[]) {
  const antigos = new Map(antes.map((p) => [p.id, p]));
  return agora.map((novo) => {
    const antigo = antigos.get(novo.id);
    return antigo && igual(antigo, novo) ? antigo : novo;
  });
}

export function useVitrine(busca: string) {
  const { avisos, catalogo } = useServicos();
  const [vitrine, setVitrine] = useState<Vitrine>();
  const mostrados = useRef(0);
  const buscando = useRef(false);

  useEffect(() => {
    let ultima = 0;
    mostrados.current = 0;
    const ler = async () => {
      const minha = ++ultima;
      const lida = await catalogo.pagina(busca, '', Math.max(PAGINA, mostrados.current));
      if (minha !== ultima) return;
      setVitrine((antes) => ({ ...lida, produtos: aproveitar(antes?.produtos ?? [], lida.produtos) }));
    };
    void ler();
    const parar = avisos.ouvir('catalogo', () => void ler());
    return () => {
      ultima = -1;
      parar();
    };
  }, [avisos, busca, catalogo]);

  useEffect(() => {
    mostrados.current = vitrine?.produtos.length ?? 0;
  }, [vitrine]);

  async function maisUma() {
    if (!vitrine?.fim || buscando.current) return;
    buscando.current = true;
    const lida = await catalogo.pagina(busca, vitrine.fim, PAGINA);
    buscando.current = false;
    // Chegou uma busca nova, ou preços novos, enquanto esta página vinha? Então ela não serve mais.
    setVitrine((atual) =>
      atual === vitrine ? { produtos: [...vitrine.produtos, ...lida.produtos], fim: lida.fim } : atual,
    );
  }

  return { produtos: vitrine?.produtos, maisUma };
}
```

Cada leitura do banco cria objetos novos, mesmo que nada tenha mudado. Para o React, objeto novo é novidade. O `aproveitar` compara os campos e devolve **o objeto antigo** quando são iguais. Com o `memo` na linha, só os preços que mudaram são desenhados.

O `maisUma` toma um cuidado: se a busca mudou enquanto a página vinha, a página é jogada fora. Sem isso, uns queijos apareceriam no fim da lista de tomates.

```tsx src/ui/catalogo.tsx
import { FlashList, type FlashListRef, type ListRenderItem } from '@shopify/flash-list';
import { memo, useDeferredValue, useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import type { Produto } from '@/aplicacao/portas';
import { emReais } from '@/dominio/dinheiro';
import { Botao, estilos } from './pecas';
import { useQuantos, useServicos } from './servicos';
import { useVitrine } from './usar-vitrine';

const LinhaDoProduto = memo(function LinhaDoProduto({ produto }: { produto: Produto }) {
  const { sacola } = useServicos();
  const quantos = useQuantos(produto.id);

  return (
    <View style={[estilos.bloco, estilos.linha]} testID="linha">
      <View style={estilos.cresce}>
        <Text style={estilos.forte} numberOfLines={1}>
          {produto.nome}
        </Text>
        <Text style={estilos.fraco} numberOfLines={1}>
          {emReais(produto.centavos)} · {produto.banca} ·{' '}
          {produto.estoque > 0 ? `tem ${produto.estoque}` : 'acabou'}
        </Text>
      </View>
      {quantos > 0 && (
        <>
          <Botao titulo="−" rotulo={`Tirar ${produto.nome}`} aoTocar={() => void sacola.somar(produto, -1)} />
          <Text aria-label={`${quantos} na sacola`}>{quantos}</Text>
        </>
      )}
      <Botao titulo="+" rotulo={`Pôr ${produto.nome}`} aoTocar={() => void sacola.somar(produto, 1)} />
    </View>
  );
});

const desenhar: ListRenderItem<Produto> = ({ item }) => <LinhaDoProduto produto={item} />;

export function Catalogo() {
  const [texto, setTexto] = useState('');
  const { produtos, maisUma } = useVitrine(useDeferredValue(texto));
  const lista = useRef<FlashListRef<Produto>>(null);

  function buscar(novo: string) {
    setTexto(novo);
    lista.current?.scrollToOffset({ offset: 0, animated: false });
  }

  return (
    <View style={estilos.tela}>
      <TextInput
        aria-label="Buscar na feira"
        placeholder="Tomate, queijo, nome da banca"
        value={texto}
        onChangeText={buscar}
        autoCorrect={false}
        style={estilos.campo}
      />
      <FlashList
        ref={lista}
        data={produtos ?? []}
        renderItem={desenhar}
        keyExtractor={(produto) => produto.id}
        onEndReached={() => void maisUma()}
        ListEmptyComponent={
          produtos && <Text style={estilos.bloco}>Nada por aqui. Já conectou uma vez à internet?</Text>
        }
      />
    </View>
  );
}
```

- A `desenhar` está **fora** do componente, e a [FlashList](/conceitos/flashlist-no-react-native) recicla as linhas.
- **`useQuantos`** faz cada linha escutar o seu número. Tocar no “+” do tomate não redesenha o queijo.
- **`useDeferredValue`** deixa a letra aparecer no campo antes de a lista mudar.
- Buscar volta a lista ao topo. Parece detalhe, até a pessoa digitar no meio da lista e achar que não há resultado.

## As peças e as rotas

```tsx src/ui/pecas.tsx
import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  titulo: string;
  rotulo?: string;
  aoTocar: () => void;
  escolhido?: boolean;
  desligado?: boolean;
};

export function Botao({ titulo, rotulo = titulo, aoTocar, escolhido, desligado }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={rotulo}
      aria-disabled={desligado}
      aria-selected={escolhido}
      disabled={desligado}
      onPress={aoTocar}
      style={[estilos.botao, escolhido && estilos.escolhido, desligado && estilos.desligado]}
    >
      <Text style={estilos.titulo}>{titulo}</Text>
    </Pressable>
  );
}

export const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#fff' },
  bloco: { padding: 16, gap: 8, borderBottomWidth: 1, borderColor: '#ddd' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  cresce: { flex: 1, gap: 2 },
  forte: { fontSize: 16, fontWeight: '600' },
  fraco: { color: '#555' },
  campo: { margin: 16, padding: 12, borderWidth: 1, borderColor: '#767676', borderRadius: 8, fontSize: 16 },
  botao: {
    minWidth: 48,
    minHeight: 48,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#e3efe0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  escolhido: { backgroundColor: '#9ccf93' },
  desligado: { opacity: 0.4 },
  titulo: { fontSize: 16, color: '#143d14' },
});
```

Todo botão tem 48 pontos de altura e um rótulo para o leitor de tela. “+” sozinho não diz nada: o rótulo é “Pôr Tomate”.

```tsx src/app/index.tsx
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Catalogo } from '@/ui/catalogo';
import { Botao, estilos } from '@/ui/pecas';
import { useItens } from '@/ui/servicos';

function Atalhos() {
  const { push } = useRouter();
  const itens = useItens();
  return (
    <View style={[estilos.linha, { padding: 12 }]}>
      <Botao titulo={`Sacola (${itens.length})`} aoTocar={() => push('/sacola')} />
      <Botao titulo="Encomendas" aoTocar={() => push('/encomendas')} />
    </View>
  );
}

export default function Inicio() {
  return (
    <View style={estilos.tela}>
      <Catalogo />
      <Atalhos />
    </View>
  );
}
```

```tsx src/app/sacola.tsx
import { useRouter } from 'expo-router';
import { TelaDaSacola } from '@/ui/sacola';

export default function Sacola() {
  const { replace } = useRouter();
  return <TelaDaSacola aoFechar={() => replace('/encomendas')} />;
}
```

```tsx src/app/encomendas.tsx
export { TelaDasEncomendas as default } from '@/ui/encomendas';
```

As rotas só escolhem a tela e para onde ir depois. Assim as telas não sabem que existe um Expo Router, e os testes as desenham sem ele.

> [!nao] Guardar os cinco mil no estado
>
> O `useState` com o catálogo inteiro funciona, e a busca vira um `filter`. O preço vem depois: a cada novidade, cinco mil objetos novos, e a tela toda desenhada outra vez. O banco já sabe guardar e procurar. Deixe isso com ele.

> [!atencao] Procurar não usa índice
>
> O `instr` olha produto por produto. Em cinco mil, levou 0,7 ms no Node. Em quinhentos mil seria outra história, e aí entra o **FTS5**, o índice de texto do SQLite. Ele foi mais rápido também aqui, 0,1 ms, mas ninguém percebe essa diferença, e a versão web do `expo-sqlite` vem sem ele.
