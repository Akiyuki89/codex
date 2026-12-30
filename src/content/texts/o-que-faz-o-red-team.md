> [!definicao]
>
> O **Red Team** é um grupo autorizado que **simula um adversário real**, com objetivo e limites combinados, para medir se a organização **percebe e reage**. O nome vem de exercícios militares, em que um lado fazia o papel do oponente.

> [!analogia] O cliente secreto do supermercado
>
> Ele entra como qualquer um, pega fila, pede uma informação, tenta trocar um produto. Ninguém do balcão sabe. A dona da rede sabe, e pediu. No fim, ele não leva nada para casa. Leva um relatório que diz em que ponto do atendimento a loja falhou.

```animacao
cliente-secreto
```

## A pergunta que ele responde

Outras atividades perguntam “que falhas existem?”. O Red Team pergunta: **“um adversário chegaria aos dados dos alunos sem que ninguém notasse?”**.

São três medidas, e só uma é técnica:

| Medida | Exemplo de resultado |
| --- | --- |
| Prevenção | o e-mail falso foi barrado? |
| Detecção | em quanto tempo alguém percebeu? |
| Resposta | quem foi chamado, e o que fez? |

Um exercício em que o Red Team foi **pego na primeira hora** não é um fracasso. É uma ótima notícia, e merece estar no relatório com destaque.

## Como é, de perto

A escola fictícia deste curso, se fizesse um, teria uma ficha assim:

```text ficha.txt
Objetivo     chegar à cópia de teste do banco de notas (dados inventados)
Adversário   grupo que vive de roubar senhas e pedir resgate
Sabem        Marta (direção) e Eva (contato técnico). Leo, do plantão, não.
Proibido     dado real, parar serviço, celular pessoal, família de ninguém
Prazo        três semanas
Termina se   o objetivo cair, o prazo acabar ou Marta mandar parar
Mede         hora de cada passo x hora em que alguém percebeu
```

A última linha é o coração do trabalho. Sem ela, sobra uma história divertida.

## Quem está na sala

- **Red Team**: planeja, executa dentro das regras, anota tudo.
- **Grupo de controle** (*white team*): os poucos que sabem. Decidem parar, respondem dúvidas, evitam que alguém chame a polícia.
- **Blue Team**: defende, sem saber que é exercício.

O segundo grupo é o que mais se esquece de montar, e é o que impede um exercício de virar crise.

## O que ele não é

- **Não é** a equipe que “hackeia de tudo”. A maior parte do tempo é planejamento, anotação e escrita.
- **Não é** para humilhar o plantão. Se alguém sai diminuído, ninguém conta o próximo erro.
- **Não é** o primeiro passo de ninguém.

Esse último ponto merece honestidade. Uma organização sem inventário, sem registro centralizado e sem ninguém olhando alertas já sabe a resposta. Gaste o dinheiro nisso primeiro.

| Se a casa… | Comece por |
| --- | --- |
| não sabe o que tem | inventário |
| não corrige o que acha | escâner e rotina de correção |
| corrige, mas não testa | pentest |
| testa e tem alguém olhando | Purple Team |
| detecta bem e quer provar | **Red Team** |

## Neste módulo

Você vai ver como o trabalho é organizado: autorização, fases, o conceito de cada etapa, o que ela deixa de **rastro** e como entregar valor. Não há passo a passo de invasão. Para praticar o lado ofensivo existem [plataformas próprias](/conceitos/tryhackme-hack-the-box-e-ctfs), com alvos que querem ser atacados.

- [ ] Sei dizer, em uma frase, o que o exercício quer descobrir.
- [ ] Existe um grupo de controle com nome e telefone.
- [ ] A defesa vai receber o resultado na mesma semana.

> [!nao] Ficha inventada
>
> A escola e as pessoas são as personagens do curso. A estrutura segue o que guias públicos de simulação de adversário recomendam.

> [!atencao] Faça em conversa antes
>
> Reúna três pessoas por uma hora e pergunte: “se alguém tivesse a senha do Beto agora, como saberíamos?”. Muitas vezes essa hora já traz metade do que o exercício revelaria.

## Fontes

- [NIST: definição de Red Team](https://csrc.nist.gov/glossary/term/red_team)
- [MITRE ATT&CK: planos de emulação](https://attack.mitre.org/resources/adversary-emulation-plans/)
