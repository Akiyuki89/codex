> [!definicao]
>
> O **sistema operacional** é o programa que fica entre os outros programas e a máquina. Ele reparte a memória, os arquivos, os aparelhos e a rede. E, na hora de repartir, decide **quem pode o quê**. Windows, Linux, macOS, Android e iOS fazem esse mesmo trabalho.

> [!analogia] A recepção do hotel
>
> Em um hotel, o hóspede não anda com todas as chaves. Ele para na **recepção**, diz quem é e recebe o cartão do quarto dele. O cartão não abre o quarto vizinho, nem a cozinha, nem o cofre. O hóspede pode ser desconhecido, distraído ou mal-intencionado: a regra funciona do mesmo jeito. Mas, se alguém tomar o lugar do **recepcionista**, todos os quartos ficam abertos.

```animacao
recepcao-do-hotel-cy
```

## O que está em jogo

| O que | Sem proteção | Com proteção |
| --- | --- | --- |
| Memória | Um jogo leria a senha aberta no navegador | Cada programa só enxerga a sua parte |
| Arquivos | Qualquer pessoa abriria a pasta de outra | O dono e as permissões decidem |
| Aparelhos | Um aplicativo ligaria a câmera sem avisar | O sistema pergunta ou nega |
| Rede | Todo programa abriria portas para fora | Firewall e regras por programa |

## As três perguntas

Quando um programa quer abrir um arquivo, o sistema faz três perguntas, sempre nesta ordem:

```fluxo
Quem está pedindo? (identidade)
O que essa pessoa ou programa quer fazer? (ação)
Isso é permitido? (regra)
Se sim, entrega. Se não, nega e pode anotar no registro.
```

A primeira chama-se **autenticação**: provar quem você é. A terceira chama-se **autorização**: o que você pode fazer. O último passo, a **anotação**, é o que permite descobrir depois o que aconteceu. Quem defende sistemas vive dessas três peças.

## Onde a proteção costuma falhar

Raramente o sistema erra a conta. O comum é a **regra** estar errada:

- **Permissão demais.** O programa de impressão roda como administrador, sem precisar.
- **Identidade fraca.** A senha é `123456`, ou a mesma em dez lugares.
- **Falha no código.** O sistema tem um defeito, já existe correção, e ninguém instalou.
- **Ninguém olha.** O sistema anotou tudo, e o registro nunca foi lido.

O resto deste módulo cuida dessas quatro, uma a uma.

## O que o sistema não protege

O sistema confia em quem provou a identidade. Se você abre um anexo malicioso, o programa dele roda **com o seu nome**. Ele pode ler os seus documentos, porque você pode. Por isso existem camadas acima: antivírus, isolamento por aplicativo e a sua atenção.

> [!nao] Usar a conta de administrador no dia a dia
>
> Tudo o que você abre herda o seu poder. Com uma conta comum, um programa ruim estraga os seus arquivos. Com a de administrador, ele estraga a máquina e pode desligar as defesas.

> [!atencao] A base de tudo
>
> Antivírus, firewall e cofre de senhas são programas. Eles pedem coisas ao sistema, como qualquer outro. Se o sistema foi dominado, ele pode mentir para todos eles. É por isso que, em uma invasão grave, a máquina é **refeita do zero**, e não limpa.
