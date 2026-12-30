> [!definicao]
>
> **Engenharia reversa** é entender como algo funciona a partir do produto pronto. O **Ghidra** é um programa livre, criado pela agência americana NSA, que lê um executável, mostra as instruções em **Assembly** e tenta reescrevê-las em algo parecido com **C**. Essa segunda parte se chama **descompilador**.

> [!analogia] A receita a partir do bolo
>
> Você ganhou um bolo e quer a receita. Prova: canela. Olha: três camadas. Cola etiquetas: “isto é creme”, “isto deve ser limão”. No começo, só há “coisa branca 1” e “coisa branca 2”. Uma hora depois, com as etiquetas certas, a receita aparece sozinha. Não será **igual** à original, e dá para fazer o bolo.

```animacao
receita-a-partir-do-bolo
```

:::nota
A janela do Ghidra não foi aberta aqui: a parte sobre ele vem da documentação. As instruções em Assembly abaixo são reais, tiradas da nossa amostra com o `objdump`.
:::

## Começar

1. Baixe do [GitHub oficial](https://github.com/NationalSecurityAgency/ghidra) e confira o hash. Ele precisa do Java que a página de lançamento indica.
2. Crie um projeto e **importe** o arquivo. Importar não executa.
3. Dê dois cliques nele e aceite a análise automática.

As janelas que você vai usar:

| Janela | Mostra |
| --- | --- |
| *Symbol Tree* | funções, importações |
| *Listing* | o Assembly |
| *Decompiler* | a proposta em C |
| *Defined Strings* | os textos, com quem os usa |

## Por onde entrar

Um programa tem milhares de funções. Não comece da primeira. Comece de algo que você **já viu**:

- um texto: “sem rede, tento depois”. Quem o usa?
- uma função emprestada: `connect`. Quem a chama?

Com o botão direito, *References*, *Show References to*. Você cai direto na parte que interessa. Subindo por quem chama quem, chega-se ao resto.

## Uma função de verdade

Esta é a que desfaz o disfarce do nome na nossa amostra:

```bash
objdump -d -M intel --no-show-raw-insn leitor
```

```text saída
00000000000012c9 <decodifica>:
    12c9:	endbr64
    12cd:	mov    eax,0x0
    12d2:	lea    rcx,[rip+0xdf7]        # 20d0 <config>
    12d9:	movzx  edx,BYTE PTR [rcx+rax*1]
    12dd:	xor    edx,0x5a
    12e0:	mov    BYTE PTR [rdi+rax*1],dl
    12e3:	add    rax,0x1
    12e7:	cmp    rax,0x15
    12eb:	jne    12d9 <decodifica+0x10>
    12ed:	mov    BYTE PTR [rdi+0x15],0x0
    12f1:	ret
```

Leia com calma, em voz alta:

| Instrução | Em português |
| --- | --- |
| `mov eax,0x0` | contador começa em 0 |
| `lea rcx,… <config>` | `rcx` aponta para uma tabela de bytes |
| `movzx edx,BYTE PTR [rcx+rax*1]` | pega **um** byte da tabela |
| `xor edx,0x5a` | mistura com `0x5a` |
| `mov BYTE PTR [rdi+rax*1],dl` | guarda no destino |
| `add` / `cmp` / `jne` | soma 1; ainda não chegou a 21? volta |
| `mov BYTE PTR [rdi+0x15],0x0` | põe o fim do texto |

Um laço que faz **XOR** em cada byte, com chave fixa. É a “assinatura” visual de um disfarce simples. Depois de ver três, você a reconhece de longe.

## Dar nomes

O descompilador não sabe os nomes originais. Ele mostra algo neste estilo:

```c
void FUN_001012c9(long param_1) {
  long lVar1 = 0;
  do {
    *(byte *)(param_1 + lVar1) = DAT_001020d0[lVar1] ^ 0x5a;
    lVar1 = lVar1 + 1;
  } while (lVar1 != 0x15);
  *(undefined *)(param_1 + 0x15) = 0;
}
```

Agora, a etiqueta. Selecione e tecle **L** para renomear, e **;** para comentar:

```c
void desfaz_disfarce(char *destino) {
  long i = 0;
  do {
    destino[i] = nome_escondido[i] ^ 0x5a;
    i = i + 1;
  } while (i != 21);
  destino[21] = 0;
}
```

Nada mudou no programa, e ficou claro. Cada nome certo ilumina **todas** as outras funções que usam aquilo. Esse é o trabalho inteiro.

Se o programa não foi “limpo” dos nomes (*not stripped*), como o nosso, os originais aparecem de graça. Malware raramente dá essa ajuda.

## O método

**Uma pergunta por vez**

```fluxo
Escreva a pergunta: com quem ele fala?
Ache a porta de entrada: um texto ou uma função conhecida
Renomeie o que entender, com um ? no que for palpite
Suba para quem chama
Pare quando a pergunta estiver respondida
```

A última linha é a mais importante. Entender 100% de um programa leva meses e quase nunca é preciso.

## O C é um palpite

O descompilador erra: tipos, quantidade de parâmetros, laços estranhos. Quando algo não fizer sentido, olhe o *Listing* ao lado. A **instrução** é a verdade.

E há código escrito para confundir: saltos sem motivo, contas inúteis, partes que nunca rodam. Aí vale mais ver com o [depurador](/conceitos/usar-um-depurador).

## É legal?

Estudar programas para defesa, em geral, é aceito, mas contratos de uso e a lei de software podem limitar. Malware não vem com contrato. Para programa comercial, pergunte ao jurídico antes.

- [ ] Pergunta escrita
- [ ] Textos e importações revistos primeiro
- [ ] Nomes dados, palpites marcados
- [ ] Endereços das funções importantes anotados
- [ ] Projeto salvo com o hash da amostra no nome

> [!nao] Ler tudo, de cima para baixo
>
> É o jeito certo de desistir. Quem trabalha com isso **pula**: do texto para a função, da função para quem chama.

> [!atencao] Treine com o que você escreveu
>
> Compile um programa de vinte linhas e abra no Ghidra, com o código ao lado. Em uma tarde, você aprende como um `for`, um `if` e uma lista ficam depois de prontos.
