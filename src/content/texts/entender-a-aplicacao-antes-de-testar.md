> [!definicao]
>
> **Entender a aplicação** é saber para que ela existe, quem a usa, o que tem valor e em que **ordem** as coisas acontecem. Sem isso, testa-se a tecnologia e se perde a regra.

> [!analogia] Assistir ao filme antes de criticar
>
> Quem viu só o trailer reclama da cor. Quem viu inteiro percebe que a personagem morreu na metade e aparece no jantar do final. O erro mais grave não estava em nenhuma cena. Estava na ordem delas.

```animacao
filme-antes-de-criticar
```

## A primeira hora

Entre como cada papel e **use**. Faça um pedido na cantina, cancele, peça de novo. Anote quatro coisas:

| Pergunta | No portal da escola |
| --- | --- |
| Quem usa? | aluno, responsável, professor, coordenação, cantina |
| O que tem valor? | nota, saldo da cantina, ficha de saúde |
| O que não se desfaz? | fechar bimestre, estornar, apagar |
| Em quem se confia? | no pagamento externo, na planilha importada |

## Desenhe as etapas

Um pedido da cantina passa por estados. Escreva os permitidos:

```text estados.txt
criado -> pago
criado -> cancelado
pago -> entregue
pago -> estornado
```

São quatro setas, com cinco estados. E as que **não** foram desenhadas? Um programa lista todas:

```py perguntas.py
permitidas = {tuple(l.split(" -> ")) for l in open("estados.txt").read().splitlines()}
estados = sorted({e for p in permitidas for e in p})
GRAVE = {("cancelado", "entregue"): "comer sem pagar", ("estornado", "entregue"): "receber o dinheiro e o lanche",
         ("entregue", "estornado"): "comer e pedir de volta", ("criado", "entregue"): "pular o pagamento",
         ("estornado", "estornado"): "estornar duas vezes", ("cancelado", "pago"): "pagar o que não existe"}
proibidas = [(a, b) for a in estados for b in estados if (a, b) not in permitidas]
print(f"{len(permitidas)} permitidas, {len(proibidas)} que precisam ser recusadas. As que doem:")
for (a, b), t in GRAVE.items():
    assert (a, b) in proibidas
    print(f"   {a:<10} -> {b:<10} {t}")
```

O resultado:

```text saída
4 permitidas, 21 que precisam ser recusadas. As que doem:
   cancelado  -> entregue   comer sem pagar
   estornado  -> entregue   receber o dinheiro e o lanche
   entregue   -> estornado  comer e pedir de volta
   criado     -> entregue   pular o pagamento
   estornado  -> estornado  estornar duas vezes
   cancelado  -> pago       pagar o que não existe
```

Cada linha é um **caso de abuso**, e vira um teste: criar um pedido, cancelar, pedir a entrega direto ao servidor, esperar recusa. Nenhuma ferramenta teria escrito “estornar duas vezes”.

No código, a mesma tabela é a **defesa**. Uma função única que só aceita as quatro setas vale mais que vinte conferências espalhadas.

## As suposições

Todo sistema foi construído em cima de frases que ninguém escreveu:

- “o preço vem da nossa tela, então está certo”;
- “ninguém clica duas vezes”;
- “quem chegou aqui já passou pela página anterior”;
- “o professor só vê a turma dele, porque o menu só mostra essa”;
- “essa rota é interna”.

Escreva as do seu sistema. **Cada uma é um lugar para olhar.** Quem construiu sabe quase todas de cor. Uma conversa de quinze minutos traz a lista.

## Conte com quem sabe

| Pessoa | Pergunte |
| --- | --- |
| quem programou | “o que você faria se quisesse trapacear?” |
| quem atende | “que reclamação estranha aparece?” |
| quem usa todo dia | “que atalho vocês descobriram?” |

A terceira pergunta é uma mina. “Ah, a gente aperta F5 que ele desconta só uma vez” é uma [condição de corrida](/conceitos/condicoes-de-corrida-gastar-o-mesmo-saldo-duas-vezes) contada como truque.

## O que levar para o teste

- [ ] Lista de papéis, com duas contas de cada.
- [ ] Desenho dos estados do que tem valor.
- [ ] Cinco suposições escritas.
- [ ] Três coisas que a direção **mais** teme.
- [ ] O [mapa de rotas](/conceitos/mapear-uma-aplicacao-web).

## E do lado de quem vigia

A mesma tabela serve de alarme. Um pedido que tenta uma seta proibida não é erro de digitação: alguém falou com o servidor sem passar pela tela. Registre a tentativa com conta, estado atual e estado pedido. São poucas por mês, e quase todas interessam.

> [!nao] Cantina de exemplo
>
> Os estados foram simplificados. Sistemas reais têm mais, e é justo aí que o desenho ajuda.

> [!atencao] Desenhe um hoje
>
> Escolha o fluxo que mexe com dinheiro ou nota. Cinco caixas e as setas, em um papel. Depois pergunte ao time sobre uma seta que falta.

## Fontes

- [OWASP: casos de abuso](https://cheatsheetseries.owasp.org/cheatsheets/Abuse_Case_Cheat_Sheet.html)
- [OWASP WSTG: regra de negócio](https://owasp.org/www-project-web-security-testing-guide/)
