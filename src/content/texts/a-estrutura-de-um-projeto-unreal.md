> [!definicao]
>
> Um **projeto Unreal** é uma pasta com um arquivo `.uproject` dentro. As outras pastas se dividem em dois grupos: as que guardam **o seu trabalho** e as que a engine **gera sozinha** e pode refazer.

> [!analogia] A padaria fecha para a mudança
>
> Na mudança, o padeiro leva o **caderno de receitas, o fermento e a lista de fornecedores**. Os pães de ontem e a farinha espalhada no balcão ficam para trás. No endereço novo, a primeira fornada refaz os pães. Se ele esquecer o caderno, não há forno que resolva.

```animacao
mudanca-da-padaria-cpp
```

## As pastas, uma por uma

```arvore
Faisca/
├── Faisca.uproject (a ficha do projeto: versão, módulos e plugins)
├── Source/ (o seu C++)
├── Content/ (fases, modelos, sons, Blueprints)
├── Config/ (configurações em texto, arquivos .ini)
├── Plugins/ (peças de fora, só deste projeto)
├── Binaries/ (o que o compilador produziu)
├── Intermediate/ (sobras da montagem)
├── DerivedDataCache/ (arquivos já convertidos)
└── Saved/ (registros, cópias automáticas, jogos salvos)
```

| Pasta | É seu? | Posso apagar? |
| --- | --- | --- |
| `Source`, `Content`, `Config` | Sim | Nunca |
| `Plugins` | O código, sim | Não |
| `Binaries` | Não | Sim, e depois é preciso compilar |
| `Intermediate` | Não | Sim |
| `DerivedDataCache` | Não | Sim, e a próxima abertura fica lenta |
| `Saved` | Quase nada | Olhe antes: os jogos salvos de teste ficam em `Saved/SaveGames` |

Essa tabela explica o conselho mais ouvido nos fóruns quando o projeto enlouquece: feche o editor, apague `Binaries` e `Intermediate`, clique com o botão direito no `.uproject` e peça **Generate Visual Studio project files**. Nenhum dado seu se perde.

## Dentro de Source

```arvore
Source/
├── Faisca.Target.cs (como montar o jogo)
├── FaiscaEditor.Target.cs (como montar o editor com o seu código)
└── Faisca/
    ├── Faisca.Build.cs (de quais partes da engine ele precisa)
    ├── Faisca.h
    ├── Faisca.cpp
    ├── Public/ (cabeçalhos que outros módulos podem ver)
    └── Private/ (os .cpp e os cabeçalhos internos)
```

Os arquivos `.cs` são C#, e não C++. Eles são receitas de montagem, explicadas em [Módulos, Target e Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal).

O arquivo `.sln`, que o Visual Studio abre, também é gerado. Mudar uma opção por ele não adianta: some na próxima geração.

## Dentro de Content

Aqui vivem os **assets**, em arquivos `.uasset`, e as fases, em `.umap`. Cada um é binário: abre no editor, não no bloco de notas.

Duas regras poupam dor de cabeça:

1. **Mova e renomeie pelo editor.** Ele conserta quem apontava para o arquivo. Pelo Windows Explorer, as ligações quebram.
2. **Combine um prefixo por tipo.** A Epic sugere uma lista, e quase todo mundo segue:

| Prefixo | Tipo | Exemplo |
| --- | --- | --- |
| `BP_` | Blueprint | `BP_Aspirador` |
| `SM_` | Malha parada | `SM_Bateria` |
| `M_` | Material | `M_Metal` |
| `T_` | Textura | `T_Metal_Cor` |

Ao mover um arquivo, o editor pode deixar no lugar antigo um bilhete invisível com o endereço novo, o **redirector**. De vez em quando, clique na pasta com o botão direito e peça para consertar os redirecionadores.

## O que vai para o Git

Este é um `.gitignore` curto, que segue a primeira tabela:

```text .gitignore
Binaries/
Intermediate/
DerivedDataCache/
Saved/
.vs/
*.sln
*.slnx
```

Os `.uasset` e `.umap` crescem rápido e não podem ser mesclados linha a linha. Ponha os dois no [Git LFS](/conceitos/git-lfs-e-arquivos-grandes) antes do primeiro envio, e combine com a equipe quem mexe em qual fase. Estúdios grandes costumam usar o Perforce, que tem trava de arquivo.

> [!atencao] A cópia da pasta inteira
>
> Guardar "o projeto" copiando tudo leva gigabytes de arquivos gerados. E levar só o `Content` perde o código. Confira a sua cópia como o padeiro faria: abra-a em outra pasta, deixe compilar e veja se o jogo roda.
