> [!definicao]
>
> Um **exercício de Purple Team** é uma sessão em que um lado executa um comportamento combinado e o outro procura o rastro, conversando em tempo real. **Regras de engajamento** são o que pode, o que não pode, onde, quando e quem manda parar.

> [!analogia] O ensaio geral do teatro
>
> O diretor para a cena no meio. “A porta emperrou, de novo.” Alguém passa óleo, e a cena recomeça do mesmo ponto. Ninguém vaia, porque o público só vem amanhã. Melhor emperrar hoje.

```animacao
ensaio-geral
```

## Por que na mesma sala

No formato tradicional, um time ataca por semanas e entrega um relatório de oitenta páginas. Quem defende lê, meses depois, sobre algo que já esqueceu.

No purple, o ciclo dura minutos:

**Uma volta do exercício**

```fluxo
executar o passo
procurar o rastro juntos
achou? anotar e seguir
não achou? consertar agora
executar de novo
```

A última seta é a que paga o dia. Você sai com a detecção **funcionando**, e não com a recomendação de criá-la.

## Os papéis

Na escola são quatro pessoas, e uma acumula:

| Papel | Quem | Faz |
| --- | --- | --- |
| **Dona do exercício** | Marta | autoriza e responde pelo risco |
| **Condutor** | Eva | segue a agenda e tem o botão de parar |
| **Quem executa** | Leo | faz só o que está na ficha |
| **Quem procura** | Caio | olha o SIEM e diz o que vê |
| **Quem anota** | Eva | hora, passo, rastro, ideia |

Se houver só duas pessoas, uma executa e a outra procura, e o cronômetro do celular anota.

## A carta

Uma página, assinada antes. Este modelo foi escrito para a escola. Adapte e peça revisão jurídica:

```text autorizacao.txt
AUTORIZAÇÃO DE EXERCÍCIO DE SEGURANÇA

Objetivo      verificar se percebemos 5 comportamentos comuns em ataques a escolas
Quando        15/01/2027, das 14h às 17h
Onde          srv-teste, est-teste-01, est-teste-02  (nenhuma outra máquina)
Quem executa  Leo
Permitido     as ações das fichas 1 a 5, como estão escritas
Proibido      dados reais, contas de pessoas, internet fora dos nossos servidores,
              qualquer ação destrutiva, qualquer ação fora da ficha
Parar         Eva ou Marta dizem "PARA". Leo para na hora e desfaz o passo
Telefones     Eva (celular), Marta (celular), provedor (plantão)
Desfazer      até as 17h30, com conferência da lista de limpeza

Autorizado por ____________________  Marta, direção     data ___/___/_____
```

Se alguma máquina fica na nuvem ou em um fornecedor, leia as regras dele. Alguns pedem aviso prévio.

## A palavra que evita confusão

Durante o exercício, um alerta toca. É o Leo ou é de verdade? Isso tem nome, **desconflito**, e se resolve com duas coisas:

- um **sinal** em tudo o que for do exercício: contas `exercicio-NN`, arquivos com o mesmo prefixo, um endereço conhecido;
- uma **linha direta**: Caio pergunta, Leo responde em segundos *“sou eu”* ou *“não sou eu”*.

E o plantão sabe da data. O alerta que não for nosso segue o caminho normal. Já houve ataque real no meio de exercício.

## A tarde

| Hora | O quê |
| --- | --- |
| 13h30 | conferir cópias de segurança, relógios das máquinas e se os logs estão chegando |
| 14h00 | ler a carta em voz alta, combinar o “PARA” |
| 14h10 | passo 1: executar, procurar por até 10 minutos, consertar, repetir |
| 14h40 | passo 2 |
| 15h10 | passo 3 |
| 15h40 | pausa, com café de verdade |
| 16h00 | passos 4 e 5 |
| 16h40 | limpeza, com a lista na mão |
| 17h00 | o que aprendemos, em meia hora |

Meia hora por passo parece muito. Não é, porque o conserto acontece ali.

## A folha de anotações

Uma linha por volta. É dela que saem os [números do próximo artigo](/conceitos/medir-o-que-foi-detectado):

```text folha.csv
passo,volta,executado,visto,como,observacao
1,1,14:12,14:13,alerta,horário fora do padrão funcionou
2,1,14:41,,nada,auditd não chegava ao SIEM desde novembro
2,2,14:58,14:59,alerta,serviço de envio religado
3,1,15:12,15:31,registro,estava lá mas ninguém avisou
3,2,15:36,15:37,alerta,regra nova criada na hora
```

A melhor linha é a do passo 2, volta 1. A regra existia, o painel estava verde e o log **não chegava havia dois meses**. Nenhuma leitura de documento teria mostrado isso.

## Limpar

O exercício acaba quando a casa volta ao que era. A conferência é um comando, e não uma lembrança:

```bash
grep -c '^exercicio-' /etc/passwd
find /etc/cron.d /tmp -name 'exercicio-*' | wc -l
```

```text saída
0
0
```

Dois zeros. Agora pode ir embora.

## O fim da reunião

- [ ] O que vimos na hora? (comemore)
- [ ] O que não vimos, e por quê: faltou log, faltou regra ou faltou gente?
- [ ] O que consertamos hoje?
- [ ] O que ficou, com **uma pessoa e uma data** em cada item?
- [ ] Quando repetimos os que falharam?

> [!nao] Erro não tem sobrenome
>
> “O Caio não viu” vira “o aviso caiu em uma caixa que ninguém lê”. Quem é cobrado em exercício aprende a esconder no dia de verdade.

> [!atencao] Comece pela mesa
>
> Antes da primeira sessão com máquinas, faça uma só com conversa, no formato do [exercício de mesa](/conceitos/exercicios-de-mesa). Metade dos furos aparece ali.

## Fontes

- [MITRE ATT&CK: planos de emulação](https://attack.mitre.org/resources/adversary-emulation-plans/)
- [NIST SP 800-84: guia para testes, treinos e exercícios](https://csrc.nist.gov/pubs/sp/800/84/final)
