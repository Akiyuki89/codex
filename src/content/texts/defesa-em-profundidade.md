> [!definicao]
>
> **Defesa em profundidade** é proteger a mesma coisa com **várias camadas**, supondo que cada uma pode falhar. O objetivo é que **um** erro, **uma** falha ou **uma** senha perdida não baste para o pior acontecer.

> [!analogia] O goleiro não joga sozinho
>
> Se o time inteiro confia no **goleiro**, todo erro vira gol. Por isso existe o meio-campo, que atrapalha, e o zagueiro, que fecha. O juiz de vídeo **percebe** o que passou. E o time treina **recomeçar** depois do gol. Só que três zagueiros que escorregam no mesmo buraco do campo valem por um.

```animacao
goleiro-nao-joga-sozinho-cy
```

## As camadas do portal

O que protegemos: a **ficha de saúde** dos alunos. Siga um pedido, de fora para dentro:

| Camada | O que faz | Se falhar, quem segura |
| --- | --- | --- |
| Borda (Nginx, [WAF](/conceitos/proxy-proxy-reverso-e-waf)) | Bloqueia o excesso e o absurdo | A API valida de novo |
| Identidade | [Passkey](/conceitos/mfa-e-passkeys) para funcionários | A permissão limita o alcance |
| Aplicação | “Esta pessoa pode ver **este** aluno?” | O banco também tem regra |
| Banco | [Papel](/conceitos/menor-privilegio) que nem enxerga a tabela de saúde | A cifra e a rede |
| Rede | Só a API alcança o banco | O registro mostra a tentativa |
| Registro | Alerta de acesso fora do comum | O plano de resposta |
| Backup | Cópia fora do alcance de quem administra o portal | — |

Agora imagine que um programador esqueça a checagem da **aplicação**. Sem mais nada, qualquer aluno lê a ficha de outro. Com as camadas, o papel do banco usado pelo portal **não tem acesso** à tabela. O erro continua lá, precisa ser corrigido, e ninguém se machucou.

## Três tipos de trabalho

| Tipo | Pergunta | Exemplo |
| --- | --- | --- |
| **Prevenir** | Como impedir? | MFA, permissão, atualização |
| **Detectar** | Como saber? | Log central, alerta, conferência de [integridade](/conceitos/integridade-de-arquivos-com-python) |
| **Responder e recuperar** | Como voltar? | Plano, backup testado, troca de chaves |

É comum gastar quase tudo na primeira linha. Se a prevenção falhar e ninguém perceber, o estrago cresce por semanas.

## Camadas de mentira

**Modelo mental.** Duas camadas só contam como duas se for preciso **dois azares diferentes** para passar pelas duas.

| Parece duas | Por que é uma |
| --- | --- |
| Firewall e painel com a **mesma** senha | Quem descobre uma, passa nas duas |
| Servidor e backup na mesma conta da nuvem | Quem invade a conta apaga ambos |
| Validação só na tela, em JavaScript, e “na API também”, que chama a mesma função esquecida | Um defeito, duas camadas furadas |
| Dois antivírus | Costumam errar nos mesmos arquivos |

Pergunte: “que **único** acontecimento derruba mais de uma?” Quase sempre a resposta é uma conta de administrador, ou uma pessoa.

## O exercício da camada desligada

Uma vez por semestre, escolha uma linha da tabela e finja que ela sumiu:

**E se a camada falhar?**

```fluxo
Escolha uma: hoje, a aplicação esqueceu a permissão
Quem segura? Aponte a configuração
Alguém perceberia? Mostre o alerta
Em quanto tempo volta? Mostre o plano
Não soube responder: é o próximo trabalho
```

Fazer isso em uma mesa, com papel, já revela muito. Depois, repita em um ambiente de teste.

- [ ] O dado mais crítico tem ao menos três camadas de tipos diferentes
- [ ] Existe pelo menos uma que **detecta**
- [ ] O backup não depende da mesma conta
- [ ] Sei qual camada segura quando a aplicação erra

> [!nao] Empilhar produtos
>
> Dez ferramentas sem ninguém olhando são dez telas acesas em uma sala vazia. Cada camada custa manutenção e também pode ter falhas. Antes de comprar a próxima, verifique se as atuais estão ligadas e configuradas.

> [!atencao] Camada não é desculpa
>
> “O firewall segura” é a frase que adia a correção. A segunda camada compra **tempo** para consertar a primeira. Se ela já trabalhou, abra um chamado no mesmo dia: agora você tem uma camada a menos.
