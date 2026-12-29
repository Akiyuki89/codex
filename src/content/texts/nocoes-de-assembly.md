> [!definicao]
>
> **Assembly** é a forma legível das instruções do processador. Cada linha é um passo minúsculo: copie isto, some aquilo, compare, pule. Todo programa, em qualquer linguagem, termina virando isso. Para a defesa, saber **ler** basta.

> [!analogia] O manual de montar o móvel
>
> A loja mostra a foto e diz: “**monte a estante**”. O manual diz outra coisa: “pegue o parafuso **A**. Ponha no furo **3**. Gire. Encaixou? Vá para o passo 9.” Ninguém lê o manual por prazer. Mas, quando a estante fica torta, só ele mostra o que **de fato** foi feito, e às vezes falta um passo que você jurava que estava lá.

```animacao
manual-do-movel-cy
```

## Uma função, dois jeitos

```c idade.c
int pode_entrar(int idade) {
    if (idade >= 16)
        return 1;
    return 0;
}
```

Compile sem juntar tudo e desmonte:

```bash
gcc -O0 -fcf-protection=none -c idade.c -o i0.o
objdump -d --no-show-raw-insn -M intel i0.o
```

```text sem otimização
   0:	push   rbp
   1:	mov    rbp,rsp
   4:	mov    DWORD PTR [rbp-0x4],edi
   7:	cmp    DWORD PTR [rbp-0x4],0xf
   b:	jle    14 <pode_entrar+0x14>
   d:	mov    eax,0x1
  12:	jmp    19 <pode_entrar+0x19>
  14:	mov    eax,0x0
  19:	pop    rbp
  1a:	ret
```

Leia com calma:

| Linha | Em português |
| --- | --- |
| `mov …, edi` | Guarde a idade, que chegou na gaveta `edi` |
| `cmp …, 0xf` | Compare com 15 |
| `jle 14` | Se for menor ou igual, pule para o passo 14 |
| `mov eax, 0x1` | Resposta: 1 |
| `ret` | Volte para quem chamou. A resposta está em `eax` |

O `>= 16` virou “não é `<= 15`”. É a mesma regra. Quem revisa um limite assim precisa contar com cuidado: trocar `jle` por `jl` deixaria entrar quem tem 15.

Agora com `-O2`, a otimização comum:

```text com otimização
   0:	xor    eax,eax
   2:	cmp    edi,0xf
   5:	setg   al
   8:	ret
```

Quatro linhas, sem nenhum salto. O compilador reescreveu tudo e manteve o resultado.

## As gavetas

| Registrador | Costuma guardar, no Linux de 64 bits |
| --- | --- |
| `rdi`, `rsi`, `rdx` | Os três primeiros argumentos |
| `rax` | A resposta da função |
| `rsp` | O topo da pilha |
| `rip` | O endereço da próxima instrução |

`edi` e `eax` são as metades de 32 bits de `rdi` e `rax`. Veja a gaveta com a função parada no **GDB**, chamada com 15:

```text
Breakpoint 1, pode_entrar (idade=15) at idade.c:2
edi            0xf                 15
Value returned is $1 = 0
```

## A limpeza que sumiu

Agora um caso em que ler o Assembly **muda uma decisão de segurança**. Depois de usar uma senha, é bom apagá-la da memória:

```c limpa.c (trecho)
void com_memset(void) {
    char senha[32];
    usa(senha);
    memset(senha, 0, sizeof senha);
}
```

O código está correto. Compilamos com `-O2`, sem o canário, para a listagem ficar curta:

```text com_memset
   0:	sub    rsp,0x28
   4:	mov    rdi,rsp
   7:	call   usa
   c:	add    rsp,0x28
  10:	ret
```

**Cadê o `memset`?** O compilador viu que ninguém lê `senha` depois e concluiu que apagar era trabalho à toa. A senha ficou na memória. Com `explicit_bzero`, feita para isso, a chamada continua lá:

```text com_explicit
  28:	call   usa
  2d:	mov    rdi,rsp
  30:	mov    edx,0x20
  35:	mov    esi,0x20
  3a:	call   __explicit_bzero_chk
```

Nenhum teste comum acusaria a diferença. Em outras linguagens, procure a função equivalente da biblioteca de criptografia.

## Conferir as proteções de um programa

O `readelf` lê o arquivo **sem executar**. Juntamos quatro perguntas em um script:

```bash protecoes.sh
#!/usr/bin/env bash
# protecoes.sh PROGRAMA: lê o arquivo e conta as proteções. Não executa.
set -euo pipefail
tem() { if grep -qE "$1" <<< "$2"; then echo "sim"; else echo "NÃO"; fi; }
cab=$(readelf -hW -- "$1"); seg=$(readelf -lW -- "$1"); sim=$(readelf -sW -- "$1"); din=$(readelf -dW -- "$1")
echo "endereço sorteado (PIE):   $(tem 'Type: +DYN' "$cab")"
echo "pilha sem execução (NX):   $(tem 'GNU_STACK.* RW +0x' "$seg")"
echo "canário na pilha:          $(tem '__stack_chk_fail' "$sim")"
echo "tabelas só leitura:        $(tem 'BIND_NOW|FLAGS.*NOW' "$din")"
```

O mesmo programa, compilado com o padrão do Ubuntu e depois com as proteções desligadas de propósito:

| Proteção | Padrão | Desligadas |
| --- | --- | --- |
| Endereço sorteado (PIE) | sim | **NÃO** |
| Pilha sem execução (NX) | sim | **NÃO** |
| Canário na pilha | sim | **NÃO** |
| Tabelas só leitura | sim | **NÃO** |

É uma boa conferência para o que a **sua** equipe publica: alguém pode ter desligado uma delas anos atrás, para “resolver” um erro de compilação.

- [ ] Sei dizer o que entra em `edi` e sai em `eax`
- [ ] Achei a comparação e o salto de um `if`
- [ ] Conferi as proteções de um programa que eu compilei

> [!nao] Executar um arquivo suspeito para “ver o Assembly”
>
> `objdump` e `readelf` leem sem rodar. O GDB **roda**. Para arquivo desconhecido, a leitura já é feita em uma [máquina isolada](/conceitos/o-que-e-uma-maquina-virtual), e a execução fica para quem trabalha com isso.

> [!atencao] Canário ausente nem sempre é defeito
>
> O compilador só põe o canário em funções que têm vetores ou algo parecido. Um programa pequeno pode não precisar de nenhum. O script levanta a pergunta, e a resposta depende do código. E tudo aqui é x86-64: em ARM, como nos celulares, os nomes são outros.
