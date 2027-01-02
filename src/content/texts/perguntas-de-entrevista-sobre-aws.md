> [!definicao]
>
> Entrevista sobre AWS costuma ir do conceito ao "o que você faria se". Aqui estão **vinte perguntas**, com o essencial de cada resposta. Use para se testar: tape a resposta, fale a sua em voz alta e compare.

> [!analogia] Contar uma viagem
>
> "Paris é a capital da França" prova que você leu. "Em Paris, perdi o último metrô e voltei a pé às duas da manhã" prova que você **foi**. Quem entrevista quer saber se você esteve lá. Uma história pequena e verdadeira vale mais que uma definição perfeita.

```animacao
viagem-contada-aws
```

## Começo

**1. Qual é a diferença entre região e zona?** Região é um lugar do mundo; zona é um conjunto de prédios separado dentro dela. Duas zonas protegem de um prédio; duas regiões, de um desastre maior, e custam bem mais.

**2. Grupo de segurança e NACL?** O primeiro fica em volta da máquina, lembra da conversa e só permite. A segunda fica em volta da sub-rede, não lembra e também nega. No dia a dia, uso o primeiro.

**3. O que é um papel do IAM?** Uma identidade sem senha, que se assume por um tempo. Programas usam papel, para não existir chave guardada.

**4. O que faz uma sub-rede ser pública?** A rota para o Internet Gateway. O nome não faz nada.

**5. Quando você NÃO usaria Lambda?** Trabalho muito longo, conexão sempre aberta, uso alto e constante, ou quando a primeira chamada lenta incomoda e não há como pagar para evitar.

**6. Como guardar uma senha?** No Secrets Manager, lida pelo papel do programa, com troca automática. Nunca no código, nem na imagem do contêiner.

## Meio

**7. O site está lento. Por onde você começa?** Desde quando, para quem, e o que mudou. Depois sigo um pedido: borda, balanceador, aplicação, banco. Digo que número olho em cada um.

**8. 502 e 504: qual é a diferença?** No 502, a resposta veio errada ou a conexão caiu. No 504, ela não veio a tempo. [Detalhes](/conceitos/502-503-e-504-no-balanceador-na-aws).

**9. Como você publica sem parar?** Cópias novas ao lado das antigas, checagem de saúde, troca aos poucos, volta automática. E o banco aceitando as duas versões.

**10. Multi-AZ ou réplica?** Sobreviver, ou ler mais. Podem existir juntos.

**11. Como escolheria a chave de uma tabela do DynamoDB?** Começo pelas perguntas que a tabela responde. A chave precisa espalhar e aparecer em quase toda consulta.

**12. Uma mensagem foi processada duas vezes. E agora?** É esperado. O conserto é reconhecer o número do pedido, na mesma operação que faz o trabalho.

**13. A conta subiu 40%. O que você faz?** Abro por serviço, depois por tipo de uso, e comparo os dias. Os suspeitos: NAT, tráfego, logs, algo esquecido ligado.

**14. Terraform ou CloudFormation?** Digo qual conheço e em que caso o outro ganha. O que pesa é o time, e ter **tudo** em código.

## Avançado

**15. Como você separaria as contas de uma empresa?** Gestão vazia, registros, segurança, rede, e uma por sistema e ambiente. Explico **de que** cada separação protege.

**16. A região caiu. Conte a próxima hora.** Quem decide, qual é o critério, o que já está pronto do outro lado, o que depende do plano de controle. Conto quando foi o último ensaio.

**17. Uma chave vazou no GitHub.** Desativo antes de investigar. Vejo no CloudTrail o que foi feito, procuro o que foi criado, em todas as regiões. Depois, por que existia uma chave fixa.

**18. Como provaria que um cliente não vê os dados de outro?** Um teste que **tenta**, em toda publicação. E uma segunda trava, no banco ou no IAM, para quando o código errar.

**19. Quando a nuvem não compensa?** Uso constante e previsível, muito tráfego de saída, e um time que já sabe operar. Dizer isso mostra que você pensa no negócio.

**20. Conte uma decisão sua que deu errado.** Uma de verdade: o que você sabia, o que escolheu, o que aconteceu, o que mudou depois.

## As três histórias

Quase toda pergunta aceita uma destas. Prepare com números:

| História | Estrutura |
|---|---|
| Um problema que você resolveu | sintoma, como achou, conserto, como evitou de novo |
| Uma escolha com dois lados | opções, motivo, o que piorou |
| Um erro seu | o que fez, quem foi afetado, o que mudou |

Ainda não trabalhou com isso? As histórias podem vir dos seus projetos. "Derrubei meu próprio banco de propósito e medi 74 segundos até voltar" é uma ótima história.

## E as suas perguntas

```ramos
O que perguntar a eles?
Como é o plantão? -> quantas vezes por mês alguém é acordado
Quem decide a arquitetura? -> mostra se você terá voz
Qual foi a última queda, e o que mudou? -> mostra se eles aprendem ou procuram culpados
Como uma mudança chega à produção? -> diz mais que a lista de tecnologias
```

> [!atencao] A palavra difícil sem a ideia
>
> "Usaria uma malha de serviços com observabilidade distribuída" convida a próxima pergunta: "para resolver o quê?". Se você não consegue explicar um termo para alguém de fora, não o use. Falar claro é lido como **domínio**.
