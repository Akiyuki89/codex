> [!definicao]
>
> O **Supabase** é um serviço que entrega um banco **PostgreSQL** já cercado do que um aplicativo precisa: **login**, **arquivos**, uma **API** criada a partir das tabelas e avisos **em tempo real**. Ele tem código aberto, e você pode usar o serviço deles ou hospedar o seu.

> [!analogia] A casa pronta com a planta na mão
>
> Em vez de erguer paredes, você compra a casa **pronta**. Água, luz e portão já funcionam. A diferença é que, junto com as chaves, entregam **a planta**: você sabe onde passa cada cano, pode abrir uma porta nova e, se quiser, constrói uma casa igual em outro terreno. No Supabase, a planta é o SQL. O banco é um PostgreSQL comum, que qualquer pessoa da área sabe ler.

```animacao
casa-com-planta-fl
```

## Supabase ou Firebase?

| | Supabase | [Firebase](/conceitos/firebase-no-flutter) |
| --- | --- | --- |
| Banco | Tabelas (PostgreSQL) | Documentos (Firestore) |
| Relações | Chave estrangeira e junção | Cópia de dados |
| Proteção | Políticas em SQL | Regras em linguagem própria |
| Sem conexão | Por sua conta | Vem pronto no celular |
| Hospedar por conta própria | Dá | Não dá |
| Notificação push | Não tem | Tem |

Um sebo é cheio de relações: livro, exemplar, leitor, reserva, multa. Tabelas combinam com isso. Um bate-papo que precisa funcionar no metrô combina com o Firestore. E não é casamento: dá para usar o banco do Supabase e só as mensagens do Firebase.

## Ligar

```bash
flutter pub add supabase_flutter
```

```dart main.dart
import 'package:material_ui/material_ui.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(
    url: const String.fromEnvironment('SUPABASE_URL'),
    publishableKey: const String.fromEnvironment('SUPABASE_CHAVE'),
  );
  runApp(const MaterialApp(home: Text('Sebinho')));
}
```

Os dois valores aparecem no botão **Connect** do painel. Aqui eles entram por [`--dart-define`](/conceitos/flavors-e-ambientes-no-flutter), o que deixa trocar o projeto de testes pelo real sem mexer no código.

### Qual chave é qual

| Chave | Começa com | Onde vive |
| --- | --- | --- |
| Publicável | `sb_publishable_` | No aplicativo, sem problema |
| Secreta | `sb_secret_` | Só no servidor |

A secreta **passa por cima de todas as políticas**. Dentro de um aplicativo, ela entrega o banco inteiro a quem o desmontar.

Tutoriais antigos falam em `anonKey` e em uma chave comprida que começa com `eyJ`. São as chaves velhas, `anon` e `service_role`, que o Supabase vai aposentar no começo de 2027. Em projeto novo, use as da tabela.

## A tabela e as suas políticas

O banco é PostgreSQL, então a estrutura se escreve em SQL. Guarde isto em arquivos de migração, junto do código:

```sql
create table public.livros (
  id bigint generated always as identity primary key,
  titulo text not null,
  livres int not null check (livres >= 0)
);

create table public.reservas (
  id bigint generated always as identity primary key,
  livro_id bigint not null references public.livros (id),
  leitor uuid not null default auth.uid() references auth.users (id),
  criada_em timestamptz not null default now()
);

alter table public.livros enable row level security;
alter table public.reservas enable row level security;

grant select on public.livros to anon, authenticated;
grant select, insert on public.reservas to authenticated;

create policy "Todos veem o acervo" on public.livros
  for select to anon, authenticated using (true);

create policy "Cada um vê as suas reservas" on public.reservas
  for select to authenticated using ((select auth.uid()) = leitor);

create policy "Cada um reserva em seu nome" on public.reservas
  for insert to authenticated with check ((select auth.uid()) = leitor);
```

**RLS**, de _Row Level Security_, quer dizer “segurança por linha”. Uma **política** funciona como um `where` que o banco acrescenta sozinho a toda consulta. Pedir “todas as reservas” devolve só as suas.

- `anon` é quem não entrou, e `authenticated` é quem entrou. As duas usam a mesma chave publicável.
- **`using`** decide quais linhas se enxergam. **`with check`** decide quais podem ser gravadas.
- O **`grant`** vem antes: ele diz se aquele papel pode mexer na tabela. Falta de `grant` dá erro 42501. Falta de política não dá erro na leitura: a lista volta **sem nada**, o que confunde muita gente.

## Ler, com junção

```dart acervo_do_supabase.dart
import 'package:supabase_flutter/supabase_flutter.dart';

class MinhaReserva {
  const MinhaReserva(this.id, this.titulo, this.criadaEm);

  factory MinhaReserva.doMapa(Map<String, dynamic> m) => MinhaReserva(
    m['id'] as int,
    (m['livros'] as Map<String, dynamic>)['titulo'] as String,
    DateTime.parse(m['criada_em'] as String),
  );

  final int id;
  final String titulo;
  final DateTime criadaEm;
}

class SemExemplar implements Exception {}

class AcervoDoSupabase {
  AcervoDoSupabase(this._cliente);

  final SupabaseClient _cliente;

  Future<List<MinhaReserva>> minhasReservas() async {
    final linhas = await _cliente
        .from('reservas')
        .select('id, criada_em, livros (titulo)')
        .order('criada_em')
        .limit(20);
    return linhas.map(MinhaReserva.doMapa).toList();
  }

  Future<int> reservar(int livro) async {
    try {
      return await _cliente.rpc<int>('reservar', params: {'livro': livro});
    } on PostgrestException catch (e) {
      if (e.code == 'P0001') throw SemExemplar();
      rethrow;
    }
  }

  Stream<int> livresDe(int livro) => _cliente
      .from('livros')
      .stream(primaryKey: ['id'])
      .eq('id', livro)
      .map((linhas) => linhas.isEmpty ? 0 : linhas.single['livres'] as int);
}
```

O texto `livros (titulo)` dentro do `select` segue a **chave estrangeira** e traz o título junto, em uma viagem só. Não há `where leitor = ...` na consulta, porque a política já cuida disso.

A leitura dos campos dá para conferir sem rede nenhuma. Este é o formato em que a resposta chega:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'acervo_do_supabase.dart';

void main() {
  test('monta a reserva com o título que veio da junção', () {
    final reserva = MinhaReserva.doMapa({
      'id': 31,
      'criada_em': '2026-12-28T13:00:00+00:00',
      'livros': {'titulo': 'Dom Casmurro'},
    });
    print('${reserva.id}: ${reserva.titulo}, ${reserva.criadaEm.toLocal()}');
    expect(reserva.titulo, 'Dom Casmurro');
  });
}
```

```text
31: Dom Casmurro, 2026-12-28 10:00:00.000
```

O horário veio em UTC, com `+00:00`, e virou 10 h ao passar para o fuso de Brasília.

## Regra que o aplicativo não pode quebrar

Reservar são dois passos: tirar um exemplar e criar a reserva. Se o aplicativo fizer os dois, alguém pode fazer só o segundo. Ponha a regra em uma **função do banco** e chame com `rpc`:

```sql
create function public.reservar(livro bigint) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  nova bigint;
begin
  if (select auth.uid()) is null then
    raise exception 'precisa entrar' using errcode = '42501';
  end if;
  update public.livros set livres = livres - 1
    where id = livro and livres > 0;
  if not found then
    raise exception 'sem exemplar livre';
  end if;
  insert into public.reservas (livro_id) values (livro) returning id into nova;
  return nova;
end;
$$;

revoke execute on function public.reservar from public, anon;
grant execute on function public.reservar to authenticated;
revoke insert on public.reservas from authenticated;
```

**`security definer`** faz a função rodar com a permissão de quem a criou, e por isso ela consegue mexer em `livros`. É poder demais para deixar solto. Daí o `search_path` fechado, a conferência de quem chama e o `revoke` para os demais. A última linha tira a inserção direta: agora, só se reserva pela função.

O `raise exception` sem código chega ao Dart como `P0001`, e a classe acima o transforma em `SemExemplar`.

## Entrar, e saber quem entrou

```dart entrada.dart
import 'package:supabase_flutter/supabase_flutter.dart';

class EntradaPeloSupabase {
  EntradaPeloSupabase(this._auth);

  final GoTrueClient _auth;

  Stream<String?> get quem =>
      _auth.onAuthStateChange.map((estado) => estado.session?.user.id);

  Future<String?> entrar(String email, String senha) async {
    try {
      await _auth.signInWithPassword(email: email, password: senha);
      return null;
    } on AuthRetryableFetchException {
      return 'Sem conexão. Tente de novo.';
    } on AuthException {
      return 'E-mail ou senha não conferem.';
    }
  }

  Future<void> sair() => _auth.signOut();
}
```

O objeto vem de `Supabase.instance.client.auth`. A sessão fica guardada no aparelho, e o pacote a renova. Por padrão, a guarda usa o [`shared_preferences`](/conceitos/shared-preferences-no-flutter), que não é cifrado. Quem precisa de mais cuidado passa outro armazenamento: no `initialize`, a opção `authOptions` recebe um `FlutterAuthClientOptions`, e nele há o campo `localStorage`.

## Em tempo real

O `stream(primaryKey: ['id'])` da classe entrega a lista atual e cada mudança. Tabela nova vem com isso **desligado**. Ligue uma a uma:

```sql
alter publication supabase_realtime add table public.livros;
```

Cada inclusão ou alteração é conferida contra as políticas de cada pessoa que está ouvindo. A exclusão não passa por elas: chega só com a chave da linha. Ligue só onde a tela precisa mesmo do instante.

## Antes de escolher o plano grátis

Em dezembro de 2026, o plano grátis dá 500 MB de banco e dois projetos ativos, e **pausa o projeto depois de uma semana sem uso**. É ótimo para aprender e ruim para um aplicativo publicado com poucos acessos.

E lembre que não há guarda local pronta. Para funcionar sem rede, junte o [Drift](/conceitos/banco-local-com-drift) e a lógica de [offline primeiro](/conceitos/aplicativo-offline-primeiro-no-flutter).

> [!sim] Teste a política com duas contas
>
> Entre como Helena e tente ler as reservas do Davi. A lista tem de vir sem nada. Esse teste pega o erro mais caro do Supabase.

> [!nao] Criar a tabela e esquecer o RLS
>
> Com `grant` e sem RLS ligado, a chave publicável, que está em todo celular, lê e apaga a tabela inteira.

> [!atencao] O select dentro da política
>
> Repare em `(select auth.uid())`, com parênteses. O PostgreSQL calcula esse valor uma vez por consulta, em vez de uma vez por linha. Em tabela grande a diferença é enorme, e a documentação do Supabase recomenda a forma.
