> [!definicao]
>
> **Liberação gradual** é entregar a versão nova a uma parte das pessoas, olhar, e só então aumentar. **Volta atrás** é o que se faz quando ela tem defeito. Em um aplicativo, a segunda é lenta e incompleta. É por isso que a primeira existe.

> [!analogia] O pé antes do mergulho
>
> Ninguém conhece aquele rio. O menino põe o **pé**, sente a água, entra até o joelho, dá três passos. Se o fundo some, ele recua com a perna molhada. Quem mergulha de cabeça também descobre o fundo, mas de outro jeito. E repare: nem quem só molhou o pé consegue ficar **seco** de novo.

```animacao
pe-na-agua-fl
```

## Por que não existe desfazer

Em um site, volta-se a versão antiga no servidor, e o próximo clique já a recebe. No celular:

- a versão nova está **instalada**, e a loja não a retira de ninguém;
- o Android e a App Store não instalam um build **menor** por cima;
- a versão com o conserto pode passar por revisão, e a pessoa ainda precisa atualizar.

Entre a descoberta e o conserto na mão de todos, passam dias. O que dá para controlar é **quantas pessoas** caem no buraco.

## Google Play: você escolhe a porcentagem

Ao publicar uma atualização, o painel pede a porcentagem. Regras que valem a pena saber:

- Só existe para **atualizações**. A primeira publicação vai para todos.
- A porcentagem **não sobe sozinha**. Se você esquecer, ela fica em 5% para sempre.
- As pessoas são sorteadas, e as mesmas continuam se você parar e retomar.
- **Parar** (*halt*) impede novas entregas. Quem já recebeu fica com ela.

Até uma liberação completa pode ser interrompida, pela API do Google Play. Ajuda quem ainda não atualizou.

## App Store: o calendário é fixo

A liberação em fases leva sete dias, e as parcelas são da Apple:

| Dia | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Atualização automática para | 1% | 2% | 5% | 10% | 20% | 50% | 100% |

Dá para **pausar** por até 30 dias somados, ou liberar para todos de uma vez. Uma diferença importante: isso só vale para quem atualiza **automaticamente**. Quem abre a loja e toca em atualizar recebe na hora, em qualquer dia.

## Quando subir, quando parar

"Está tudo bem?" não se responde no olho. Se a versão antiga quebra para 3 pessoas em cada mil, e 1 de 200 quebrou na nova, isso é ruim ou é azar? Um programa ajuda a não se enganar:

```dart
import 'dart:math';

enum Decisao { esperar, subir, parar }

/// Compara as falhas da versão nova com o que se esperaria da antiga.
({Decisao decisao, double esperadas, double tolerancia}) avaliar({
  required double taxaAntiga,
  required int pessoas,
  required int comFalha,
}) {
  final esperadas = pessoas * taxaAntiga;
  // Uma margem para o acaso: três desvios acima do esperado.
  final tolerancia = esperadas + 3 * sqrt(max(esperadas, 1));
  final decisao = switch (comFalha) {
    final f when f > tolerancia => Decisao.parar,
    _ when esperadas < 3 => Decisao.esperar, // gente de menos para concluir
    _ => Decisao.subir,
  };
  return (decisao: decisao, esperadas: esperadas, tolerancia: tolerancia);
}

void main() {
  const casos = [(200, 1), (200, 6), (2000, 7), (2000, 25)];
  for (final (pessoas, falhas) in casos) {
    final r = avaliar(taxaAntiga: 0.003, pessoas: pessoas, comFalha: falhas);
    print(
      '${'$pessoas'.padLeft(5)} pessoas, ${'$falhas'.padLeft(2)} com falha: '
      'esperadas ${r.esperadas.toStringAsFixed(1)}, '
      'aceita até ${r.tolerancia.toStringAsFixed(1)} -> ${r.decisao.name}',
    );
  }
}
```

```text
  200 pessoas,  1 com falha: esperadas 0.6, aceita até 3.6 -> esperar
  200 pessoas,  6 com falha: esperadas 0.6, aceita até 3.6 -> parar
 2000 pessoas,  7 com falha: esperadas 6.0, aceita até 13.3 -> subir
 2000 pessoas, 25 com falha: esperadas 6.0, aceita até 13.3 -> parar
```

- Com 200 pessoas, uma falha não prova **nada**. O certo é esperar mais gente.
- Seis falhas nas mesmas 200 já gritam. Não precisa esperar para parar.
- Com 2.000, dá para distinguir o azar do defeito.

Por isso 1% de um aplicativo pequeno não ensina. Com mil usuários, comece em 20%. Com um milhão, 1% já é uma multidão.

E falha não é tudo. Olhe também a [lentidão](/conceitos/performance-nos-aparelhos-dos-usuarios-no-flutter), as avaliações da semana e o que importa para o negócio: as **reservas concluídas** caíram? Um botão que sumiu não gera falha nenhuma.

### Um roteiro

**Uma liberação sem susto**

```fluxo
Publique em uma terça de manhã, com o time acordado, e nunca na sexta à tarde.
Deixe 5% por um dia. Olhe as falhas da versão nova, e só dela.
Suba para 20% e espere mais um dia.
Suba para 50%.
Chegue a 100% e continue olhando por uma semana.
```

## Deu errado

Uma escada, do mais rápido ao mais lento:

| O que fazer | Tempo | Quem é atendido |
| --- | --- | --- |
| Desligar a [chave](/conceitos/feature-flags-no-flutter) no servidor | minutos | todos, se a chave já existia |
| Consertar no servidor | minutos a horas | todos |
| Parar a liberação | na hora | só quem ainda não recebeu |
| Publicar o conserto | horas a dias | quem atualizar |

### 1. A chave

É a única que alcança quem **já instalou**. Ela precisa ter sido posta antes. Novidade arriscada sem chave é mergulho de cabeça.

### 2. O servidor

Muitas falhas nascem de uma resposta que o aplicativo não esperava. Devolver o formato antigo resolve na hora, para todas as versões.

### 3. A volta atrás, que é um passo à frente

Não existe republicar o build 57. Pegue o **código** da 1.4.0, dê um número **maior** e publique:

```bash
git switch -c volta-da-1.5 v1.4.0
flutter build appbundle --build-name=1.5.1 --build-number=62
```

Parece simples, e tem uma armadilha: o **banco de dados do aparelho**. Se a 1.5.0 mudou as tabelas, o código da 1.4.0 vai abrir um banco que não conhece. Antes de voltar, responda: o código velho lê o que o novo gravou? Mudar o banco só **acrescentando** colunas, sem apagar as antigas por uma versão ou duas, mantém essa porta aberta.

Muitas vezes, consertar a linha com defeito sobre a versão nova é mais seguro do que voltar tudo.

### 4. Pressa na revisão

A Apple aceita pedidos de **revisão acelerada** para defeito grave. Mande os passos que reproduzem o problema. Guarde o pedido para emergências de verdade.

## Consertar sem passar pela loja

O Flutter não traz isso. O **Shorebird** é um serviço pago de outra empresa que entrega correções só de Dart direto aos aparelhos: ele baixa em segundo plano e vale na abertura **seguinte**.

O que saber antes de adotar:

- Usa um motor do Flutter **modificado**. A versão da loja já precisa ter sido feita com ele.
- Código nativo, plugin novo e troca de versão do Flutter continuam exigindo a loja.
- As regras das lojas valem. A Apple não aceita que o aplicativo baixe código que mude o que ele é. Correção de defeito é o uso previsto, e não um caminho para fugir da revisão.
- Passa a existir uma segunda "versão": o número do remendo precisa aparecer no relatório de falhas.

## Compatível para os dois lados

Durante a liberação, as duas versões estão vivas ao mesmo tempo. Então:

- o **servidor** aprende o formato novo **antes** de o aplicativo sair;
- o formato antigo só some quando [quase ninguém](/conceitos/versoes-e-numeros-de-build-no-flutter) usa a versão velha, o que leva meses;
- a mesma pessoa pode ter um celular em cada versão. Teste isso.

- [ ] A novidade arriscada está atrás de uma chave
- [ ] Alguém tem o nome na escala para olhar amanhã
- [ ] Sei a taxa de falhas da versão anterior
- [ ] O código antigo abre o banco que o novo gravou
- [ ] O servidor já entende as duas versões

> [!sim] Quando usar
>
> Em toda atualização, desde que haja gente suficiente para a parcela ensinar algo. Não custa nada, e já salvou muita sexta-feira.

> [!nao] Quando não usar
>
> Correção de falha de segurança grave, já explorada. Aí o risco é demorar: libere para todos e peça a atualização.

> [!atencao] Resumindo
>
> Molhe o pé, espere, avance. Saiba de antemão a que altura da água você volta, e lembre que voltar também é andar.
