> [!definicao]
>
> Resolver um **CTF** é investigar com método: olhar o que existe, levantar uma **hipótese**, testar, anotar e repetir. O mesmo método serve para um incidente de verdade. Lá não há bandeira, mas há um relatório.

> [!analogia] O quebra-cabeça de mil peças
>
> Ninguém começa pegando uma peça ao acaso. Primeiro, você **vira todas** para cima. Depois, separa as **bordas** e agrupa por cor. Aí o céu fica pronto e o que sobra é pouco. Quando uma peça não entra, forçar só amassa. Você a deixa de lado e tenta outra região. E a foto da caixa ajuda: saber **o que** se procura.

```animacao
mil-pecas-cy
```

## O desafio

Criamos este para o artigo: *“A cantina da escola tem controle na porta. Alguém esteve lá quando não devia e deixou um recado. Qual é?”* Você recebe um arquivo, `portaria.log`.

## 1. Preservar

Antes de abrir, tire a impressão digital do original e trabalhe em uma cópia:

```bash
sha256sum portaria.log > SHA256SUMS
chmod 444 portaria.log
cp portaria.log ../trabalho/
```

Mais tarde, `sha256sum -c SHA256SUMS` responde `portaria.log: OK`. Na cópia, acrescentamos uma palavra de propósito, e o resumo mudou inteiro, de `8f4f08c7…` para `10581925…`. Assim você sabe qual dos dois é o original.

## 2. Descrever

O que é isto? Que tamanho tem? Como é uma linha?

```bash
file portaria.log
wc -l portaria.log
head -2 portaria.log
```

```text
portaria.log: ASCII text
401 portaria.log
2026-11-03 08:00 porta=cantina usuario=rui resultado=ok obs=-
2026-11-04 08:01 porta=cantina usuario=bia resultado=ok obs=-
```

São 401 linhas: data, hora, porta, usuário, resultado e uma observação quase sempre vazia. Agora há perguntas a fazer.

## 3. Contar

Agrupe e ordene. O comum aparece em cima, e o **estranho**, embaixo:

```bash
awk '{print $4}' portaria.log | sort | uniq -c | sort -rn
```

```text
    107 usuario=ana
    104 usuario=bia
     98 usuario=lia
     91 usuario=rui
      1 usuario=estagio
```

Quatro pessoas com cerca de cem entradas, e uma conta com **uma**. É a peça de cor diferente.

## 4. Estranhar, com hipótese escrita

Anote antes de testar: *“Se `estagio` é quem procuro, a entrada dele foi fora do horário de aula.”* O teste pode dar errado, e por isso ele vale:

```bash
awk '$2<"07:00"' portaria.log
```

```text
2026-11-17 03:12 porta=cantina usuario=estagio resultado=ok obs=ZXNjb2xhe2xlaWFfY29tX2NhbG1hfQ==
```

Uma única entrada antes das 7 da manhã, às 3h12, da mesma conta. **Dois caminhos diferentes** chegaram à mesma linha.

## 5. Provar

A observação tem letras, números e termina em `==`. Você já viu esse jeito em [codificações](/conceitos/codificacoes-url-base64-e-html): parece **Base64**.

```bash
grep -oP 'obs=\K[A-Za-z0-9+/=]{8,}' portaria.log | base64 -d
```

```text
escola{leia_com_calma}
```

É a bandeira. Para fechar, responda com frases: quem, quando, onde, como sei, **e o que não sei**. Neste caso: sabemos qual **conta** abriu a porta. Não sabemos qual **pessoa** a usou.

## Quando travar

| Sinal | O que fazer |
| --- | --- |
| Meia hora no mesmo comando | Volte ao passo 2 e descreva de novo |
| Muitas abas, nenhuma nota | Escreva em três linhas o que já sabe |
| “Só pode ser isto” | Procure uma prova **contra** |
| Nada faz sentido | Releia o enunciado. O título costuma ser uma dica |

- [ ] Marquei um tempo máximo para esta ideia
- [ ] Anotei o que **não** funcionou
- [ ] Consigo refazer tudo a partir das notas

> [!nao] Rodar toda ferramenta que existe
>
> Dez programas despejam dez mil linhas, e nenhuma pergunta. Escolha a ferramenta **depois** de saber o que quer descobrir. Aqui, bastaram cinco comandos que já vêm no Linux.

> [!atencao] O exercício que mais ensina vem depois da bandeira
>
> Pergunte: “que alerta teria avisado disto?” Neste caso, uma regra simples, entrada fora do horário, pegaria o acesso na hora. Escrever a **detecção** e a **correção** ao lado da solução transforma um jogo em trabalho de defesa.
