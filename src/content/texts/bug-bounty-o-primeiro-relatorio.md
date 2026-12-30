> [!definicao]
>
> **Bug bounty** é um programa em que uma empresa **convida** qualquer pessoa a procurar falhas, dentro de regras publicadas, e paga ou reconhece as válidas.

> [!analogia] A moeda na praia
>
> No primeiro dia de detector, o apito toca sem parar: tampinha, prego, lata. As pessoas que acham moedas não têm detector melhor. Conhecem **aquela** praia, sabem onde o mar joga as coisas e cavam pouco. E devolvem a aliança que tem nome gravado.

```animacao
moeda-na-praia
```

## Ler as regras é metade

A página do programa é a sua **autorização**. O que não está nela não está autorizado:

- [ ] **Escopo**: quais domínios. `*.escola.example` inclui o de fornecedores? Pergunte.
- [ ] **Fora**: em geral, negação de serviço, engenharia social e testes físicos.
- [ ] **Automação**: muitos proíbem varredura.
- [ ] **Dados**: o que fazer ao topar com dado real. Quase sempre, parar.
- [ ] **O que não aceitam**: a lista de recusas economiza semanas.
- [ ] **Publicar**: só com permissão deles.

Use duas contas **suas**. Provar que se lê o dado de outra pessoa usando uma pessoa de verdade é o caminho mais rápido para ser banido, ou pior.

## Por que recusam

| Motivo | O que evitaria |
| --- | --- |
| sem impacto | responder “e daí?” em uma frase |
| duplicado | escolher áreas menos óbvias |
| fora do escopo | reler a página |
| não consigo repetir | passos do zero, com conta nova |
| saída de ferramenta colada | confirmar à mão |

O último motivo virou uma crise. Em **janeiro de 2026**, o projeto **curl** encerrou os pagamentos do seu programa, depois de anos e de mais de 80 mil dólares pagos, soterrado por relatórios gerados por IA que descreviam falhas inexistentes. Quem lê é gente, muitas vezes voluntária. Se usou IA para escrever ou procurar, **confira cada afirmação** antes, repetindo com as próprias mãos. Um relatório falso custa horas de alguém e a sua reputação.

## O relatório que é aceito

```text
Título    Usuário comum lê a nota fiscal de outro cliente
Impacto   Nome, endereço e itens comprados de qualquer cliente ficam
          visíveis a quem tem uma conta gratuita.
Onde      GET /notas/{id}, no aplicativo web
Passos    1. Criar as contas A e B
          2. Com B, gerar uma nota. Anotar o número
          3. Com A, abrir /notas/{número de B}
Resultado A nota de B aparece
Esperado  404
Prova     duas telas, só com dados das minhas contas
Limites   Testei apenas as duas contas. Não tentei outros números.
Sugestão  Conferir o dono da nota no servidor
```

O título já diz **quem faz o quê com o quê**. A pessoa da triagem lê trinta por dia. Dê a ela o motivo para continuar na primeira linha.

Depois de enviar, espere. Um lembrete educado após o prazo que **eles** publicaram. Discutir gravidade é permitido, com argumento e sem drama.

## Dá para viver disso?

Algumas pessoas vivem. A maioria ganha pouco, de forma irregular. Faça a conta com os seus números:

```py conta.py
meses = [  # (horas, válidos, pago em R$)
    (40, 0, 0), (35, 0, 0), (42, 1, 0), (38, 1, 800), (45, 0, 0), (40, 2, 2600),
]
h = sum(m[0] for m in meses)
r = sum(m[2] for m in meses)
print(f"{h} horas em {len(meses)} meses, {sum(m[1] for m in meses)} válidos, R$ {r}")
print(f"R$ {r / h:.2f} por hora; {sum(m[2] == 0 for m in meses)} dos {len(meses)} meses sem nada")
```

O resultado:

```text saída
240 horas em 6 meses, 4 válidos, R$ 3400
R$ 14.17 por hora; 4 dos 6 meses sem nada
```

Os números são inventados e otimistas para um começo. O que não aparece na conta é o melhor do negócio: seis meses olhando sistemas reais, com regras, e relatórios escritos que cabem em um [portfólio](/conceitos/portfolio-laboratorio-relatorios-e-ctfs). Renda recebida, inclusive do exterior, é tributável.

## Um começo sensato

1. Termine os laboratórios de controle de acesso da [Web Security Academy](https://portswigger.net/web-security). São gratuitos e cobrem o que mais se acha.
2. Leia vinte relatórios publicados. Repare na escrita.
3. Escolha **um** programa que **reconheça** sem pagar. Menos disputa, a mesma lição.
4. Use o produto como cliente por uma semana, antes de procurar qualquer coisa.
5. Só então, teste.

O quarto passo parece perda de tempo e é a vantagem de quem conhece a praia.

- [ ] Li a página inteira hoje? As regras mudam.
- [ ] As duas contas são minhas?
- [ ] Repeti do zero?
- [ ] Alguém que não conheço entenderia a primeira linha?

> [!nao] Sem promessa
>
> A conta e o relatório são de exemplo. Nada aqui recomenda um programa específico.

> [!atencao] Escreva um para treino
>
> Pegue um laboratório que já resolveu e escreva o relatório como se fosse de verdade. Peça a alguém que leia só o título e diga o que entendeu.

## Fontes

- [Daniel Stenberg: o fim da recompensa do curl](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)
- [PortSwigger: controle de acesso](https://portswigger.net/web-security/access-control)
