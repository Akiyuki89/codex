> [!definicao]
>
> As quatro candidatas mais comuns para script em um jogo em C++ são **Lua**, **Python**, **AngelScript** e **C#**. A escolha depende de quatro perguntas: quem vai escrever, quanto pesa levar junto, quão rápido roda e se dá para **cercar** código de desconhecidos.

> [!analogia] Bicicleta, kombi, moto e caminhonete
>
> Para entregar um brinquedo no bairro, a **bicicleta** passa em qualquer porta. A **kombi** leva tudo, mas não entra no corredor. A **moto** parece com o que o entregador já pilota. A **caminhonete** é forte e confortável, e exige garagem. Nenhuma é a melhor; depende da rua.

```animacao
quatro-veiculos-cpp
```

## A mesma regra nas quatro

Dano com fraqueza ao fogo e um limite. Em **Lua**:

```lua dano.lua
function dano(base, tipo)
  if tipo == "fogo" then base = base * 2 end
  return math.min(base, 50)
end
```

Em **Python**:

```py dano.py
def dano(base, tipo):
    if tipo == "fogo":
        base = base * 2
    return min(base, 50)
```

Em **AngelScript**, com tipos e chaves, quase C++:

```cpp
int dano(int base, const string &in tipo) {
  if (tipo == "fogo") base *= 2;
  return base < 50 ? base : 50;
}
```

Em **C#**:

```csharp
static int Dano(int valor, string tipo) =>
    Math.Min(tipo == "fogo" ? valor * 2 : valor, 50);
```

## Lado a lado

| | Lua | Python | AngelScript | C# |
| --- | --- | --- | --- | --- |
| Feita para embutir | Sim | Não; aceita | Sim | Não; aceita |
| O que vai junto | Algumas centenas de KB | Dezenas de MB | Cerca de 1 MB | Dezenas de MB |
| Tipos conferidos antes | Não | Não | Sim | Sim |
| Licença | MIT | PSF | zlib | MIT |
| Cercar desconhecidos | Dá, com trabalho | Não conte com isso | Dá, com trabalho | Não conte com isso |
| Onde aparece | Mods, regras | Ferramentas e editores | Jogos com equipe de C++ | Unity, Godot, MonoGame |

Os tamanhos são ordens de grandeza, e mudam com o que você incluir.

## Uma medida de velocidade

Rodamos a regra dez milhões de vezes em C++, Lua e Python. Cada uma chama a função dentro do próprio laço, sem cruzar a ponte com o C++:

```text saída
C++       10 ms  (soma 265500000)
Lua      455 ms  (soma 265500000)
Python   728 ms  (soma 265500000)
```

A mesma soma nas três. Guarde a proporção, porque os números mudam em cada máquina. AngelScript e C# não foram medidas aqui. O C# é compilado para código de máquina enquanto roda, e em contas assim fica muito mais perto do C++ que das outras.

Existe também a **LuaJIT**, uma Lua que compila durante a execução e é bem mais rápida. Ela parou na sintaxe da Lua 5.1 e não pode ser usada em consoles que proíbem gerar código. Veja [LuaJIT](/conceitos/luajit).

## Como escolher

**Lua**: a escolha padrão para regras e mods. O interpretador inteiro cabe no seu projeto e compila em segundos. O estranhamento: listas começam em 1, e variável sem `local` é global.

**Python**: brilha **fora** do jogo, em conversores, testes e no editor. Blender, Maya e o editor da Unreal usam Python. Dentro do jogo, pesa para distribuir e é difícil de cercar.

**AngelScript**: boa quando quem escreve já pensa em C++. Os tipos são conferidos ao carregar, e objetos do C++ passam quase sem tradução. Tem comunidade menor e menos material.

**C#**: quando o script é o jogo quase inteiro. Traz ferramentas excelentes, depurador e bibliotecas. Pede levar o .NET junto e cuidar do [coletor de lixo](/conceitos/travadinhas-a-media-engana-em-cpp), que pode parar um quadro.

```ramos
Quem vai escrever os scripts?
Jogadores desconhecidos -> Lua, com cercado
Designers da equipe -> Lua, ou um editor visual
Programadores de C++ -> AngelScript ou Lua
A equipe inteira, o dia todo -> C#, ou uma engine que já o traga
Ninguém; é uma ferramenta interna -> Python
```

> [!nao] WebAssembly chegando
>
> Uma saída recente é aceitar módulos WebAssembly: o modder usa a linguagem que quiser, e o módulo roda cercado por construção. Ainda há menos exemplos prontos em jogos do que com Lua.

> [!atencao] Duas linguagens de script, não
>
> Lua para missões, Python para a loja e C# para a interface são três pontes para manter e três jeitos de errar. Escolha uma e fique com ela.
