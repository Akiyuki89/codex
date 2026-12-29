> [!definicao]
>
> **Hacker** nasceu como elogio: quem entende um sistema tão bem que consegue fazê-lo ir além do previsto. **Cracker** surgiu para nomear quem usa isso para invadir ou destruir. **Pesquisador de segurança** procura falhas com método e as **comunica** a quem pode corrigir.

> [!analogia] Três curiosos e um relógio
>
> Três pessoas sabem **abrir um relógio**. A primeira abre **o próprio**, para ver as engrenagens, e monta de novo. A segunda abre o **dos outros**, no trem, e leva as peças. A terceira descobre que um modelo **para quando chove**, escreve ao fabricante e espera o conserto antes de contar a todos. A **chave de fenda** é igual nas três mãos.

```animacao
tres-curiosos-cy
```

## De onde vêm as palavras

Nos anos 1960, no MIT, um *hack* era uma solução engenhosa. Pregar uma peça sofisticada no telhado da universidade valia. Fazer um programa caber na metade da memória, também.

Nos anos 1980, os jornais passaram a usar “hacker” para invasores. A comunidade tentou salvar a palavra e criou “cracker” para os outros. **Não pegou** no mundo todo. Hoje, no noticiário, hacker costuma ser quem invade. Em um *hackathon*, é quem cria.

Quando quiser clareza, prefira palavras que não dependem de fama: **invasor**, **pesquisador**, **profissional de testes**.

## Os chapéus

| Chapéu | Tem autorização? | O que faz com o achado |
| --- | --- | --- |
| **Branco** | Sim | Relata a quem contratou ou ao programa |
| **Cinza** | **Não**, embora diga que quer ajudar | Avisa, às vezes cobra, às vezes publica |
| **Preto** | Não | Usa, vende, destrói |

O cinza merece atenção, porque é onde gente boa se complica. “Entrei só para provar que dava” é acesso sem autorização, com um bilhete simpático no fim. A lei olha para o **ato**.

## A mesma tarde, três jeitos

A Nina nota que, trocando um número no endereço do portal da faculdade, talvez apareça o boletim de outra pessoa.

| Caminho | O que ela faz | Onde termina |
| --- | --- | --- |
| Preto | Baixa todos os boletins | Crime, com vítimas de verdade |
| Cinza | Abre dez, “para confirmar”, e publica a tela | Expôs dez pessoas, e pode responder por isso |
| **Pesquisadora** | Para na **suspeita**, anota o que viu e avisa pelo canal oficial | Falha corrigida, e um agradecimento |

A diferença não está no que ela **sabia** fazer.

## Como um pesquisador trabalha

**Do achado ao conserto**

```fluxo
Escolhe um alvo que permite pesquisa
Lê as regras até o fim
Testa com contas e dados próprios
Para assim que a falha fica demonstrada
Escreve um relatório que se possa repetir
Combina um prazo com quem corrige
Publica depois, para todos aprenderem
```

O prazo combinado se chama **divulgação coordenada**. Noventa dias é um costume conhecido, e cada programa define o seu.

## Um aviso bem escrito

```text aviso-de-falha.txt
Assunto: Possível exposição de boletins no portal

Olá. Sou aluna, e notei algo hoje, às 15h10, ao usar o portal.

O que vi: o endereço do meu boletim termina em um número.
Suspeita: o servidor pode não conferir de quem é o boletim.
O que fiz: nada além de abrir o MEU. Não testei outros números.
Sugestão: conferir a permissão no servidor, por pessoa.

Não publiquei e não vou publicar. Posso explicar por telefone.
```

Repare na quarta linha. Dizer o que **não** fez protege você e tranquiliza quem lê. Não há cobrança nem ameaça.

## Lugares em que se pode pesquisar

- Programas de recompensa, os *bug bounties*, com regras publicadas
- O arquivo `security.txt` do site, que traz o canal oficial
- Software livre, rodando **no seu** computador
- Plataformas de [treino](/conceitos/tryhackme-hack-the-box-e-ctfs)

- [ ] Li o escopo e sei o que é **proibido**
- [ ] Uso contas minhas, e nunca as de outra pessoa
- [ ] Sei quando parar
- [ ] Guardei hora e passos de tudo que fiz

> [!nao] Cobrar por um aviso que ninguém pediu
>
> “Achei uma falha grave. Pago, eu conto.” Para quem recebe, isso soa como **extorsão**, e pode ser tratado assim. Recompensa existe onde o programa a oferece. Fora dele, avise de graça ou não avise em troca de nada.

> [!atencao] O apelido não muda o ato
>
> Chamar-se de “hacker ético” não autoriza nada. Quem autoriza é o dono do sistema, [por escrito](/conceitos/autorizacao-por-escrito). Ética aparece no que você faz quando descobre algo que ninguém sabe que você viu.
