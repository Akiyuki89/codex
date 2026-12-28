> [!definicao]
>
> O **Firebase** é um conjunto de serviços prontos do Google para aplicativos: **login**, **banco de dados**, **arquivos**, mensagens e relatórios de erro. O aplicativo fala direto com eles por pacotes oficiais, conhecidos como **FlutterFire**. Para muitos projetos, isso dispensa escrever e manter um servidor.

> [!analogia] O apartamento já mobiliado
>
> Você aluga um apartamento **mobiliado**. No primeiro dia já tem cama, geladeira e fogão: é só trazer a mala. Em troca, os móveis são **do dono**. Não dá para trocar a geladeira de lugar sem pedir, a conta de luz cresce com o uso, e, se um dia você se mudar, não leva a cama junto. O Firebase é assim: começa-se depressa, e a decoração segue as regras da casa.

```animacao
apartamento-mobiliado-fl
```

## O que vem na casa

| Serviço | Para quê | Pacote |
| --- | --- | --- |
| Authentication | Login por e-mail, telefone, Google, Apple | `firebase_auth` |
| Cloud Firestore | Banco de documentos, com aviso de mudança | `cloud_firestore` |
| Cloud Storage | Fotos e arquivos | `firebase_storage` |
| Cloud Messaging | [Notificações push](/conceitos/notificacoes-push-com-firebase-no-flutter) | `firebase_messaging` |
| Crashlytics | Relatório de falhas | `firebase_crashlytics` |
| Cloud Functions | Seu código rodando no Google | `cloud_functions` |

Cada um é um pacote separado. Instale só o que for usar.

## Ligar o projeto

É preciso ter uma conta Google e a ferramenta de linha de comando do Firebase. Depois:

```bash
firebase login
dart pub global activate flutterfire_cli
flutter pub add firebase_core firebase_auth cloud_firestore
flutterfire configure
```

O último comando pergunta qual projeto e quais plataformas, e cria o arquivo `lib/firebase_options.dart`. Ao incluir uma plataforma ou um serviço novo, rode-o outra vez.

Aquele arquivo tem uma `apiKey`, e muita gente se assusta. Ela **não é segredo**: só diz de qual projeto se trata, e vai dentro de todo aplicativo instalado. O que protege os dados são as **regras**, que vêm logo adiante.


```dart main.dart
import 'package:firebase_core/firebase_core.dart';
import 'package:material_ui/material_ui.dart';

import 'firebase_options.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(const MaterialApp(home: Text('Sebinho')));
}
```

A ligação acontece **antes** do `runApp`. Usar qualquer serviço antes dela dá erro.

## Entrar

```dart entrada.dart
import 'package:firebase_auth/firebase_auth.dart';

class EntradaPeloFirebase {
  EntradaPeloFirebase(this._auth);

  final FirebaseAuth _auth;

  /// Avisa a cada entrada e saída. `null` quer dizer "ninguém entrou".
  Stream<String?> get quem => _auth.authStateChanges().map((u) => u?.uid);

  Future<String?> entrar(String email, String senha) async {
    try {
      await _auth.signInWithEmailAndPassword(email: email, password: senha);
      return null;
    } on FirebaseAuthException catch (e) {
      return switch (e.code) {
        'invalid-credential' || 'wrong-password' || 'user-not-found' =>
          'E-mail ou senha não conferem.',
        'too-many-requests' => 'Muitas tentativas. Espere um pouco.',
        'network-request-failed' => 'Sem conexão. Tente de novo.',
        _ => 'Não deu para entrar agora.',
      };
    }
  }

  Future<void> sair() => _auth.signOut();
}
```

O Firebase guarda a sessão no aparelho e troca o _token_ vencido sozinho. Aquele trabalho de [renovar o acesso](/conceitos/login-e-renovacao-de-token-no-flutter) vem pronto. O **`uid`** é a identidade da pessoa: use-o nos dados, e nunca o e-mail, que pode mudar.

A mensagem para e-mail errado e para senha errada é **a mesma** de propósito. Dizer “este e-mail não existe” ajuda quem está testando endereços alheios.

## Documentos no lugar de tabelas

O Firestore não tem tabelas. Ele tem **coleções**, que são gavetas, e **documentos**, que são fichas. Cada ficha pode ter campos próprios e até gavetas dentro dela:

```yaml
livros:
  dom-casmurro:
    titulo: Dom Casmurro
    livres: 2
reservas:
  k3Xa9:
    livro: dom-casmurro
    leitor: uid-da-helena
    criadaEm: 28/12/2026 10:00
```

Não existe `JOIN`. Para mostrar “as reservas da Helena, com o título de cada livro”, ou se faz uma leitura a mais por livro, ou se **copia o título** dentro da reserva. Copiar é o costume, e o preço é atualizar as cópias quando o título mudar.

## Ler e escrever, com tipos

Por padrão, cada documento chega como um `Map<String, dynamic>`. O **`withConverter`** faz a tradução em um lugar só:

```dart reservas_do_firestore.dart
import 'package:cloud_firestore/cloud_firestore.dart';

class Reserva {
  const Reserva({required this.livro, required this.titulo, required this.leitor});

  factory Reserva.doMapa(Map<String, dynamic> m) => Reserva(
    livro: m['livro'] as String,
    titulo: m['titulo'] as String? ?? 'Sem título',
    leitor: m['leitor'] as String,
  );

  final String livro;
  final String titulo;
  final String leitor;

  Map<String, dynamic> paraMapa() => {
    'livro': livro,
    'titulo': titulo,
    'leitor': leitor,
    'criadaEm': FieldValue.serverTimestamp(),
  };
}

class ReservasDoFirestore {
  ReservasDoFirestore(this._banco);

  final FirebaseFirestore _banco;

  late final _reservas = _banco
      .collection('reservas')
      .withConverter<Reserva>(
        fromFirestore: (ficha, _) => Reserva.doMapa(ficha.data()!),
        toFirestore: (reserva, _) => reserva.paraMapa(),
      );

  Stream<List<Reserva>> daPessoa(String uid) => _reservas
      .where('leitor', isEqualTo: uid)
      .orderBy('criadaEm', descending: true)
      .limit(20)
      .snapshots()
      .map((retrato) => [for (final ficha in retrato.docs) ficha.data()]);

  /// Baixa um exemplar e cria a reserva: ou os dois, ou nenhum.
  Future<bool> reservar(Reserva reserva) {
    final livro = _banco.collection('livros').doc(reserva.livro);
    return _banco.runTransaction((t) async {
      final livres = (await t.get(livro)).data()?['livres'] as int? ?? 0;
      if (livres < 1) return false;
      t
        ..update(livro, {'livres': livres - 1})
        ..set(_reservas.doc(), reserva);
      return true;
    });
  }
}
```

- **`snapshots()`** devolve um [`Stream`](/conceitos/builder-futurebuilder-e-streambuilder-no-flutter): a lista de agora e, depois, uma lista nova a cada mudança. O `get()` lê uma vez só.
- **`FieldValue.serverTimestamp()`** usa o relógio **do servidor**. O do celular pode estar errado.
- **`runTransaction`** repete a função se outra pessoa mexer no livro no meio do caminho. Assim, o último exemplar não sai para duas pessoas. Ela precisa de internet.
- O filtro por um campo com ordem por outro pede um **índice composto**. Na primeira vez, a consulta falha, e a mensagem de erro traz o endereço para criá-lo.

## As regras são a fechadura

O aplicativo fala **direto** com o banco. Quem desmontar o aplicativo pode mandar os próprios pedidos, sem passar pela sua tela. Por isso, cada pedido é conferido no Google pelas regras do arquivo `firestore.rules`:

```text firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /livros/{livro} {
      allow read: if true;
      allow write: if false;
    }
    match /reservas/{reserva} {
      allow read: if request.auth != null
                  && resource.data.leitor == request.auth.uid;
      allow create: if request.auth != null
                    && request.resource.data.leitor == request.auth.uid;
    }
  }
}
```

`resource` é o documento que já existe, e `request.resource` é o que querem gravar. Tudo que nenhuma regra libera fica **proibido**.

Repare em um conflito: com `livros` fechado para escrita, a função `reservar` de antes é **recusada**, porque ela diminui o campo `livres`. É o tipo de surpresa que aparece quando as regras chegam depois do código. Há duas saídas: liberar só essa mudança exata em uma regra mais longa, ou levar a reserva para uma **Cloud Function**, que roda no Google com permissão própria. Para algo que mexe com estoque ou dinheiro, prefira a segunda.

As regras também **não filtram**. Se a consulta pedir reservas de todo mundo, ela falha inteira, em vez de devolver só as permitidas. O `where('leitor', isEqualTo: uid)` precisa estar lá.

## Sem conexão

No Android e no iPhone, o Firestore já guarda no aparelho o que foi lido, e responde com isso quando a rede some. As escritas ficam em espera e sobem depois. Na web, essa guarda vem desligada.

Duas ressalvas. Se duas pessoas mudarem a mesma ficha, **vale a última escrita**. E a escrita comum sem rede não termina: um `await` em `set()` ou `add()` fica esperando o servidor. Na tela, não segure a pessoa nesse `await`: o `snapshots()` já mostra a mudança na hora.

## Quanto custa

Cobra-se por **documento lido, gravado e apagado**. Em dezembro de 2026, a faixa grátis de um projeto é de 50 mil leituras, 20 mil escritas e 20 mil exclusões por dia, com 1 GiB guardado.

Faça a conta com o Sebinho: um catálogo de mil livros, aberto inteiro por 50 pessoas, uma vez cada, gasta 50 × 1.000 = **50 mil leituras**. A faixa do dia acaba ali. Com `limit(20)`, a mesma visita gasta mil. Daí a regra: **toda consulta leva `limit`**.

Dois serviços ficam fora do plano grátis: **Cloud Storage** e **Cloud Functions** pedem o plano Blaze, pago conforme o uso e com cartão cadastrado, embora tenham uma cota sem custo. Se ligar o Blaze, crie logo um alerta de gasto.

## Testar sem tocar no projeto real

O Firebase tem um **emulador** que roda no seu computador, com banco e login de mentira. Ele é o lugar de experimentar as regras. Para o resto do código, o segredo é a tela não conhecer o Firebase: ela conhece uma interface, e as classes deste artigo ficam atrás dela.

```dart contrato.dart
import 'reservas_do_firestore.dart';

abstract interface class Reservas {
  Stream<List<Reserva>> daPessoa(String uid);
  Future<bool> reservar(Reserva reserva);
}
```

Com isso, o teste usa uma versão em memória. E, se um dia o Sebinho mudar de casa, a mudança fica [em uma camada só](/conceitos/repositorios-rede-banco-e-cache-no-flutter).

> [!sim] Escreva as regras no primeiro dia
>
> Coloque o `firestore.rules` junto do código e publique com `firebase deploy --only firestore:rules`. Cada coleção nova ganha a sua regra antes da primeira tela.

> [!nao] Deixar allow read, write: if true
>
> Qualquer pessoa na internet lê e apaga o banco inteiro. A própria documentação pede para nunca usar isso em produção.

> [!atencao] Sair da casa também tem preço
>
> As consultas, as regras e o formato dos documentos são próprios do Firebase. Mudar para outro serviço significa reescrever essa parte. Para muitos projetos vale a troca. Só decida sabendo, e guarde o Firebase atrás de uma interface.
