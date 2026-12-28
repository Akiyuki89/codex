> [!definicao]
>
> **Sincronizar** é deixar iguais duas cópias do mesmo dado. Um **conflito** acontece quando as duas mudaram **desde a última vez** em que eram iguais, e não há uma ordem óbvia entre as mudanças.

> [!analogia] Duas cópias do mesmo caderno
>
> Ana e Beto xerocaram o caderno de receitas. Em casa, Ana trocou o **açúcar** do bolo. Beto corrigiu **o forno**. Juntar é tranquilo: cada um mexeu em uma linha. Mas se os dois mudaram **a mesma linha**, 2 xícaras para um e 4 para outro, ninguém sabe qual vale. Só o caderno **original** mostra quem mudou o quê. Sem ele, há dois bolos diferentes e uma discussão.

```animacao
duas-copias-do-caderno-rn
```

## Perceber

Antes de resolver, é preciso notar. Cada linha no servidor tem um número de **versão**, que sobe a cada mudança. O aparelho manda a versão **de onde partiu**:

```http O pedido e a recusa
PUT /produtos/tomate
{ "preco": 900, "versao": 4 }

409 Conflict
{ "id": "tomate", "nome": "Tomate italiano", "preco": 700, "versao": 5 }
```

“Eu mudei a partir da 4.” “Já estamos na 5.” O servidor recusa e devolve o que tem agora. É a [trava otimista](/conceitos/lock-otimista-e-pessimista), a mesma dos bancos.

Sem esse número, quem chega por último **apaga** a mudança do outro, e ninguém percebe.

## Quatro respostas

| Estratégia | Como decide | Serve para |
| --- | --- | --- |
| O último vence | O que chegou por último apaga o outro | Tema, posição na leitura |
| O servidor vence | Descarta a mudança do aparelho | Preço, estoque, saldo |
| Junta por campo | Cada campo que só um mudou é aproveitado | Cadastro, ficha, tarefa |
| Pergunta | A pessoa escolhe | Texto longo, valor importante |

Não é preciso escolher **uma** para o aplicativo inteiro. O tema pode ser do último; o preço, do servidor; o nome, juntado.

## Juntar por campo

São **três** cópias: a original, a minha e a deles. Com a original, a pergunta de cada campo tem resposta:

```ts src/juntar.ts
export type Conflito<T> = { campo: keyof T; meu: T[keyof T]; deles: T[keyof T] };

export function juntar<T extends object>(original: T, meu: T, deles: T) {
  const junto = { ...deles };
  const conflitos: Conflito<T>[] = [];

  for (const campo of Object.keys(original) as (keyof T)[]) {
    const eu = !Object.is(meu[campo], original[campo]);
    const eles = !Object.is(deles[campo], original[campo]);

    if (eu && !eles) junto[campo] = meu[campo];
    if (eu && eles && !Object.is(meu[campo], deles[campo])) {
      conflitos.push({ campo, meu: meu[campo], deles: deles[campo] });
    }
  }

  return { junto, conflitos };
}
```

```json juntar(original, meu, deles)
{
  "original": { "nome": "Tomate", "preco": 700, "obs": "" },
  "meu":      { "nome": "Tomate", "preco": 900, "obs": "do sítio" },
  "deles":    { "nome": "Tomate italiano", "preco": 800, "obs": "" },

  "junto":     { "nome": "Tomate italiano", "preco": 800, "obs": "do sítio" },
  "conflitos": [{ "campo": "preco", "meu": 900, "deles": 800 }]
}
```

- **Nome:** só eles mudaram. Fica o deles.
- **Observação:** só eu mudei. Fica a minha.
- **Preço:** os dois. É o único conflito de verdade, e sobrou **um campo** para decidir, e não a ficha inteira.

O preço de poder fazer isso é guardar a **original**: uma cópia do que veio do servidor, ao lado da que a pessoa edita. No SQLite, uma coluna `original` com o JSON basta.

## Perguntar bem

```tsx escolher.tsx
import { Pressable, Text, View } from 'react-native';

type Props = { campo: string; meu: string; deles: string; quem: string; escolher: (valor: 'meu' | 'deles') => void };

export function Escolher({ campo, meu, deles, quem, escolher }: Props) {
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text role="heading">{campo}: qual vale?</Text>
      <Pressable role="button" onPress={() => escolher('meu')}>
        <Text>{meu}, o que você escreveu</Text>
      </Pressable>
      <Pressable role="button" onPress={() => escolher('deles')}>
        <Text>
          {deles}, o que {quem} salvou
        </Text>
      </Pressable>
    </View>
  );
}
```

Mostre os dois valores e **de quem** são. “Conflito na versão 5. Sobrescrever?” não é uma pergunta que alguém saiba responder.

## Três armadilhas

> [!nao] Comparar pela hora do celular
>
> O relógio do Beto está onze minutos adiantado, e ele vence sempre. Ordem se decide com um número do **servidor**.

> [!nao] Apagar a linha de vez
>
> Beto apagou o queijo. O celular da Ana, sem saber, manda o queijo de volta, e ele **ressuscita**. Guarde a marca de que foi apagado, com a data, e avise os outros aparelhos.

> [!nao] Sincronizar um total
>
> O estoque era 10. Ana vendeu 2 e manda “8”. Beto vendeu 3 e manda “7”. O certo é 5. Mande **o que aconteceu**, “vendi 2”, e deixe o servidor somar.

A última resolve muita coisa: quando a ação é “some” ou “acrescente”, a ordem deixa de importar, e o conflito não existe.

## E os CRDTs?

São estruturas de dados feitas para se juntar **sempre**, sem conflito, em qualquer ordem. Bibliotecas como o Yjs as usam para texto escrito por várias pessoas ao mesmo tempo. Para um documento compartilhado, valem o esforço. Para um cadastro, a junção por campo é menor e mais previsível: um CRDT garante que todos cheguem **ao mesmo** valor, e não que ele seja o que alguém queria.

> [!sim] Fuja do conflito antes de resolvê-lo
>
> Um dado por pessoa, um dono por ficha, uma lista em que só se acrescenta. O conflito mais barato é o que o desenho não permite.

> [!atencao] Ele só aparece em produção
>
> Com um celular na mesa, nunca há conflito. Teste com dois: modo avião nos dois, mude o mesmo produto em ambos, ligue um, depois o outro. Olhe o que ficou no servidor **e** nos dois aparelhos. Os três precisam terminar iguais.
