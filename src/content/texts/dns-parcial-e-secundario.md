> [!definicao]
>
> No jeito comum, chamado **completo** (*full*), a Cloudflare cuida do DNS inteiro. No **parcial**, o DNS continua em outro provedor e só alguns nomes passam por ela. No **secundário**, dois provedores guardam a mesma lista.

> [!analogia] Quem cuida da agenda
>
> Completo: a secretária nova cuida da **agenda toda**. Parcial: a agenda fica com a antiga, e só os assuntos **de imprensa** vão para a nova. Secundário: as duas têm **a mesma agenda**, e se uma falta, a outra atende.

```animacao
duas-secretarias-cloudflare
```

## Lado a lado

| | Completo | Parcial | Secundário |
| --- | --- | --- | --- |
| Quem responde pelo domínio | Cloudflare | O provedor de antes | Os dois |
| Troca os nameservers? | Sim | Não | Acrescenta os dela |
| Plano | Todos | Business e Enterprise | Enterprise |
| Trabalho para manter | Pouco | Médio | Alto |
| Para quem | Quase todos | Quem é proibido de mexer no DNS | Quem não pode cair nunca |

## Parcial: só alguns nomes

Imagine uma universidade. O DNS é do departamento central, e ele não vai trocar. O time do site quer a Cloudflare só no `www`.

**Como se monta**

```fluxo
Adicione o domínio e escolha o plano Business
Em Overview, selecione Convert to CNAME DNS Setup
Copie o registro TXT de verificação
O dono do DNS cria esse TXT
O dono do DNS aponta www para www.exemplo.com.br.cdn.cloudflare.net
```

O `CNAME` com final `.cdn.cloudflare.net` é o desvio: manda o visitante daquele nome para a rede da Cloudflare. O resto do domínio nem fica sabendo.

O que se perde:

- A **raiz** só entra se o provedor de DNS souber [achatar o CNAME](/conceitos/cname-na-raiz-do-dominio).
- Os **certificados** saem nome por nome, conforme cada um é ligado.
- A proteção contra ataques **ao DNS** não vale, já que o DNS não é dela.
- Domínio comprado na Cloudflare não pode usar esse modo.

## Secundário: duas agendas

Empresas que não podem sumir da internet contratam **dois** provedores de DNS. Se um tem uma pane, o outro responde. Os dois precisam ter a mesma lista, e existe um protocolo para copiar de um para o outro:

| Sigla | O que copia |
| --- | --- |
| **AXFR** | A lista inteira |
| **IXFR** | Só o que mudou desde a última vez |

A Cloudflare pode ser a principal, que manda a lista, ou a secundária, que recebe.

## Qual é o seu caso?

```ramos
Posso trocar os nameservers?
Sim -> Completo. Pare de ler e seja feliz
Não, o DNS é de outro departamento -> Parcial, com plano Business
Não, a empresa exige dois provedores -> Secundário, com Enterprise
Não, e o plano é Free -> Registre outro domínio só para o projeto
```

Sobre a última linha: existe o modo **subdomínio**, em que a Cloudflare cuida só de `blog.exemplo.com.br`. Em dezembro de 2026 ele é exclusivo do Enterprise. Para um teste pequeno, um domínio barato resolve.

> [!nao] Escolher o parcial para "ir com calma"
>
> A calma se consegue com a [nuvem cinza](/conceitos/nuvem-laranja-e-nuvem-cinza), que é grátis: DNS na Cloudflare, tráfego direto. O parcial traz mais peças, mais custo e mais gente no meio.

> [!atencao] Ela não aceita sobra
>
> No modo completo, a conferência falha se houver qualquer nameserver de fora na lista do registrador. Quem quer dois provedores precisa ligar isso de propósito, com a opção *multi-provider DNS* ou o modo secundário.
