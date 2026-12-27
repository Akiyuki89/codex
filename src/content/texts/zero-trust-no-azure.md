> [!definicao]
>
> **Zero Trust** é um jeito de projetar segurança em que **nada é confiável por estar "dentro"**. Cada acesso é verificado, com o mínimo de permissão.

> [!analogia] Castelo ou hospital
>
> O **castelo** tem um fosso: quem passa, circula à vontade. No **hospital**, há crachá em **cada porta**: a farmácia, a UTI, o arquivo. Entrar pela recepção não abre a farmácia.

```animacao
castelo-ou-hospital
```

## Os três princípios

| Princípio | Na prática, no Azure |
| --- | --- |
| **Verifique sempre** | [MFA e acesso condicional](/conceitos/conditional-access-e-mfa), token conferido em cada serviço |
| **Menor privilégio** | [Papéis](/conceitos/azure-rbac) estreitos, [PIM](/conceitos/privileged-identity-management) com hora para acabar |
| **Suponha a invasão** | Rede dividida, registros, backup imutável |

## Um pedido, seis portas

```fluxo
Pessoa: login com chave de acesso e aparelho em dia
Borda: Front Door com WAF
Aplicação: token válido e permissão para este pedido
Identidade gerenciada: sem senha entre os serviços
Rede: private endpoint, sem endereço público
Dados: cifrados, com registro de cada leitura
```

Se uma falha, a próxima segura. Senha vazada? Falta o segundo fator. Aplicação invadida? A identidade dela só lê **um** contêiner.

## Por onde começar

| Ordem | Faça | Efeito |
| --- | --- | --- |
| 1 | MFA para todos, sem exceção | Barra a maioria dos ataques a contas |
| 2 | Trocar senhas de serviço por [identidade gerenciada](/conceitos/managed-identities) | Não há o que vazar |
| 3 | Tirar administradores permanentes | Menos contas valiosas |
| 4 | Fechar bancos e cofres com private endpoint | Some da internet |
| 5 | Negar tráfego entre sub-redes por padrão | O invasor fica preso |
| 6 | Juntar registros no [Sentinel](/conceitos/microsoft-sentinel) | Alguém percebe |

> [!atencao] "Mas é interno"
>
> É a frase que precede a maioria dos vazamentos. O painel interno sem login, o banco com senha `admin`, a API que confia em quem está na rede: cada um é a farmácia destrancada.

> [!nao] Segurança que ninguém aguenta
>
> Pedir o segundo fator vinte vezes ao dia ensina a pessoa a **aprovar sem olhar**. Verifique muito com sinais invisíveis (aparelho, lugar, risco) e pergunte pouco.
