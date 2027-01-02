> [!definicao]
>
> O C# é traduzido **duas vezes**. Primeiro, o **compilador** transforma o seu texto em **IL** (*Intermediate Language*, linguagem intermediária). Depois, quando o programa roda, o **CLR** (o motor do .NET) usa o **JIT** para transformar o IL em ordens do processador daquela máquina.

> [!analogia] Os símbolos da etiqueta
>
> Olhe a etiqueta de uma camisa: uma bacia com 30, um triângulo riscado, um ferro com um ponto. Esses símbolos valem no Brasil, no Japão e na Alemanha. A fábrica escreve **uma vez**. Em cada lavanderia, alguém olha os símbolos e aperta os botões **da máquina que tem ali**. O IL são os símbolos. O JIT é quem olha e aperta os botões.

```animacao
etiqueta-que-vale-em-todo-lugar-cs
```

## Por que não traduzir direto?

O processador só entende números. E cada família de processador entende números diferentes: o do seu notebook, o de um celular e o de um servidor podem não falar a mesma língua.

Se o C# virasse esses números logo de cara, você teria que montar um programa para cada tipo de máquina. Com o IL no meio, você monta uma vez só e entrega o mesmo arquivo.

**Do seu texto ao processador**

```fluxo
Você escreve conta.cs | Texto que gente lê
O compilador traduz | Nasce conta.dll, cheia de IL
O CLR abre a dll | Prepara a memória e confere tudo
O JIT traduz o IL | Ordens para o processador desta máquina
O processador executa | O resultado aparece na tela
```

## Ver o IL de verdade

Este programa tem um método, que é um pedaço de código com nome. Ele soma dois números:

```csharp conta.cs
int Somar(int a, int b) => a + b;

Console.WriteLine(Somar(2, 3));
```

O comando `build` só traduz, sem rodar. A opção `-o saida` escolhe a pasta:

```bash
dotnet build conta.cs -o saida
ls saida
```

```text saída
conta
conta.deps.json
conta.dll
conta.pdb
conta.runtimeconfig.json
```

O arquivo que importa é `conta.dll`. Uma **DLL** do .NET, também chamada de *assembly*, é um pacote com IL dentro.

O **ILSpy** é um programa gratuito que abre esse pacote e mostra o IL. Este é o miolo do método `Somar`:

```text saída
IL_0000: ldarg.0
IL_0001: ldarg.1
IL_0002: add
IL_0003: ret
```

| Linha de IL | Em português |
| --- | --- |
| `ldarg.0` | Pegue o primeiro número recebido |
| `ldarg.1` | Pegue o segundo |
| `add` | Some os dois |
| `ret` | Devolva o resultado |

Quatro passos, e nenhum deles cita uma marca de processador.

## O que faz o CLR

**CLR** quer dizer *Common Language Runtime*, o motor comum das linguagens do .NET. Ele faz bem mais do que traduzir:

- carrega as DLLs de que o programa precisa;
- pede memória ao sistema e recolhe a que sobrou, com o [coletor de lixo](/conceitos/o-coletor-de-lixo-do-dotnet);
- confere se você não está lendo fora dos limites de uma lista;
- cuida das exceções, que são os erros durante o uso;
- chama o JIT.

## O JIT trabalha na hora

**JIT** vem de *just in time*, "bem na hora". Ele não traduz o programa inteiro ao abrir: traduz cada método **na primeira vez** em que ele é chamado e guarda a tradução.

Dá para pedir a lista do que ele traduziu:

```bash
export DOTNET_JitStdOutFile=jit.txt
export DOTNET_JitDisasmSummary=1
dotnet saida/conta.dll
grep Somar jit.txt
```

```text saída
5
   2: JIT compiled Program:<<Main>$>g__Somar|0_0(int,int) [MinOpts, IL size=4, code size=42]
```

O `5` é o resultado do programa. A linha de baixo é o recado do JIT: o método `Somar` tinha 4 bytes de IL e virou 42 bytes de código do processador.

Esse jeito tem um preço e um prêmio. O preço é um começo mais lento. O prêmio é que o JIT conhece a máquina exata em que está e refaz a tradução dos métodos mais usados, com mais capricho. Isso é assunto de [JIT em camadas](/conceitos/jit-em-camadas-e-pgo-dinamico-no-dotnet).

## E se eu quiser tudo traduzido antes?

Existe a opção [Native AOT](/conceitos/native-aot-no-dotnet) (*ahead of time*, "antes da hora"). Ela entrega um executável já na língua do processador.

| | JIT (o comum) | Native AOT |
| --- | --- | --- |
| Quando traduz | Durante o uso | Ao publicar |
| O que você entrega | DLL com IL | Um executável para um sistema |
| Começo | Mais lento | Muito rápido |
| Precisa do .NET na máquina | Sim, ou ir junto | Não |
| Restrições | Poucas | Algumas bibliotecas não funcionam |

> [!nao] Por que F# e Visual Basic cabem no .NET?
>
> Porque os compiladores deles também geram IL. Para o CLR, tanto faz em que língua o texto original foi escrito.

> [!atencao] DLL não é cofre
>
> Como você acabou de ver, qualquer pessoa com a DLL consegue ler o IL e até reconstruir um C# parecido com o seu. Nunca deixe senha, chave de acesso ou segredo escrito no código.
