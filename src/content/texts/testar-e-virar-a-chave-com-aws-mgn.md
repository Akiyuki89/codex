> [!definicao]
>
> Com a cópia em dia, faltam dois passos. O **teste** liga uma máquina a partir da cópia, quantas vezes você quiser. A **virada** liga a definitiva, com o servidor antigo parado.

> [!analogia] O ensaio geral
>
> Três dias antes da estreia, com figurino, luz e sem plateia. O cenário cai, a porta emperra, e ninguém viu. Anota-se, conserta-se, ensaia-se de novo. Na noite de verdade, a única novidade é o público. Companhia que pula o ensaio geral ensaia **na frente** de quem pagou ingresso.

```animacao
ensaio-geral-aws
```

## Os estados

**A vida de um servidor no MGN**

```fluxo
Not ready | a primeira cópia está em andamento
Ready for testing | dá para ligar uma máquina de teste
Test in progress | a de teste está no ar. A replicação continua
Ready for cutover | você marcou o teste como aprovado
Cutover in progress | a definitiva está no ar, e ainda há volta
Cutover complete | replicação apagada
```

Dá para voltar um passo enquanto não se finaliza. Encontrou defeito? *Revert to ready for testing*, e recomece.

## Uma rede sem saída para o ensaio

A cópia é **idêntica**. Ao ligar, ela roda as mesmas tarefas agendadas, lê a mesma fila e manda os mesmos boletos. Ponha o teste numa sub-rede **sem** internet e sem VPN:

```arvore
vpc-ensaio # 10.99.0.0/16, sem Internet Gateway e sem rota para a empresa
├── sub-rede-teste # aqui liga a cópia
├── endpoints # ssm e ssmmessages, para entrar com o Session Manager
└── sg-ensaio # entrada só do time, saída fechada
```

## O que conferir

Escreva a lista como um **script**, para rodar igual no ensaio e na virada:

```bash provas.sh
#!/bin/bash
# uso: provas.sh http://endereco-da-maquina
falhas=0
prova() { # nome, caminho, código esperado, texto esperado
  resposta=$(curl -s -m 5 -w '\n%{http_code}' "$1$3"); codigo=${resposta##*$'\n'}
  if [ "$codigo" = "$4" ] && [[ "$resposta" == *"$5"* ]]; then echo "ok     $2"
  else echo "FALHA  $2 (veio $codigo)"; falhas=$((falhas + 1)); fi
}
prova "$1" "responde"          /saude      200 ok
prova "$1" "cardápio com preço" /cardapio  200 manga
prova "$1" "versão certa"      /api/versao 200 3.2.1
prova "$1" "painel existe"     /painel     200 ""
echo "falhas: $falhas"; exit $falhas
```

```bash
bash provas.sh http://127.0.0.1:$(cat porta.txt)
```

```text saída
ok     responde
ok     cardápio com preço
ok     versão certa
FALHA  painel existe (veio 404)
falhas: 1
```

Rodou contra um servidor de mentira que não tem `/painel`, para mostrar a falha. Um teste que nunca falhou ainda não provou que sabe falhar.

Além das páginas, confira à mão:

- disco montado no lugar certo, e com espaço;
- data, hora e fuso;
- endereços antigos **escritos dentro** de arquivos de configuração (`grep -rn "192.168." /etc /var/www`);
- licenças presas ao número da placa de rede;
- uma tarefa agendada de cada tipo;
- acesso pelo [Session Manager](/conceitos/conectar-com-session-manager-no-ec2).

O MGN também aceita **ações depois de ligar** (*post-launch actions*): instalar o agente do Systems Manager, trocar configurações, rodar o seu script.

## O dia

**Virada de um servidor**

```fluxo
Parar os programas no antigo, e deixá-lo ligado | nada mais grava no disco
Esperar o atraso (lag) zerar no painel
Launch cutover instance | leva de minutos a dezenas de minutos
Rodar provas.sh contra a nova
Trocar DNS ou o alvo do balanceador
Observar por dias, com a replicação parada | ainda há volta
Finalize cutover | agora sim
```

A diferença entre parar os **programas** e desligar o **servidor**: desligado antes da hora, o agente não manda os últimos blocos.

```ramos
A máquina nova não sobe?
Tela de inicialização parada -> Veja a captura de tela da instância, no console do EC2. Driver ou inicialização antiga
Sobe, e não responde na rede -> Endereço fixo configurado dentro do sistema. Passe para automático (DHCP)
Responde, e o programa não -> Procure o endereço antigo do banco na configuração
Tudo certo, só que lento -> O disco ainda está sendo preenchido. Melhora em horas
```

> [!nao] O nome do servidor
>
> Windows em domínio não aceita dois iguais ao mesmo tempo. No ensaio isolado, não há conflito. Na virada, o antigo precisa estar fora da rede.

> [!atencao] Finalizar não tem volta
>
> Ao finalizar, a replicação para, e os dados copiados são descartados. O agente se desinstala sozinho da origem. Espere ao menos um ciclo completo do negócio, como o fechamento do mês, antes de clicar.
