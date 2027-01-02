> [!definicao]
>
> Lançar não é o fim. Nas primeiras horas, mais gente joga do que em anos de testes, em computadores que você **nunca viu**. A primeira semana define a nota do jogo, e a nota o acompanha.

> [!analogia] O carrinho que voltou
>
> No dia seguinte à feira, três crianças voltam com a **roda solta**. O seu Tião não diz "comigo funcionava". Aperta a roda na hora, olha os outros carrinhos da prateleira, e descobre que o lote inteiro tinha o mesmo parafuso. As três contam para a rua que ele **consertou**.

```animacao
carrinho-que-voltou-cpp
```

## O que vem primeiro

| Ordem | Problema | Em quanto tempo |
| --- | --- | --- |
| 1 | Não abre, ou cai | Hoje |
| 2 | Perde o progresso | Hoje |
| 3 | Trava e não dá para continuar | Um ou dois dias |
| 4 | Lento em muita gente | Uma semana |
| 5 | Difícil demais em um ponto | Uma semana, com números |
| 6 | Feio, torto, texto errado | No próximo pacote |
| 7 | "Podia ter…" | Anote e agradeça |

## Uma correção sem susto

**Mesmo com pressa**

```fluxo
Repetir o defeito -> Consertar só aquilo -> Testar o progresso salvo antigo -> Galho de teste na loja -> Todos -> Olhar por uma hora
```

O conserto apressado que **apaga** o progresso das pessoas é pior que o defeito. Guarde a versão anterior a um clique de distância.

Por isso os [símbolos de depuração](/conceitos/simbolos-de-depuracao-e-versoes) de **cada** versão lançada precisam estar guardados. Sem eles, o relatório de queda é uma lista de números.

## Notas da versão

```text trecho: versão 1.0.2
Consertos
- O jogo não fecha mais ao trocar de tela cheia com dois monitores.
- A fase 7 podia ficar sem saída quando a bateria acabava na ponte.
Ajustes
- Os robôs-guarda enxergam 10% menos longe no modo normal.
Ainda sabemos que
- Alguns controles antigos não vibram. Estamos vendo.
```

Diga o que mudou para **quem joga**. "Refatoração do gerenciador de cenas" não interessa.

## Ler o que escrevem

"O chefe é roubado, tirem o segundo ataque." O incômodo é real. A solução pode ser outra: talvez o aviso do ataque esteja escuro demais. Junte o que dizem com o que a [telemetria](/conceitos/telemetria-do-jogo) mostra.

Dez pessoas reclamando da mesma coisa em um dia é um defeito. Uma pessoa reclamando dez vezes é uma pessoa.

## Responder

- Curto, educado, com o próximo passo: "Consertado na 1.0.2, que sai hoje. Obrigado pelo relato."
- Nunca discuta nota. Resolva, e às vezes ela muda.
- Não prometa data.
- Xingamento não precisa de resposta. Um espaço com regras claras e alguém para cuidar delas protege os outros.

## Até quando?

Decida antes: por exemplo, três meses de consertos e uma atualização. Depois, só o que for grave. Um jogo pode ficar **pronto**, e dizer isso com todas as letras é honesto.

## A conversa final

Duas semanas depois, com a equipe: o que funcionou, o que doeu, o que repetiríamos. Uma página. É o começo do próximo jogo.

> [!nao] E se ninguém jogar?
>
> Acontece com a maioria dos primeiros jogos, e dói. Você ainda tem algo que quase ninguém tem: um jogo **terminado e publicado**. Ele abre portas que dez protótipos não abrem.

> [!atencao] Não lance na sexta
>
> Nem na véspera de viagem. Lance em um dia em que, no seguinte, você esteja descansado, na frente do computador e com café.
