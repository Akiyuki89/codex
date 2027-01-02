> [!definicao]
>
> **Depurar** (*debug*) é descobrir por que um programa faz algo diferente do que você queria. O **depurador** é a ferramenta do editor que **congela** o programa em uma linha escolhida, o **ponto de parada**, e deixa você olhar os valores e seguir passo a passo.

> [!analogia] A fita em câmera lenta
>
> Sumiu uma meia, e há uma câmera no corredor. Ver a gravação em velocidade normal não ajuda: tudo passa rápido. Então Rute **pausa** na hora em que o cesto sai da máquina, olha **quadro por quadro** e conta as meias em cada um. No quadro 12 são oito. No quadro 13, sete. Achou **onde**. Falta pouco para saber por quê.

```animacao
fita-em-camera-lenta-cs
```

## Um programa com defeito

O total deveria ser 23,50: uma camisa de 9,50 e um edredom de 14,00. Ele compila, roda e dá o valor errado:

```csharp conta.cs
decimal[] precos = [9.50m, 14.00m];
decimal total = 0;

for (int i = 1; i < precos.Length; i++)
{
    total = total + precos[i];
}

Console.WriteLine($"Total: {total}");
```

```bash
dotnet run conta.cs
```

```text saída
Total: 14,00
```

Não há mensagem de erro. O compilador confere a escrita, e não a intenção. É aqui que entra o depurador.

Para acompanhar no depurador, crie um projeto com `dotnet new console -o Conta`, cole este código no `Program.cs` e abra a pasta no editor. Os passos abaixo usam o VS Code com o C# Dev Kit, conforme a documentação dele. No Visual Studio e no Rider a ideia é a mesma, e F5, F9, F10 e F11 existem no Visual Studio também.

## Parar na linha certa

**A primeira sessão**

```fluxo
Clique à esquerda do número da linha | Aparece uma bolinha vermelha, na linha do total dentro do laço
Aperte F5 | O programa roda e congela ali
Olhe o painel Variáveis | i, precos e total, com os valores de agora
Aperte F10 | Executa uma linha e para de novo
Repita | Até um valor surpreender você
```

A linha marcada **ainda não rodou** quando o programa congela. Ela é a próxima.

Na primeira parada, o painel mostra `i = 1`. Já na primeira volta! A posição 1 é o **segundo** preço, e o primeiro ficou para trás. O `for` deveria começar em `0`.

## Os botões

| Tecla | Nome | O que faz |
| --- | --- | --- |
| F9 | Ponto de parada | Põe ou tira a bolinha |
| F5 | Continuar | Roda até a próxima bolinha |
| F10 | Passar por cima | Executa a linha inteira |
| F11 | Entrar | Entra no método chamado na linha |
| Shift + F11 | Sair | Termina o método e volta a quem chamou |
| Shift + F5 | Parar | Encerra |

A dúvida comum é F10 ou F11. Se a linha chama um método em que você **confia**, F10. Se desconfia dele, F11.

## O que olhar quando está parado

| Painel | Para quê |
| --- | --- |
| Variáveis | Todos os valores daqui |
| Inspeção (*Watch*) | Contas que você escreve, como `total * 2` |
| Pilha de chamadas | Quem chamou quem até chegar aqui |
| Console de depuração | Perguntar qualquer expressão na hora |

Parar o mouse em cima de uma variável também mostra o valor.

## Parar só quando interessa

O defeito só aparece no pedido 873 de mil? Não aperte F5 oitocentas vezes. Clique com o botão direito na bolinha, escolha editar e escreva uma condição, como `i == 873`. O nome é **ponto de parada condicional**.

Existe também o **logpoint**, que não para: só escreve uma mensagem cada vez que passa. É um `Console.WriteLine` que não suja o código.

## Sem depurador

Em um servidor, ou em uma situação em que não dá para pausar, o jeito é **imprimir** os valores nos pontos suspeitos:

```csharp espiar.cs
decimal[] precos = [9.50m, 14.00m];
decimal total = 0;

for (int i = 1; i < precos.Length; i++)
{
    total = total + precos[i];
    Console.Error.WriteLine($"[espia] i={i} preço={precos[i]} total={total}");
}
```

```bash
dotnet run espiar.cs
```

```text saída
[espia] i=1 preço=14,00 total=14,00
```

Uma linha só, para dois preços: o laço deu uma volta a menos. Mesma conclusão por outro caminho. Lembre de apagar os espiões depois.

## O método vale mais que a ferramenta

**Caçar um defeito**

```fluxo
Repita o problema | Se você não consegue repetir, não consegue conferir o conserto
Diga o que esperava e o que veio | 23,50 e 14,00
Dê um palpite | "O laço pula o primeiro"
Confira o palpite | Com ponto de parada ou espião
Conserte e rode de novo | E veja se o resto continua certo
```

Repare que os 14,00 já eram uma pista: era exatamente o segundo preço.

> [!nao] Parar dentro de bibliotecas
>
> Por padrão, o depurador anda só pelo **seu** código. A opção *Just My Code* esconde o resto. Dá para desligar quando for preciso ver o que há dentro do .NET.

> [!atencao] Depurar em Release
>
> Montado em Release, o código é reorganizado para ir mais depressa: linhas mudam de lugar e variáveis somem do painel. Depure sempre em **Debug**, que é o padrão do F5 e do `dotnet run`.
