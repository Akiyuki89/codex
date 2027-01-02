> [!definicao]
>
> **Empacotar** é transformar o projeto em algo que roda **sem o editor**. A Unreal compila o código, converte as imagens, sons e fases para o formato do aparelho (o *cook*, ou preparo) e junta o resultado em uma pasta com um executável.

> [!analogia] A peça em turnê
>
> O grupo vai apresentar em outra cidade. No caminhão entra **o que aparece em cena**: cenário, figurino, luz. Ficam em casa os rascunhos, a mesa de corte, os figurinos que não foram usados. O contrarregra segue o roteiro. Se um objeto só foi combinado **de boca**, e não está escrito, ele fica para trás.

```animacao
peca-em-turne-cpp
```

## As etapas

**Do projeto à pasta**

```fluxo
Build | Compila o C++ para o aparelho escolhido
Cook | Converte o conteúdo usado: texturas, malhas, shaders
Stage | Copia executável e conteúdo para uma pasta separada
Package | Junta no formato do aparelho: pasta, .apk, .ipa
Deploy e Run | Envia para o aparelho e abre, se você pedir
```

O preparo explica por que o primeiro pacote leva tanto tempo, e por que o jogo pronto não abre arquivos `.uasset` soltos. O conteúdo fica em arquivos grandes, `.pak`, `.ucas` e `.utoc`, como em [Empacotar assets](/conceitos/empacotar-assets-em-jogos).

## Antes de clicar

Em **Project Settings**:

| Onde | O quê |
| --- | --- |
| Maps & Modes | **Game Default Map**: a fase que abre. Vazia ou errada, o jogo abre em tela preta |
| Packaging, List of maps to include | As fases que só são abertas pelo nome, no código |
| Description | Nome, versão e empresa |
| Platforms, Windows | O ícone |

Depois, no menu **Platforms**, escolha Windows, a configuração e **Package Project**. O resultado vai para a pasta que você indicar. Este passo a passo vem da documentação da 5.9, para você seguir na sua máquina.

## Qual configuração

| | Depurar | Medir | Entregar |
| --- | --- | --- | --- |
| **DebugGame** | Sim: o seu código sem otimização | Não | Não |
| **Development** | Dá para o gasto | Dá para uma ideia | Não |
| **Test** | Pouco | **Sim** | Não |
| **Shipping** | Não: sem console, sem `stat` | Não | **Sim** |

A **Test** não vem na engine instalada pelo launcher: pede a engine compilada a partir do código, que a Epic oferece no GitHub.

O Shipping tira linhas que você pode estar usando sem saber. Uma delas é o `check()`: por padrão, a expressão inteira **não é executada**. Nunca escreva `check(Abrir())`: na versão final, nada abre. Para isso existe o `verify()`, que sempre executa.

## O arquivo que ficou em casa

O preparo começa nas fases incluídas e segue as referências, [fortes e fracas](/conceitos/carregar-assets-referencias-fortes-e-fracas-na-unreal). O que ninguém aponta fica de fora. Aí mora o susto: no editor tudo existe, e no pacote falta o chefe.

```ramos
Como o seu código encontra o arquivo?
Uma UPROPERTY preenchida no Blueprint -> Vai junto
Uma linha de uma Data Table usada -> Vai junto
Um texto montado: "/Game/Chefes/" mais o nome -> Fica de fora
Um Data Asset primário registrado no Asset Manager -> Vai, conforme a regra que você definir
```

Para o terceiro caso, acrescente a pasta em **Additional Asset Directories to Cook**. Melhor ainda é trocar o texto por uma referência.

O contrário também acontece: pastas de teste e pacotes comprados vão junto porque **uma** fase de rascunho os usa. Tire a fase da lista. O **Size Map** mostra o que mais pesa.

## Sem clicar

Para a máquina da equipe montar sozinha, a Unreal tem uma linha de comando:

```bash
Engine/Build/BatchFiles/RunUAT.bat BuildCookRun \
  -project=C:/Jogos/Faisca/Faisca.uproject \
  -platform=Win64 -clientconfig=Shipping \
  -build -cook -stage -pak -archive -archivedirectory=C:/Pacotes
```

A barra no fim da linha serve para caber aqui: no Windows, escreva tudo em uma linha. No Linux e no macOS, é `RunUAT.sh`. Ponha isso em uma [montagem automática](/conceitos/integracao-continua-para-cpp) que roda toda noite, depois dos [testes](/conceitos/testes-automaticos-na-unreal). Se hoje quebrou, foi algo de hoje.

## Outros aparelhos

| Destino | O que muda |
| --- | --- |
| Linux | No Windows, instala-se um compilador cruzado da Epic |
| Android | SDK e NDK nas versões que a página da sua engine pede |
| iPhone | Precisa de um Mac e de conta de desenvolvedor da Apple |
| Consoles | Só com contrato com a fabricante e o código da engine pelo GitHub |
| Navegador | A 5.9 trouxe uma saída para a web, ainda experimental |

## Antes de mandar para alguém

1. Copie a pasta para **outro computador**, sem Unreal nem Visual Studio. O instalador das bibliotecas da Microsoft pode ser incluído nas opções de empacotamento.
2. Abra sem o save antigo, como um jogador novo.
3. Troque o idioma, a resolução e tire o controle no meio.
4. Guarde os **símbolos** (`.pdb`) daquela versão exata. Sem eles, um [relatório de queda](/conceitos/relatorios-de-falha-crash-dumps) é uma lista de números.
5. Confira a [licença](/conceitos/instalar-e-criar-um-projeto-na-unreal) da sua versão, se for vender.

> [!atencao] Empacotar só no fim
>
> Quem empacota pela primeira vez na véspera descobre, de uma vez, o arquivo que faltou, o plugin que só funciona no editor e o código dentro de `WITH_EDITOR`, que não existe no jogo final. Faça o primeiro pacote no **primeiro dia**, com um cubo na tela, e repita toda semana.
