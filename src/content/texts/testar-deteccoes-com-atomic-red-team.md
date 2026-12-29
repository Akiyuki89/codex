> [!definicao]
>
> O **Atomic Red Team** é uma biblioteca pública de testes **pequenos**, cada um ligado a uma técnica do ATT&CK. Serve para a **defesa** conferir se o registro, a regra e o aviso funcionam.

> [!analogia] O botão de teste da fumaça
>
> O **detector de fumaça** tem um **botãozinho**. Aperte, e ele apita. Ninguém põe fogo na sala para testar. Mas o botão só prova que a **sirene** funciona. Por isso, uma vez por ano, o técnico traz uma **latinha de fumaça** de mentira, avisa a casa toda, solta um pouquinho e olha: apitou? O porteiro **ouviu**? Alguém **ligou**?

```animacao
botao-da-fumaca-cy
```

## A corrente inteira

Entre uma ação e uma pessoa agindo, há seis elos:

**Onde a corrente parte?**

```fluxo
A ação aconteceu na máquina
O sistema registrou
O registro chegou à central
A regra reconheceu
O alerta saiu
Alguém viu e soube o que fazer
```

O teste percorre todos. Quando não toca, o trabalho é achar **em qual** parou. Muitas vezes, a regra estava ótima e o log nunca saiu da máquina.

## Antes de qualquer teste

Mesmo sendo para a defesa, o teste **imita** um ataque, e isso exige acordo:

- [ ] [Autorização por escrito](/conceitos/autorizacao-por-escrito), com máquinas, datas e quem interrompe
- [ ] Máquina de teste, com [snapshot](/conceitos/snapshots-voltar-no-tempo) tirado antes
- [ ] O SOC sabe que haverá um teste. Quem está de plantão pode não saber **qual**
- [ ] Li o teste inteiro, inclusive a **limpeza**
- [ ] Sei como distinguir o meu teste de um ataque de verdade na mesma hora

## O que cada teste traz

No [repositório](https://github.com/redcanaryco/atomic-red-team), cada teste é um arquivo com partes fixas:

| Parte | Para que |
| --- | --- |
| Técnica | O número do ATT&CK |
| Descrição | O que será imitado e que rastro se espera |
| Sistemas | Windows, Linux, macOS, contêiner, nuvem |
| Pré-requisitos | O que precisa existir na máquina |
| Execução | A ação, pequena |
| **Limpeza** | Como desfazer |

Não reproduzimos comandos aqui, e não executamos a biblioteca no nosso laboratório. A documentação do projeto explica o uso, e o lugar de praticar é uma máquina isolada sua ou uma plataforma de treino.

## Um teste que qualquer equipe pode fazer

Sem biblioteca nenhuma, dá para testar a ficha de “conta nova” do artigo sobre [rastros](/conceitos/do-ataque-ao-rastro). Em homologação, a administradora cria uma conta chamada `teste-deteccao` e a apaga. É um ato **normal** de administração, com um rastro conhecido. Anotamos:

```text teste-012.md
AÇÃO        conta "teste-deteccao" criada às 14:02:10
REGISTRO    auditd gravou às 14:02:10          ok
CENTRAL     chegou às 14:02:12                 ok
REGRA       reconheceu às 14:03:00             ok
ALERTA      saiu às 14:03:01                   ok
PESSOA      Bia abriu às 14:41                 lento
CONCLUSÃO   38 min para alguém ver. O alerta ia para uma caixa pouco lida
```

Este relatório é inventado, e mostra um resultado comum: a tecnologia funcionou, e o aviso caiu no lugar errado.

## Ler o resultado

| Aconteceu | Quer dizer | Próximo passo |
| --- | --- | --- |
| Foi **barrado** | A prevenção agiu | Confirme que também **avisou** |
| Tocou | A corrente está inteira | Meça o tempo |
| Só registrou | Falta regra | Escreva |
| Nada | Falta registro | Ligue a fonte |

- [ ] Resultado guardado com data e versão da regra
- [ ] A máquina voltou ao snapshot
- [ ] O que falhou virou tarefa com dono

> [!nao] Rodar tudo de uma vez
>
> A biblioteca tem mais de mil testes. Uma enxurrada só mostra que **algo** tocou, e pode quebrar a máquina. Um teste, uma pergunta, uma anotação.

> [!atencao] Passar no teste prova pouco
>
> A regra pegou **aquela** versão da técnica. Existem outras formas de fazer a mesma coisa. Escreva “detectamos o teste 1 da T1136”, e nunca “detectamos a T1136”.
