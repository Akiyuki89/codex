> [!definicao]
>
> **Sincronizar** é fazer a cópia do aparelho e a do servidor voltarem a ser iguais. Há um **conflito** quando o **mesmo dado** mudou nos dois lados desde a última vez. Alguém precisa decidir o que vale, e essa decisão é do **produto**, antes de ser do código.

> [!analogia] A receita da família
>
> A receita do bolo está em **dois cadernos**, o seu e o da sua irmã, copiados um do outro no Natal. Durante o ano, você trocou “2 ovos” por “3 ovos”. Ela trocou “forno a 180” por “forno a 200”. No Natal seguinte, dá para juntar as duas mudanças, porque vocês se lembram de **como era antes**. Só com os dois cadernos na mão, e sem a versão antiga, ninguém sabe quem mudou o quê. E se as duas mexeram nos ovos? Aí não há conta que resolva: vocês **conversam**.

```animacao
dois-cadernos-de-receita-fl
```

## Trazer só o que mudou

Baixar tudo a cada vez funciona com cem itens. Com vinte mil, não. O servidor dá um **marcador** (_cursor_) no fim de cada resposta, e o aplicativo o devolve na próxima:

```http
GET /mudancas?desde=1842

{
  "mudou":  [{"id": 7, "titulo": "Mar Morto", "versao": 4}],
  "apagou": [12],
  "marcador": 1857
}
```

- O marcador é **do servidor**: um número que só cresce. Não use a hora do celular, que pode estar errada em minutos ou em anos.
- Grave as mudanças e o marcador na **mesma transação**. Se o aplicativo fechar entre os dois, ou pula mudanças ou repete todas.
- **`apagou`** existe porque a ausência não diz nada. Sem ele, o item 12 fica no aparelho para sempre. Pior: um aparelho que o tinha guardado pode **mandá-lo de volta**. O servidor guarda uma marca de “morto” por algum tempo, que se chama _tombstone_, lápide.

## Três jeitos de decidir

| Regra | O que acontece | Serve para |
| --- | --- | --- |
| **O último ganha** | Quem gravou por último apaga o outro, sem aviso | Tema, posição da leitura |
| **O servidor confere a versão** | Quem partiu de uma versão velha é recusado e precisa refazer | Estoque, vaga, dinheiro |
| **Juntar campo a campo** | Mudanças em campos diferentes convivem; no mesmo campo, alguém escolhe | Fichas, cadastros, listas |

A primeira é a que acontece **quando ninguém pensou no assunto**.

## Conferir a versão

Cada registro tem um número de versão. O aplicativo diz de qual partiu, e o servidor compara:

```http
PUT /livros/7
If-Match: "3"

HTTP/1.1 412 Precondition Failed
```

O 412 diz: “alguém mudou depois da versão 3”. O nome é **controle otimista**: ninguém tranca nada, e o choque é descoberto na hora de gravar. Muitas APIs usam o 409 para o mesmo fim. O aplicativo então busca a versão atual e decide.

## Juntar campo a campo

É a conversa do Natal, em código. São **três** entradas: como **era**, como está **aqui** e como está **lá**.

```dart juntar.dart
typedef Ficha = Map<String, Object?>;

class Conflito {
  const Conflito(this.campo, {required this.aqui, required this.la});

  final String campo;
  final Object? aqui;
  final Object? la;

  @override
  String toString() => '$campo: aqui "$aqui", lá "$la"';
}

({Ficha ficha, List<Conflito> conflitos}) juntar({
  required Ficha era,
  required Ficha aqui,
  required Ficha la,
}) {
  final ficha = <String, Object?>{};
  final conflitos = <Conflito>[];
  for (final campo in {...era.keys, ...aqui.keys, ...la.keys}) {
    final mudouAqui = aqui[campo] != era[campo];
    final mudouLa = la[campo] != era[campo];
    final iguais = aqui[campo] == la[campo];

    if (mudouAqui && mudouLa && !iguais) {
      conflitos.add(Conflito(campo, aqui: aqui[campo], la: la[campo]));
    }
    ficha[campo] = mudouAqui && !mudouLa ? aqui[campo] : la[campo];
  }
  return (ficha: ficha, conflitos: conflitos);
}
```

Leia a última linha: se **só eu** mudei, vale o meu. Em qualquer outro caso, vale o do servidor. Os choques de verdade saem na lista, para alguém resolver.

```dart uso.dart
import 'juntar.dart';

void main() {
  const era = {'titulo': 'Mar morto', 'estante': 'B2', 'nota': 'capa rasgada'};
  const aqui = {'titulo': 'Mar Morto', 'estante': 'B2', 'nota': 'capa colada'};
  const la = {'titulo': 'Mar morto', 'estante': 'C1', 'nota': 'falta a capa'};

  final (:ficha, :conflitos) = juntar(era: era, aqui: aqui, la: la);
  print(ficha);
  print(conflitos);
}
```

```text
{titulo: Mar Morto, estante: C1, nota: falta a capa}
[nota: aqui "capa colada", lá "falta a capa"]
```

O título corrigido aqui e a estante trocada lá **convivem**. Com “o último ganha”, um dos dois teria sumido. A nota mudou nos dois lados: esse é um conflito verdadeiro, e a função não finge que o resolveu.

Repare que a função é Dart puro. Não há banco, rede nem tela. Dá para testar todas as combinações em milésimos.

## Guardar o “era”

Para juntar, é preciso ter a versão de partida. No [banco local](/conceitos/banco-local-com-drift), cada ficha ganha duas colunas:

- **`base`**: o JSON da última versão recebida do servidor. Só muda na sincronização.
- **`versao`**: o número dela.

Se `base` é igual à ficha atual, não há nada pendente. Se é diferente, a diferença é o que falta mandar.

## A ordem da visita

**Uma sincronização**

```fluxo
Baixe as mudanças do servidor desde o marcador
Junte cada uma com a mudança local, se houver
Grave fichas, bases e marcador em uma transação
Envie o que ainda está diferente, com a versão de partida
Recebeu 412? Volte ao primeiro passo, até três vezes
```

Baixar **antes** de enviar evita a maioria das recusas: você já junta com o que há de mais novo.

## Quando alguém precisa escolher

Mostre os **dois valores lado a lado**, com nome e data, e deixe tocar em um. “Conflito de sincronização: deseja sobrescrever?” não ajuda ninguém. E, quando der, evite a pergunta: em um texto livre, guardar as duas versões, uma embaixo da outra, irrita menos do que perder uma.

Para edição ao mesmo tempo no mesmo texto, como em um documento coletivo, existem estruturas próprias, os **CRDTs**, que sempre convergem sem perguntar. São outra categoria de complexidade. Procure uma biblioteca pronta.

> [!sim] Desenhe para não brigar
>
> “Somar 1 empréstimo” não conflita: dois aparelhos somam, e o total fica certo. “O total agora é 5” conflita. Mande **o que aconteceu**, e não o resultado, sempre que puder.

> [!nao] Decidir pela hora do aparelho
>
> O celular com o relógio adiantado um dia ganha todas as brigas até alguém perceber. Use a versão do servidor, ou a hora em que **ele** recebeu.

> [!atencao] Teste com dois aparelhos de mentira
>
> Em um teste, crie dois bancos na memória e um servidor falso. Mude o mesmo livro nos dois, sincronize em ordens diferentes e confira: no fim, os três precisam estar **iguais**. É o teste que encontra os defeitos que ninguém consegue descrever no suporte.
