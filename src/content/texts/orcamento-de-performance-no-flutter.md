> [!definicao]
>
> Um **orçamento de performance** é uma lista de limites combinados: a abertura leva no máximo tanto, o código pesa no máximo tanto, a rolagem perde no máximo tantos quadros. O que passa do limite **não entra**, como não entra um código com teste quebrado. Ele troca a frase "está ficando pesado" por um número.

> [!analogia] A mesada em envelopes
>
> Na primeira semana, sobra dinheiro. No dia 20, acabou, e ninguém sabe em quê: foi um lanche aqui, uma figurinha ali. A avó ensina a dividir a mesada em **envelopes**: lanche, ônibus, passeio. Quando o do lanche fica magro, você percebe na hora, e **escolhe**. Dá para tirar do passeio e pôr no lanche. Só não dá para fingir que não viu.

```animacao
envelopes-da-mesada-fl
```

## Por que escrever

Ninguém aprova uma mudança que deixa a abertura dois segundos mais lenta. Todo mundo aprova dez que somam 200 ms cada. Olhada sozinha, cada uma é razoável, e o estrago aparece na soma.

O limite escrito muda a conversa. Quem quer pôr um pacote de 2 MB continua podendo. Só precisa **abrir espaço**: tirar outra coisa, carregar depois ou convencer o time de que vale a pena.

## Escolher os números

Quatro ou cinco medidas bastam. Estas são as do Sebinho, como **exemplo**:

| Medida | Limite | De onde veio |
| --- | --- | --- |
| Código compilado (arm64) | 9.000 KB | Versão atual, mais uma folga |
| Recursos (figuras, fontes) | 6.000 KB | Versão atual, mais uma folga |
| Primeiro quadro, em um celular simples | 1.200 ms | Teste com leitores de verdade |
| Rolagem, percentil 90 do Dart | 8 ms | Metade do prazo de um quadro |
| Cartões montados ao abrir a estante | 20 | Uma tela e meia |

Três jeitos de chegar a um número:

- **O que se tem hoje.** Meça e proíba piorar. É o melhor começo para um projeto que já existe.
- **O que a pessoa sente.** Mostre a duas ou três pessoas, no aparelho delas, e veja onde começam a reclamar.
- **O que a loja cobra.** O Google Play tem marcas próprias, e elas são o limite do vexame. Seu orçamento fica bem abaixo.

> [!nao] Copiar o limite de outro aplicativo
>
> Um editor de vídeo e um bloco de notas não têm o mesmo orçamento. Números de artigo, inclusive os desta tabela, servem para mostrar o formato.

## O arquivo

O orçamento mora no projeto, ao lado do código. Assim, mudar um limite aparece na revisão, com autor e motivo:

```json orcamento.json
{
  "codigo_kb": 9000,
  "recursos_kb": 6000,
  "primeiro_quadro_ms": 1200,
  "rolagem_p90_ms": 8,
  "cartoes_ao_abrir": 20
}
```

## O fiscal

O programa que confere é Dart puro, com quatro situações possíveis:

```dart orcamento.dart
enum Situacao { folga, apertado, estourou, semMedida }

class Linha {
  const Linha(this.nome, this.limite, this.medido);

  final String nome;
  final num limite;
  final num? medido;

  Situacao get situacao => switch (medido) {
    null => Situacao.semMedida,
    final m when m > limite => Situacao.estourou,
    final m when m > limite * 0.9 => Situacao.apertado,
    _ => Situacao.folga,
  };

  @override
  String toString() {
    final uso = medido == null ? '--' : '${(medido! / limite * 100).round()}%';
    return '${situacao.name.padRight(10)} ${nome.padRight(20)} '
        '${medido ?? '?'} de $limite ($uso)';
  }
}

List<Linha> conferir(Map<String, num> limites, Map<String, num> medidas) => [
  for (final MapEntry(:key, :value) in limites.entries)
    Linha(key, value, medidas[key]),
];

/// Faltar uma medida também reprova: fiscal cego não aprova nada.
bool reprovado(List<Linha> linhas) => linhas.any(
  (l) => l.situacao == Situacao.estourou || l.situacao == Situacao.semMedida,
);
```

A última função esconde uma decisão importante. Se o passo que mede quebrar e a medida **sumir**, o fiscal reprova. Do contrário, um erro no script de medição deixaria tudo verde para sempre.

O programa que junta as pontas lê os arquivos que as ferramentas já produzem:

```dart tool/conferir_orcamento.dart
import 'dart:convert';
import 'dart:io';

import 'orcamento.dart';

Map<String, dynamic> _ler(String caminho) {
  final arquivo = File(caminho);
  if (!arquivo.existsSync()) return const {};
  return jsonDecode(arquivo.readAsStringSync()) as Map<String, dynamic>;
}

Map<String, num> colherMedidas(String build) {
  final codigo = File('$build/app.so');
  final abertura = _ler('$build/start_up_info.json');
  final rolagem = _ler('$build/integration_response_data.json')['rolagem'];
  return {
    if (codigo.existsSync()) 'codigo_kb': codigo.lengthSync() ~/ 1000,
    if (abertura['timeToFirstFrameRasterizedMicros'] case final int micros)
      'primeiro_quadro_ms': micros ~/ 1000,
    if (rolagem case {
      '90th_percentile_frame_build_time_millis': final num p90,
    })
      'rolagem_p90_ms': p90,
  };
}

void main(List<String> args) {
  final [arquivoDoOrcamento, pastaBuild] = args;
  final limites = _ler(arquivoDoOrcamento).cast<String, num>();
  final linhas = conferir(limites, colherMedidas(pastaBuild));
  linhas.forEach(print);
  if (reprovado(linhas)) {
    stderr.writeln('Orçamento estourado. Corte, adie ou justifique.');
    exitCode = 1;
  }
}
```

- O **`exitCode`** é o número com que um programa termina. Zero é sucesso. Qualquer outro faz o CI marcar a mudança como reprovada.
- O `app.so` é o código compilado do Android. O caminho dele dentro de `build` varia: copie-o para lá em um passo anterior.

Criamos os três arquivos com valores inventados e rodamos o fiscal:

```text
apertado   codigo_kb            8420 de 9000 (94%)
estourou   primeiro_quadro_ms   1380 de 1200 (115%)
folga      rolagem_p90_ms       5.2 de 8 (65%)
Orçamento estourado. Corte, adie ou justifique.
código de saída: 1
sem medida: reprovado
```

A linha `apertado` é o aviso amarelo: passou de 90% do limite. Ninguém é barrado por ela, e o time sabe que a próxima mudança grande precisa de um corte antes.

## Pôr no caminho

| Quando | O que roda | Por quê |
| --- | --- | --- |
| A cada envio de código | Contagens e tamanho | São rápidos e não variam |
| Uma vez por dia, em um celular separado | Abertura e rolagem | Precisam de aparelho |
| Antes de publicar | Tudo | É a última porta |

O passo a passo de montar esse caminho está em [CI/CD para Flutter](/conceitos/ci-cd-para-flutter).

## Quando estoura

**O que fazer com a mudança reprovada**

```fluxo
Confirmar: rodar de novo e ver se não foi vaivém da medida
Achar o culpado: comparar com a versão anterior no DevTools
Cortar: resolver na própria mudança, se der
Adiar: carregar depois o que poucos usam
Trocar: abrir espaço tirando outra coisa
Aumentar o limite: com motivo escrito na revisão
```

Aumentar o limite faz parte. O que o orçamento impede é aumentar **sem ninguém decidir**.

O movimento contrário também vale. Quando uma melhoria deixa folga, **abaixe** o limite na mesma mudança. Sem isso, a folga é gasta em um mês, e o trabalho some.

> [!atencao] Comece com um envelope só
>
> Escolha o tamanho do código. Ele é medido em qualquer computador, não varia e pega o pacote pesado que entrou sem ninguém notar. Os outros vêm depois que o time se acostumar.
