> [!definicao]
>
> Uma **conta de serviço** é a identidade de um **programa**: a rotina de backup, a esteira de publicação, a API. Ela não tem dedo para a digital nem sai de férias. Por isso pede regras diferentes das contas de pessoas.

> [!analogia] O robô aspirador
>
> O **robô aspirador** anda pela casa enquanto ninguém está. Ele sobe no **tapete**, e não na mesa. Não tem a chave da porta da rua. Tem um **dono**, que limpa o filtro e sabe por que ele apita. Se um dia for encontrado **abrindo a geladeira**, algo está muito errado, e ninguém precisa pensar duas vezes.

```animacao
robo-aspirador-cy
```

## O retrato comum

| Problema | Como aparece |
| --- | --- |
| Uma conta para tudo | `app` usada por sete programas |
| Senha que nunca muda | “Se trocar, não sabemos o que para” |
| Poder de sobra | Rotina de leitura com papel de administrador |
| Sem dono | Quem criou saiu em 2023 |
| Segredo espalhado | No código, na esteira, no notebook de alguém |

## Uma ficha por conta

```text conta-backup.md
Nome:       svc-backup-notas
Faz o quê:  copia o banco de notas, às 2h
Dono:       infraestrutura (eva.nunes, suplente leo.dias)
Pode:       ler o banco; gravar no cofre
Não pode:   apagar cópias; entrar por tela; sair para a internet
Credencial: certificado de 24 horas, renovado sozinho
De onde:    só da máquina backup-01
Rever em:   junho de 2027
```

A linha “Não pode” também serve de detecção. Se `svc-backup-notas` tentar algo dali, não é preciso discutir se é normal.

## Da pior à melhor credencial

| Credencial | Se vazar |
| --- | --- |
| Senha no código | Vale para sempre, para todos |
| Chave de longa duração no cofre | Vale até alguém trocar |
| Chave trocada todo mês | Vale até 30 dias |
| [Certificado](/conceitos/mtls) ou token de 1 hora | Vale até 1 hora |
| **Federação**, sem segredo guardado | Não há o que levar parado |

## Federação: o programa mostra o crachá

A esteira do GitHub publica o portal. Em vez de guardar uma chave da nuvem nela, funciona assim:

**Publicar sem segredo guardado**

```fluxo
A esteira pede ao GitHub um token assinado
O token diz: repositório, ambiente, evento
A nuvem confere a assinatura do GitHub
A nuvem compara com a regra de confiança
Confere: entrega uma credencial de minutos
```

É o mesmo [ID token](/conceitos/login-unico-saml-e-openid-connect) do login único, agora para uma máquina.

## A regra precisa ser exata

O campo `sub` do token diz de onde ele veio. Testamos duas regras contra três pedidos:

| Pedido | `repo:escola*` | `repo:escola/portal:environment:producao` |
| --- | --- | --- |
| Publicação da main | entra | **entra** |
| Um *pull request* | **entra** | nega |
| O repositório `escola-falsa/portal`, de outra pessoa | **entra** | nega |

A primeira regra parecia razoável. O curinga aceitou uma organização que só **começa** com o mesmo nome, e qualquer proposta de mudança. A segunda exige o repositório inteiro e o **ambiente** de produção, que no GitHub pode pedir aprovação de uma pessoa.

Nos repositórios criados depois de 15 de julho de 2026, o GitHub acrescenta números a esses nomes (`repo:escola@5544123/portal@8210938:...`), para que ninguém herde a confiança ao reaproveitar um nome apagado. Copie o `sub` do seu próprio token.

Confira também o destinatário, o `aud`. Os detalhes estão na [documentação do GitHub](https://docs.github.com/en/actions/concepts/security/openid-connect).

## Trocar uma chave que ninguém quer trocar

- [ ] Descubra **quem usa**, pelo log de acesso, durante um mês
- [ ] Crie a nova, sem apagar a antiga
- [ ] Mude um programa por vez
- [ ] Desative a antiga em um dia calmo, com o dono ao lado
- [ ] Uma semana sem erro: apague

O primeiro passo é o que tira o medo.

## Vigiar é mais fácil

Pessoas são imprevisíveis, e programas não. A rotina de backup entra às 2h, da mesma máquina, e lê as mesmas tabelas. Então o alerta pode ser simples: outro horário, outra origem ou outra ação já bastam.

> [!nao] Usar a conta de uma pessoa no programa
>
> O script roda com o token pessoal da Bia. Ela muda de função, o acesso cai, e o fechamento do mês para. Ou pior: não cai, e o script segue com tudo o que ela podia. Programa tem conta de programa.

> [!atencao] Agentes de IA também contam
>
> Um assistente que lê e-mails e abre chamados é uma identidade de máquina, e uma **imprevisível**. Dê a ele conta própria, permissões pequenas e aprovação humana para o que é grave. Nunca o login de quem o usa.
