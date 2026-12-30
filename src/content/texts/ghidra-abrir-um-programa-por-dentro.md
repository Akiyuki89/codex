> [!definicao]
>
> O **Ghidra** é uma ferramenta gratuita de **engenharia reversa**, criada pela NSA e aberta em 2019. Ela lê um programa compilado e mostra as instruções e uma **aproximação** do código original.

> [!analogia] O rádio aberto na bancada
>
> Sem manual, o técnico tira a tampa. Reconhece o alto-falante, segue o fio até o botão, lê o número na peça. Não descobre o nome que o inventor deu a cada coisa. Descobre o que cada coisa faz.

```animacao
radio-na-bancada
```

## O que volta e o que não volta

| Do código original | Depois de compilar | No Ghidra |
| --- | --- | --- |
| nome de variável | perdido | `local_18`, que você renomeia |
| comentário | perdido | não volta |
| `if`, `while` | vira saltos | remontado, quase sempre certo |
| textos | intactos | legíveis |
| chamadas ao sistema | intactas | com nome |

As duas últimas linhas são o ponto de partida. E dá para vê-las **sem** abrir o Ghidra.

## Antes de abrir

Um programa pequeno da cantina, sem o código-fonte:

**Que textos carrega?**

```bash
strings -n 8 cupom | grep -viE 'gcc|glibc|\.so|^[_.]|crt'
```

```text saída
localtime
desconto de 10%
cupom recusado
uso: cupom CODIGO
CAFE-DA-MANHA
```

**Que funções de fora usa?**

```bash
objdump -T cupom | grep -oE '(puts|strcmp|localtime|time|socket|connect|fopen|system)$' | sort -u
```

```text saída
localtime
puts
strcmp
time
```

Em dois comandos já se sabe muito. Compara textos, olha o relógio, imprime. **Não** abre rede, não abre arquivo, não chama o sistema. E o código do cupom está ali, em claro. Eis uma lição para quem programa: **segredo dentro do programa não é segredo**.

Falta uma pergunta que esses comandos não respondem: o que o relógio tem a ver com isso? É para esse tipo de dúvida que se abre o Ghidra.

## Uma sessão, em seis passos

1. Crie um projeto e importe o arquivo. Aceite a análise automática.
2. Em **Defined Strings**, ache o texto que interessa (`cupom recusado`).
3. **Quem usa este texto?** As referências cruzadas levam à função.
4. Leia no painel do **descompilador**.
5. Renomeie o que entendeu. `local_18` vira `hora`.
6. Repita só até responder à **pergunta**.

O descompilador mostraria algo próximo disto:

```c
iVar1 = strcmp(param_1,"CAFE-DA-MANHA");
if (iVar1 == 0) {
    uVar2 = (uint)(ptVar3->tm_hour < 10);
}
```

Está respondido: o cupom só vale antes das dez.

O sexto passo é o mais difícil. Um programa real tem milhares de funções. Quem tenta entender tudo desiste na terceira.

## Para que a defesa usa

- entender o que um [arquivo suspeito](/conceitos/analise-estatica-strings-hash-e-cabecalhos) faria;
- conferir se um programa de fornecedor guarda senha dentro;
- olhar o [firmware](/conceitos/olhar-um-firmware-por-dentro) de uma câmera;
- recuperar a regra de um sistema antigo, cujo código se perdeu.

O último é mais comum do que parece em escola e empresa pequena.

## É permitido?

Depende do programa e do motivo. A Lei 9.609/1998 protege software, e muitas licenças proíbem a engenharia reversa. Estudar o que é seu, o que é livre e malware para defesa costuma ser tranquilo. Quebrar a proteção de um programa pago não é. Na dúvida, pergunte a quem entende de direito antes.

## Cuidados

- [ ] Arquivo suspeito só em [máquina isolada](/conceitos/um-laboratorio-que-nao-vaza). O Ghidra não executa, e mesmo assim erros de leitura acontecem.
- [ ] Extensões e scripts de terceiros são programas. Leia antes.
- [ ] Baixe do repositório oficial. Há páginas falsas com o nome dele.
- [ ] Desconfie do código remontado em pontos estranhos e confira nas instruções ao lado.

> [!nao] O Ghidra não abriu aqui
>
> `strings` e `objdump` rodaram de verdade. O trecho em C foi escrito no estilo do descompilador, e não copiado dele. O artigo sobre ler assembly traz o passo a passo da leitura.

> [!atencao] Procure segredos no que é seu
>
> Rode `strings` no próximo aplicativo que a escola distribuir. Se aparecer um endereço interno ou uma chave, qualquer aluno curioso também a encontra.

## Fontes

- [Ghidra: projeto oficial](https://github.com/NationalSecurityAgency/ghidra)
- [Lei 9.609/1998](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm)
