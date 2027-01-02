> [!definicao]
>
> **Assembly** é a lista de instruções do processador, escrita com palavras curtas em vez de números. O **Compiler Explorer**, no endereço `godbolt.org`, é um site gratuito em que você cola uma função em C++ e vê, ao lado, o assembly que cada compilador gera.

> [!analogia] A receita para quem nunca cozinhou
>
> "Faça um ovo mexido" é C++. Para um robô de cozinha, a receita vira: "pegue o ovo **com a mão 1**. Quebre **na tigela**. Pegue o garfo **com a mão 2**. Mexa. Se ainda está líquido, **volte à linha 4**." São passos minúsculos, duas mãos contadas e muito vai e volta. Ninguém escreve um livro assim. Mas **ler** uma página mostra onde o robô perde tempo.

```animacao
receita-para-o-robo-cpp
```

## A primeira função

```cpp soma.cpp
int vidaDepois(int vida, int dano) {
  return vida - dano * 2;
}
```

No terminal, o próprio `g++` mostra o assembly com `-S`:

```bash
g++ -std=c++23 -O2 -S -masm=intel -fcf-protection=none -fno-asynchronous-unwind-tables -o - soma.cpp | c++filt
```

```text saída
vidaDepois(int, int):
	add	esi, esi
	mov	eax, edi
	sub	eax, esi
	ret
```

Tirei da lista as linhas que começam com ponto, recados para outras ferramentas. O Compiler Explorer também as esconde. As duas opções compridas pedem ao `g++` que deixe de fora proteções e anotações que só atrapalham a leitura.

Lendo:

| Linha | Em português |
| --- | --- |
| `add esi, esi` | some `esi` com ele mesmo: o dobro do dano |
| `mov eax, edi` | copie a vida para `eax` |
| `sub eax, esi` | tire de `eax` o dobro do dano |
| `ret` | volte a quem chamou; a resposta é o que está em `eax` |

O compilador trocou a multiplicação por uma soma.

## As mãos do robô

`eax`, `edi` e `esi` são **registradores**: gavetinhas dentro do processador, as únicas com que ele faz contas. No Linux e no macOS de 64 bits, os primeiros parâmetros inteiros chegam em `edi`, `esi`, `edx` e `ecx`, e a resposta sai em `eax`. No Windows, a ordem é outra. Números com vírgula usam os registradores `xmm0`, `xmm1` e assim por diante.

O mesmo registrador tem nomes por tamanho: `rax` são 64 bits, e `eax`, a metade de 32.

## As instruções que mais aparecem

| Instrução | O que faz |
| --- | --- |
| `mov a, b` | Copia `b` para `a`. Com colchetes, `[rdi]`, é a memória naquele endereço |
| `lea a, [b+c*4]` | Calcula um endereço. Serve também como conta rápida |
| `add`, `sub`, `imul` | Soma, subtrai, multiplica |
| `cmp a, b` e `test a, b` | Comparam, para o próximo passo decidir |
| `jmp`, `je`, `jl`, `jne` | Pula para outra linha: sempre, se igual, se menor, se diferente |
| `cmovl`, `cmovg` | Copia só se a comparação deu certo: um `if` sem [aposta](/conceitos/predicao-de-desvio-em-cpp) |
| `call f` | Chama uma função |
| `xor eax, eax` | Zera `eax`, do jeito mais curto |
| `addss`, `mulss` | Conta com **um** `float` |
| `addps`, `mulps` | Conta com **quatro** de uma vez: [SIMD](/conceitos/simd-em-cpp) |

## Um laço

```cpp laco.cpp
int total(const int* v, int n) {
  int s = 0;
  for (int i = 0; i < n; ++i) s += v[i];
  return s;
}
```

```bash
g++ -std=c++23 -O1 -S -masm=intel -fcf-protection=none -fno-asynchronous-unwind-tables -o - laco.cpp | c++filt
```

```text saída
total(int const*, int):
	test	esi, esi
	jle	.L4
	mov	rax, rdi
	movsxd	rsi, esi
	lea	rcx, [rdi+rsi*4]
	mov	edx, 0
.L3:
	add	edx, DWORD PTR [rax]
	add	rax, 4
	cmp	rax, rcx
	jne	.L3
.L1:
	mov	eax, edx
	ret
.L4:
	mov	edx, 0
	jmp	.L1
```

Um laço é um nome (`.L3:`) e, mais abaixo, um pulo **para trás** até ele. Ache os dois e você achou o miolo: uma soma com a memória, o endereço que anda quatro bytes e a comparação com o fim. O índice `i` desapareceu; o compilador anda com o próprio endereço.

Com `-O3`, a mesma função cresce para dezenas de linhas, porque passa a somar quatro por vez e a cuidar das sobras. Mais texto, menos tempo.

## No site

Abra `godbolt.org`, cole a função e escreva `-O2` no campo de opções. O que ele oferece:

- cores que ligam cada linha do C++ às instruções dela;
- uma explicação ao pousar o mouse sobre a instrução;
- dezenas de compiladores, lado a lado: veja o que o Clang faz de diferente;
- um botão que gera um endereço para mandar a alguém.

Tudo o que você cola vai para um servidor de fora. Código do trabalho, só com autorização.

## O que procurar

1. **Há um `call` dentro do laço?** A função não foi [embutida](/conceitos/inlining-e-otimizacoes-do-compilador-em-cpp).
2. **As contas terminam em `ss` ou em `ps`?** Com `ss`, é uma por vez.
3. **A função ficou vazia?** O compilador descobriu que ela não servia para nada. Comum em testes de velocidade.
4. **Apareceu `operator new`?** Há uma alocação que você não via.

> [!atencao] O assembly não traz o tempo
>
> Duas instruções podem levar 1 ou 100 passos, conforme o dado esteja ou não no [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp), e isso não aparece no texto. Use a leitura para entender **por que** uma medida deu o que deu.
