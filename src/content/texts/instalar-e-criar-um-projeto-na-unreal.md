> [!definicao]
>
> A **Unreal Engine** é o motor de jogos da Epic Games. Ela vem com um **editor**, onde você monta as fases, e aceita código em **C++**. Instalar quer dizer colocar três coisas na máquina: a engine, um compilador e um projeto que junta os dois.

> [!analogia] O galpão novo
>
> Seu Tião vai sair da bancada da garagem para um **galpão de fábrica**. Antes de levar a primeira tábua, ele mede a porta e confere a força da luz. Depois chegam as máquinas grandes. Só então ele corta uma peça de teste, pequena, para ver se tudo gira.

```animacao
galpao-novo-cpp
```

## Cabe na sua máquina?

A Unreal é grande. Estes números são da página de requisitos da versão **5.9**, de dezembro de 2026, usada neste módulo inteiro:

| Peça | O que a Epic recomenda |
| --- | --- |
| Sistema | Windows 11 (roda no Windows 10 a partir da 22H2) |
| Processador | Quatro núcleos, 2,5 GHz ou mais |
| Memória | 32 GB |
| Placa de vídeo | 8 GB de memória própria, com DirectX 12 |
| Disco | A tela de instalação mostra o tamanho do que você marcou |

Com menos do que isso ela costuma abrir, e tudo demora mais. Há versões para macOS e Linux. No Linux, a Epic oferece um arquivo `.zip` pronto, e o editor abre por `Engine/Binaries/Linux/UnrealEditor`.

## Instalar, na ordem

**Do zero ao editor aberto**

```fluxo
Visual Studio | 2026, ou 2022 a partir do 17.14. Marque as cargas de trabalho abaixo
Epic Games Launcher | Baixe no site da Unreal e entre com a sua conta
Aba Unreal Engine, Library | Adicione uma versão e escolha a pasta
Options | Deixe Starter Content e Templates; símbolos de depuração são opcionais
Install, depois Launch | O download é longo e pode ser pausado
```

No instalador do Visual Studio, marque **Desenvolvimento para desktop com C++**, **Desenvolvimento de jogos com C++** e **Desenvolvimento para desktop com .NET**. A última parece estranha em um projeto C++: a ferramenta de montagem da Unreal é escrita em C#.

A Epic atualiza a lista de versões aceitas do Visual Studio a cada versão da engine. Confira a da sua antes de instalar, porque o mais novo nem sempre serve.

## Criar o projeto

Ao abrir, aparece o **Project Browser**. Escolha a categoria **Games** e o modelo **Third Person**, que já traz um personagem andando. À direita, três escolhas importam:

- **C++**, no lugar de Blueprint;
- **Starter Content**, se quiser cadeiras e paredes para brincar;
- o nome: `Faisca`, sem espaço, acento ou cedilha.

O editor abre o projeto junto com o Visual Studio. A primeira montagem leva vários minutos.

## A peça de teste

No menu **Tools**, escolha **New C++ Class**, a base **Actor** e o nome `Saudacao`. A engine cria dois arquivos. No `.cpp`, acrescente uma linha ao `BeginPlay`:

```cpp Saudacao.cpp trecho
#include "Saudacao.h"

ASaudacao::ASaudacao() {
  PrimaryActorTick.bCanEverTick = false;   // não precisa rodar a cada quadro
}

void ASaudacao::BeginPlay() {
  Super::BeginPlay();
  UE_LOG(LogTemp, Display, TEXT("Oficina aberta"));
}
```

Compile com **Ctrl+Alt+F11**, arraste a `Saudacao` do *Content Browser* para a fase e aperte **Play**. A frase deve aparecer na janela **Output Log**. Este trecho depende da Unreal, então a prova é na sua máquina.

Esse atalho liga o **Live Coding**, que troca o código com o editor aberto. Ele serve bem para mudar o corpo de uma função. Quando criar classe ou mudar o `.h`, feche o editor e monte pelo Visual Studio: evita sustos.

## Quanto custa

Aprender e criar não custa nada. A cobrança depende do uso, e as regras da 5.9 são estas, em resumo:

| Uso | Regra |
| --- | --- |
| Jogo vendido ao público | Royalty de 5% sobre o que passar de 1 milhão de dólares de receita bruta, por produto |
| Empresa grande que não faz jogos | Assinatura por pessoa, acima de um limite de receita |
| Estudo, protótipo, jogo gratuito sem receita | Nada a pagar |

A Epic mantém programas que reduzem o percentual, e mudou o texto da licença no lançamento da 5.9. Antes de vender, leia o contrato da versão que você usa, na página da Unreal. Este resumo não o substitui.

> [!nao] E a Unreal 6?
>
> A Epic anunciou a 6 para acesso antecipado no fim de 2027, com uma forma nova de programar o jogo. O que isso muda para quem aprende agora está em [O C++ da Unreal é diferente](/conceitos/o-cpp-da-unreal-e-diferente).

> [!atencao] Não comece pelo jogo dos sonhos
>
> O primeiro projeto na Unreal quase sempre quebra por motivo bobo: pasta com acento, disco cheio, versão errada do Visual Studio. Descubra isso em um projeto de teste, com um personagem e uma bateria. Deixe as pastas em um caminho curto, como `C:\Jogos\Faisca`.
