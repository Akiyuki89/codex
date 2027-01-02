> [!definicao]
>
> Esta é uma lista de **sintomas**. Cada um traz a causa mais frequente e o conserto. Serve para consultar quando algo quebra, e para ler uma vez antes, porque vários destes erros não dão aviso nenhum.

> [!analogia] A caixa de primeiros socorros
>
> Na tampa da caixa da oficina há uma folha colada: **queimou, água fria; cortou, aperte com gaze; caiu algo no olho, não esfregue**. Ninguém estuda medicina na hora do susto. Olha o sintoma, faz o primeiro passo certo e, se não passou, procura quem entende.

```animacao
primeiros-socorros-cpp
```

## Não compila

| Mensagem ou sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| `unresolved external symbol` | Falta um módulo, ou a função foi declarada e não escrita | Veja o [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal) e o nome no `.cpp` |
| O `.generated.h` deve ser o último include | Alguém pôs um include abaixo dele | Suba os outros |
| Erro estranho dentro de um `.generated.h` | Falta `GENERATED_BODY()`, ou um `;` no seu `.h` | Olhe o **seu** cabeçalho, não o gerado |
| A classe precisa do prefixo `A` ou `U` | O nome não combina com a classe-mãe | [Corrija a letra](/conceitos/o-cpp-da-unreal-e-diferente) |
| `cannot open include file` | O módulo não está na lista, ou o caminho mudou | A página da classe mostra o include certo |
| `no member named` em um tipo que existe | Só há a declaração antecipada (`class UFoo;`) | Inclua o cabeçalho no `.cpp` |

Leia a janela **Output**, e não a **Error List** do Visual Studio: a segunda mistura erros do editor de texto, que às vezes nem são reais.

## Compila, e não abre

**"The following modules are missing or built with a different engine version"**. O editor oferece compilar. Se falhar, ele não diz por quê. Abra o projeto no Visual Studio e compile: o erro verdadeiro aparece lá.

Se a montagem passa e o editor cai ao abrir, suspeite de um **construtor**. Ele roda na [abertura](/conceitos/o-ciclo-de-vida-de-um-actor-na-unreal), antes de haver mundo. Um `GetWorld()->...` ali derruba tudo.

## Cai durante o jogo

```ramos
Como é a queda?
Sempre na mesma linha, com endereço perto de zero -> Ponteiro nulo: quem deveria preencher?
Cada vez em um lugar -> Objeto recolhido: falta UPROPERTY
Ao trocar de fase ou fechar -> Alguém guardou um Actor da fase antiga
Com "Assertion failed" -> Leia a frase: é a engine explicando a regra quebrada
```

Ponteiro nulo de primeira viagem tem três origens:

1. O campo ficou **vazio no Blueprint**. Você criou a `UPROPERTY` e esqueceu de escolher o arquivo.
2. A peça foi criada com nome igual ao de outra, ou o Blueprint ficou com uma versão antiga dela.
3. O outro objeto ainda não nasceu: dois `BeginPlay` sem ordem garantida.

Para dados que **têm de** existir, diga isso no código:

```cpp Chocadeira.cpp trecho
void AChocadeira::BeginPlay() {
  Super::BeginPlay();
  if (!ensureMsgf(ClasseDaBateria, TEXT("%s: escolha a bateria no Blueprint"), *GetName())) {
    return;                       // avisa com a pilha de chamadas e continua
  }
}
```

`ensure` avisa e segue. `check` para o programa. Use o segundo quando continuar estragaria algo, como um arquivo salvo. Trechos para compilar no seu projeto.

## Não cai, e faz errado

| Sintoma | Causa provável |
| --- | --- |
| `BeginPlay` do Blueprint não roda | Faltou `Super::BeginPlay()` no C++ |
| Mudei o valor no C++ e nada mudou | O Blueprint ou a cópia na fase guarda o valor antigo: clique na setinha amarela para voltar ao padrão |
| O inimigo criado pelo código não pensa | *Auto Possess AI* está só para os que já estavam na fase |
| O evento de encostar não dispara | [As duas formas](/conceitos/colisao-canais-e-traces-na-unreal) precisam gerar eventos |
| Nada aconteceu, e no log há *Accessed None* | Um Blueprint usou uma variável vazia |
| Anda mais rápido em outra máquina | Faltou multiplicar por `DeltaTime` |
| Funciona para mim e não para o outro jogador | A mudança não foi [no servidor](/conceitos/replicacao-na-unreal) |

## O Live Coding confunde

Ele troca funções com o editor aberto. Ao mudar o **cabeçalho**, o resultado pode misturar o novo com o velho. Os sinais: uma variável que não aparece no Details, um Blueprint que perdeu valores, uma queda sem sentido. Antes de procurar o defeito, feche o editor, compile pelo Visual Studio e abra de novo. Se sumiu, não era defeito seu.

E não salve os Blueprints enquanto o estado estiver estranho: salvar grava a confusão.

## Achar sozinho

**Quando nada na lista serviu**

```fluxo
Registro | Saved/Logs/Faisca.log. Procure Error e Warning antes da queda
Depurador | Abra pelo Visual Studio com F5, em DebugGame Editor. Ele para na linha
Símbolos | Sem os Editor Symbols instalados, a pilha mostra só endereços da engine
Metade | Desligue metade do que mudou hoje. Voltou a funcionar? Está na metade desligada
Limpeza | Apague Binaries e Intermediate e compile. Por último, não por primeiro
```

Como ler a lista de funções da queda está em [Ler uma pilha de chamadas](/conceitos/ler-uma-pilha-de-chamadas).

> [!atencao] O if que esconde
>
> Pôr `if (Ponteiro)` em volta da linha que caiu faz a queda sumir, e o robô passa a não pegar baterias, em silêncio. Antes do `if`, responda: ele **podia** estar vazio aqui? Se não podia, use `ensure` e vá atrás de quem deveria ter preenchido.
