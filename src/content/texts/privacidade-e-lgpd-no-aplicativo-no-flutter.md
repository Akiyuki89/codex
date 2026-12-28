> [!definicao]
>
> A **LGPD**, Lei Geral de Proteção de Dados (nº 13.709, de 2018), diz como tratar **dados pessoais** no Brasil. Dado pessoal é toda informação ligada a uma pessoa identificada ou **identificável**. Nome e CPF são. A localização, o número do aparelho e a lista de livros emprestados também podem ser, quando dá para chegar em alguém por eles.

> [!analogia] A vizinha que guarda a correspondência
>
> Você viaja e pede à vizinha que guarde suas cartas. A boa vizinha recolhe **só as suas**, não abre, não comenta na padaria e devolve tudo na volta. Se você disser "não precisa mais", ela **para no mesmo dia**. A outra abre para "organizar", tira cópia "por garantia" e conta para a cunhada. As duas tinham as mesmas cartas nas mãos. O que muda é o que cada uma fez com a confiança.

```animacao
vizinha-das-cartas-fl
```

> [!nao] Isto não é parecer jurídico
>
> Este artigo traduz a lei para decisões de quem programa. Textos de política, contratos e casos com dados de saúde ou de crianças pedem um advogado.

## O vocabulário mínimo

| Palavra da lei | Quer dizer |
| --- | --- |
| **Titular** | A pessoa dona dos dados: o leitor do Sebinho |
| **Controlador** | Quem decide o que fazer com eles: a biblioteca |
| **Operador** | Quem trata em nome dela: a empresa da nuvem, o serviço de estatística |
| **Tratamento** | Qualquer coisa que se faça: coletar, guardar, ler, enviar, apagar |
| **Base legal** | O motivo permitido para tratar |
| **ANPD** | A Agência Nacional de Proteção de Dados, que fiscaliza |

Dado **sensível** é uma lista fechada, com exigência maior: origem racial ou étnica, religião, opinião política, filiação a sindicato, saúde, vida sexual, genética e **biometria**. Preste atenção ao que parece inofensivo. Uma lista de livros emprestados pode revelar religião ou doença.

## Um motivo para cada dado

Consentimento é **uma** das bases legais, e não a única. Pedir "aceito" para tudo é erro comum. Para emprestar um livro, guardar o endereço da entrega faz parte do **contrato**. Já a estatística de uso é outra história:

| Dado no Sebinho | Para quê | Motivo provável | Por quanto tempo |
| --- | --- | --- | --- |
| Nome e e-mail | Ter conta | Contrato | Enquanto a conta existir |
| Endereço | Entregar o livro | Contrato | Até a entrega, e o prazo legal |
| Livros olhados | Sugestões | Consentimento | 90 dias |
| Falhas do aplicativo | Consertar erros | Interesse legítimo, avaliado | 30 dias |
| Data de nascimento | Nada | Não colete | |

A última linha é a mais valiosa. A tabela obriga a escrever o **para quê**. Quando a coluna fica vazia, o campo sai do formulário.

## Pedir por finalidade, e aceitar o não

Cada finalidade tem o seu "sim". Todas começam em **não**. E é preciso guardar **quando** e **para qual texto** a pessoa respondeu:

```dart consentimentos.dart
import 'package:flutter/foundation.dart';

enum Finalidade {
  sugestoes('Usar os livros que você olhou para sugerir outros'),
  estatisticas('Contar quais telas são usadas');

  const Finalidade(this.descricao);
  final String descricao;
}

/// A resposta guarda o texto que a pessoa leu e a hora.
typedef Resposta = ({bool aceitou, int versaoDoTexto, DateTime quando});

class Consentimentos extends ChangeNotifier {
  Consentimentos({
    required this.versaoAtual,
    required this.agora,
    required this.aoRetirar,
    Map<Finalidade, Resposta> guardados = const {},
  }) : _respostas = {...guardados};

  final int versaoAtual;
  final DateTime Function() agora;

  /// Para a coleta e pede ao servidor que apague o que já foi.
  final Future<void> Function(Finalidade) aoRetirar;
  final Map<Finalidade, Resposta> _respostas;

  /// Sem resposta, ou com resposta a um texto antigo, é não.
  bool pode(Finalidade f) => switch (_respostas[f]) {
    (aceitou: true, :final versaoDoTexto, quando: _) =>
      versaoDoTexto == versaoAtual,
    _ => false,
  };

  bool precisaPerguntar(Finalidade f) =>
      _respostas[f]?.versaoDoTexto != versaoAtual;

  Future<void> responder(Finalidade f, {required bool aceitou}) async {
    final podia = pode(f);
    _respostas[f] = (
      aceitou: aceitou,
      versaoDoTexto: versaoAtual,
      quando: agora(),
    );
    notifyListeners();
    if (podia && !aceitou) await aoRetirar(f);
  }
}
```

A tela é a mesma para aceitar e para voltar atrás. Fica nos ajustes, e não só na primeira abertura:

```dart tela_de_privacidade.dart
import 'package:material_ui/material_ui.dart';

import 'consentimentos.dart';

class TelaDePrivacidade extends StatelessWidget {
  const TelaDePrivacidade({super.key, required this.consentimentos});

  final Consentimentos consentimentos;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Seus dados')),
    body: ListenableBuilder(
      listenable: consentimentos,
      builder: (context, _) => ListView(
        children: [
          for (final f in Finalidade.values)
            SwitchListTile(
              title: Text(f.descricao),
              value: consentimentos.pode(f),
              onChanged: (aceitou) =>
                  consentimentos.responder(f, aceitou: aceitou),
            ),
          const ListTile(title: Text('Baixar uma cópia dos meus dados')),
          const ListTile(title: Text('Excluir minha conta')),
        ],
      ),
    ),
  );
}
```

O teste conta a história de uma leitora que aceita, muda de ideia e, meses depois, encontra um texto novo:

```text
ao instalar: pode sugerir? false
aceitou: pode sugerir? true, estatísticas? false
voltou atrás: pode sugerir? false, apagar no servidor: [sugestoes]
texto novo: pode sugerir? false, perguntar de novo? true
```

Quem coleta pergunta **antes**: `if (consentimentos.pode(Finalidade.sugestoes))`. E serviços de estatística que começam a coletar sozinhos precisam de atenção. Desligue a coleta automática na configuração deles e só ligue depois do sim.

> [!nao] O botão cinza
>
> "Aceitar tudo" grande e colorido, "Ajustes" pequeno e apagado. A pessoa tem direito a uma escolha livre e informada. Dois botões do mesmo tamanho resolvem.

## Os direitos viram telas

A pessoa pode pedir, a qualquer momento:

| Direito | No aplicativo |
| --- | --- |
| Saber o que existe sobre ela e ter acesso | Baixar uma cópia. A declaração completa tem prazo de até 15 dias |
| Corrigir | Tela de perfil que edita tudo |
| Retirar o consentimento | As chaves da tela anterior |
| Apagar | Excluir a conta |

**Excluir a conta** também é regra das duas lojas. Quem deixa criar conta no aplicativo precisa deixar **apagar ali dentro**. O Google Play pede ainda um endereço na web, para quem já desinstalou. Desativar não conta: é apagar a conta e os dados ligados a ela. O que a lei obriga a guardar, como nota fiscal, fica, e a tela **diz isso**.

## O que as lojas perguntam

- **Google Play: segurança dos dados.** Um formulário sobre o que é coletado, para quê, e se é cifrado no caminho.
- **App Store: etiquetas de privacidade.** A mesma ideia, por tipo de dado.
- **iPhone: `PrivacyInfo.xcprivacy`.** Um arquivo que declara dados coletados e o motivo de usar certas funções do sistema. Muitos pacotes, inclusive o próprio Flutter, precisam trazer o seu. Atualize os que não trazem.
- **iPhone: rastreamento.** Para seguir a pessoa por aplicativos de **outras** empresas, é preciso pedir pela janela do sistema.
- **Política de privacidade.** Um link na página da loja **e** dentro do aplicativo.

As respostas incluem o que os **pacotes** fazem. Se o serviço de falhas coleta o modelo do aparelho, a resposta é sua. Leia a página de cada um antes de preencher.

## Onde os dados escapam sem querer

- **Registros.** `print(usuario)` manda nome e e-mail para o registro do aparelho. Veja [Registro de logs](/conceitos/registro-de-logs-em-dart).
- **Relatório de falhas.** A mensagem do erro pode levar o que a pessoa digitou.
- **Foto da tela.** O sistema guarda uma imagem ao trocar de aplicativo. No Android, o widget `SensitiveContent` cobre a tela durante o compartilhamento dela.
- **Cópia de segurança.** O que está no banco local pode ir para a nuvem da pessoa.
- **Endereços.** Dado pessoal em `?email=ana@...` fica no registro de todo servidor do caminho.

## Quando dá errado

Se houve um vazamento com risco ou dano relevante, o controlador comunica a **ANPD** e as pessoas em **três dias úteis**. O tempo é curto para começar a procurar quem avisar. Deixe escrito, antes, quem decide, quem comunica e onde estão os registros.

> [!sim] Crianças
>
> Aplicativo usado por crianças tem regras próprias: a LGPD pede o consentimento de um dos pais ou do responsável. E o Estatuto Digital da Criança e do Adolescente (Lei nº 15.211, de 2025) vale desde 17 de março de 2026. Se o seu público inclui menores de idade, comece por essa leitura.

- [ ] Cada campo do cadastro tem um **para quê** escrito
- [ ] As finalidades opcionais começam desligadas
- [ ] Voltar atrás tem o mesmo número de toques que aceitar
- [ ] Excluir a conta funciona, e já testamos
- [ ] Os formulários das lojas conferem com o que o aplicativo faz **hoje**
